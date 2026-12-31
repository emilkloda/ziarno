'use strict';
/* =====================================================================
   KSZTAŁTY. Cały film to jedna pula N punktów. Każda scena jest listą
   miejsc, w których te same punkty mają stanąć.
   ===================================================================== */
const LITE = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4;
const N = LITE ? 262144 : 524288, Q = N / 524288;
const SEED = 4096, PERSON = Math.round(15000 * Q), FLAME = 68000 * Q, PERSON0 = N - PERSON - FLAME - 7100 * Q; // postacie leżą w puli tuż przed ogniem
const TAU = Math.PI * 2, GOLD = Math.PI * (3 - Math.sqrt(5));
const BH = 0.32, BH_FAR = 60, BH_NEAR = 27;       // jednostki sceny na masę dziury; odległości kamery w masach
const FP = [0.98, 0, 0.72];                        // ognisko, a potem ziarno
const SPOT = [-2.6, 0, 6.2];                       // miejsce na pytanie widza
const SLIT = 2.4, FL = 1600;
const $ = id => document.getElementById(id);

let _s = 20261230;
const R = () => { _s |= 0; _s = _s + 0x6D2B79F5 | 0; let t = Math.imul(_s ^ _s >>> 15, 1 | _s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(TAU * R());
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;

class Shape {
  constructor() { this.p = new Float32Array(N * 4); this.c = new Uint8Array(N * 4); this.n = 0; }
  put(x, y, z, w, r, g, b, a) {
    if (this.n >= N) return; const i = this.n++ * 4, p = this.p, c = this.c;
    p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = w;
    c[i] = clamp(r) * 255; c[i + 1] = clamp(g) * 255; c[i + 2] = clamp(b) * 255; c[i + 3] = clamp(a) * 255;
  }
}
/* Czwarta liczba punktu mówi, czym jest: 0..1 kołysanie, 2 gwiazda, 3 śnieg albo pyłek,
   1,25 polana, 4 ziarno, 5 płomień, 6 iskra ogniska, 7 iskra krzesiwa, 10+ rosnące drzewo. */
const K = { STAR: 2, DUST: 3, SEED: 4, FIRE: 5, EMBER: 6, STRIKE: 7, GROW: 10 };
const groundH = (x, z) => { const r = Math.hypot(x, z); return (fbm(x * .16 + 40, z * .16 + 40) - .45) * 1.5 * sst(1.5, 11, r) + (noise(x * 1.3, z * 1.3) - .5) * .07; };

function seedBall(f, x, y, z, w, rad) {
  while (f.n < SEED) { const a = R() * TAU, u = R() * 2 - 1, q = Math.sqrt(1 - u * u), r = rad * Math.pow(R(), .6);
    f.put(x + Math.cos(a) * q * r * .72, y + u * r, z + Math.sin(a) * q * r * .72, w, 1, .66, .3, .75); }
}

/* ---------- człowiek: płaszcz z przekrojów, głowa, nogi ---------- */
const COAT = [[.58, .215, .15], [.8, .222, .155], [1.02, .215, .15], [1.2, .235, .15], [1.34, .24, .14], [1.43, .2, .12], [1.49, .1, .09], [1.53, .062, .066]];
function person(f, count, ox, oz, L, warm, tone, sc = 1, enc = false) { // sc < 1: dziecko, z proporcjonalnie większą głową
  const H = groundH(ox, oz), F = [FP[0], .45, FP[2]];
  for (let k = 0; k < count; k++) {
    const u = R(), a = R() * TAU; let x, y, z, nx = Math.cos(a), nz = Math.sin(a), ny = 0, fold = 1;
    if (u < .64) { y = .58 + .95 * Math.pow(R(), .95); let i = 0; while (i < COAT.length - 2 && COAT[i + 1][0] < y) i++; const p = COAT[i], q = COAT[i + 1], t = clamp((y - p[0]) / (q[0] - p[0]));
      const arm = .022 * Math.pow(Math.abs(nx), 6) * sst(1.38, 1.2, y) * sst(.72, .9, y); x = nx * (mix(p[1], q[1], t) + arm); z = nz * mix(p[2], q[2], t); fold = .72 + .5 * noise(a * 3.2, y * 2.2); ny = y > 1.36 ? .6 : 0; }
    else if (u < .79) { const c = R() * 2 - 1, r = Math.sqrt(1 - c * c); const hd = sc < 1 ? 1.3 : 1; x = nx * r * .09 * hd; y = 1.655 + c * .122 * hd; z = nz * r * .105 * hd + .01; nx *= r; nz *= r; ny = c; fold = .8; }
    else { const side = R() < .5 ? -1 : 1, t = R(), r = mix(.052, .082, t); x = side * mix(.1, .085, t) + nx * r; y = .03 + t * .6; z = nz * r + (side > 0 ? .04 : -.02) * (1 - t); fold = .7; }
    x *= mix(1, sc, .8); z *= mix(1, sc, .8); y *= sc; const X = ox + x, Y = H + y, Z = oz + z, lit = Math.pow(Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), 1.4) * fold + .05;
    const dx = F[0] - X, dy = F[1] - Y, dz = F[2] - Z, d2 = dx * dx + dy * dy + dz * dz, w = warm * Math.max(0, .08 + (nx * dx + nz * dz + ny * dy) / Math.sqrt(d2)) / (.5 + d2 * .7) * fold;
    f.put(X, Y, Z, 0, tone[0] * lit + w, enc ? (Math.atan2(nz, nx) / TAU + 1) % 1 : tone[1] * lit + w * .55, tone[2] * lit + w * .2, .3 + .26 * lit + w * .32);
  }
}

/* ---------- świerk ---------- */
function spruce(f, count, x, z, h, L, tone, br, snow = 0, tag = 0, base = null, soft = 0) {
  const y0 = (base === null ? groundH(x, z) : base) - .1, id = Math.floor(x * 97 + z * 31), wh = soft ? Math.floor(9 + h * 4.2) : Math.max(5, Math.floor(h * 2.4)), lean = (R() - .5) * .04;
  for (let k = 0; k < count; k++) {
    if (R() < .07) { const t = R(), a = R() * TAU, r = .018 * h * (1 - t); f.put(x + Math.cos(a) * r + lean * t * h, y0 + t * h, z + Math.sin(a) * r, tag + .02 + .1 * t, tone[0] * .7, tone[1] * .6, tone[2] * .6, br * .7); continue; }
    const u = 1 - Math.sqrt(R()) * .92, i = Math.floor(u * wh), t = (i + .5 + (R() - .5) * (soft ? .9 : .25)) / wh, m = Math.floor(R() * 8);
    const len = Math.pow(1 - t, .8) * h * .23 * (.65 + .6 * hash(id + i * 13, m)), a = m / 8 * TAU + i * GOLD + (hash(id + i, m * 7) - .5) * .5;
    const s = Math.sqrt(R()), sp = (R() - .5) * .34 * s * len * .6, ca = Math.cos(a), sa = Math.sin(a), cap = R() < snow;
    const px = ca * s * len - sa * sp, pz = sa * s * len + ca * sp, py = -s * s * len * .42 + s * len * .06 - (cap ? -.035 : R() * R() * .22 * len);
    const lit = clamp(.32 + .68 * (ca * L[0] + sa * L[2])) * (.45 + .55 * s), e = cap ? .5 + .6 * lit : lit;
    f.put(x + px + lean * t * h + G() * soft * len, y0 + t * h + py + .3 * Math.min(1, h / 6) + G() * soft * len, z + pz + G() * soft * len, tag + .15 + .4 * t + s * .2, cap ? .74 * e : tone[0] * lit, cap ? .88 * e : tone[1] * lit, cap ? e : tone[2] * lit, br * (.55 + .6 * lit) * (cap ? 1.05 : 1));
  }
}

/* ---------- łąka o świcie ---------- */
function meadow(f, count, rad, cool) {
  for (let k = 0; k < count; k++) {
    const r = rad * Math.pow(R(), .68), a = R() * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r + 3; let y = groundH(x, z), sway = 0, tip = 0;
    const m = fbm(x * .8, z * .8); if (R() < .62) { const bx = Math.floor(x * 14), bz = Math.floor(z * 14); tip = R(); y += tip * (.08 + .3 * hash(bx, bz) * m * 1.6); sway = tip * .22; }
    const s = sst(-14, 16, x) * .5 + .25; f.put(x, y, z, sway, mix(cool[0], 1, s), mix(cool[1], .7, s), mix(cool[2], .4, s), (.18 + .42 * m) * (.5 + .7 * tip) * (.8 + .5 * tip));
  }
}

/* ---------- śnieg na ziemi, ślady butów prowadzą do ogniska ---------- */
const STEPS = Array.from({ length: 15 }, (_, i) => { const t = i / 14, s = i % 2 ? 1 : -1, x = mix(-4.6, -.28, t) + Math.sin(t * 3) * .7, z = mix(10.5, .55, t); return [x + s * .13, z + s * .03, Math.atan2(4.3, -9.9)]; });
function snowField(f, count, rad) {
  const L = [-.62, .5, .35];
  for (let k = 0; k < count; k++) {
    const base = k < count * .16, u0 = R(), close = u0 < .3, near = u0 < .62, r = close ? .35 + 2.1 * Math.sqrt(-Math.log(1 - R() * .998)) : near ? 9.5 * Math.sqrt(R()) : rad * Math.pow(R(), .75), a = R() * TAU, x = Math.cos(a) * r + (close ? FP[0] : 0), z = Math.sin(a) * r + (close ? FP[2] : 3), e = .12; let y = groundH(x, z);
    if (!base && R() < .04 && r > 5) { const h = hash(Math.floor(x * 9), Math.floor(z * 9)), t = R(); if (h > .55) { f.put(x + (h - .7) * t * .3, y + t * (.15 + .4 * h), z, t * .3, .5, .46, .36, .3 + .2 * t); continue; } } // suche trawy
    const nx = (groundH(x - e, z) - groundH(x + e, z)) / (2 * e), nz = (groundH(x, z - e) - groundH(x, z + e)) / (2 * e), l = Math.hypot(nx, 1, nz);
    let lit = Math.max(0, (nx * L[0] + L[1] + nz * L[2]) / l); lit = .2 + 1.05 * Math.pow(lit, 1.6);
    for (const s of STEPS) { const dx = (x - s[0]) / .085, dz = (z - s[1]) / .17, d = dx * dx + dz * dz; if (d < 1.9) { const q = d < 1 ? 1 : 0; y -= .07 * q; lit *= q ? .3 : 1.35; } }
    f.put(x, y + (base ? -.03 : R() * .015), z, base ? .005 : 0, .4 * lit, .66 * lit, .84 * lit, clamp(.26 + .34 * lit * (.8 + .3 * R())));
  }
}

function sky(f, count, amount) {
  while (count-- > 0) {
    let x, y, z; const band = R() < .72;
    if (band) { const a = G() * .85, g = G() * .1 * (1 + .5 * Math.cos(a * 2)), c = Math.cos(a), s = Math.sin(a); // Droga Mleczna w poprzek kadru
      x = c * .2 + s * .76 - g * .55; y = c * .4 + s * .58 + g * .8; z = -c * .89 + s * .43 + g * .2; } else { x = G(); y = G(); z = G(); }
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; if (y < .02) y = Math.abs(y) + .02;
    const mag = Math.pow(R(), band ? 10 : 6), t = R();
    f.put(x * 82, y * 82, z * 82, K.STAR, mix(.72, 1, t), mix(.84, .88, t), mix(1, .74, t), amount * (.16 + mag * .84));
  }
}

/* ---------- 0. zimowy las: rysowany od najdalszego do najbliższego, ogień na końcu ---------- */
function makeForest() {
  const f = new Shape(), L = [-.75, .5, .45], tone = [.4, .72, .8], gy = groundH(FP[0], FP[2]), LOGS = 13800 * Q, STONES = 9100 * Q, DUST = 6000 * Q;
  seedBall(f, FP[0], gy + .07, FP[2], K.SEED, .075); sky(f, 40000 * Q, .95);
  const trees = [];
  for (let i = 0, tries = 0; i < 62 && tries < 5000; tries++) {
    const a = R() * TAU, r = 6.5 + 27 * Math.pow(R(), .85), x = Math.cos(a) * r * 1.35, z = Math.sin(a) * r - 1;
    if (z > 3.5 && Math.abs(x) < 6 + z * .9) continue; if (z > 15) continue;
    if (trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.3)) continue; trees.push([x, z, 8 + 9 * R(), r]); i++;
  }
  trees.sort((p, q) => p[1] - q[1]); const sum = trees.reduce((s, t) => s + 1 / (6 + t[3]), 0);
  for (const t of trees) spruce(f, Math.round(272000 * Q / (6 + t[3]) / sum), t[0], t[1], t[2], L, tone, .92, .1);
  snowField(f, PERSON0 - LOGS - STONES - DUST - f.n, 34);
  for (let k = 0; k < DUST; k++) f.put((R() - .5) * 34, R() * 9, 11 - R() * 26, K.DUST, .72, .88, 1, .24 + .22 * R());
  for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + .4 + R() * .4, bx = Math.cos(a) * .5, bz = Math.sin(a) * .5, tx = -Math.cos(a) * .1, tz = -Math.sin(a) * .1, id = j * 17;   // polana
    for (let k = 0; k < LOGS / 6; k++) { const t = R(), b = R() * TAU, ridge = noise(b * 4 + id, t * 5), r = .062 * (.8 + .4 * ridge), y = mix(.03, .46, t); const cap = R() < .12;
      const q = cap ? Math.sqrt(R()) : 1, tt = cap ? 0 : t; f.put(FP[0] + mix(bx, tx, tt) + Math.cos(b) * r * q, gy + mix(.03, .46, tt) + Math.sin(b) * r * .8 * q, FP[2] + mix(bz, tz, tt) + Math.sin(b) * r * .6 * q, 1.25, cap ? .5 : .3 * ridge + .1, cap ? .36 : .22 * ridge + .09, cap ? .2 : .16 * ridge + .09, .3 + .2 * ridge); } }
  for (let j = 0; j < 13; j++) { const a = j / 13 * TAU + G() * .07, d = .76 + .06 * R(), sx = .12 + .05 * R(), sy = .1 + .05 * R(), sz = .12 + .04 * R(), ca = Math.cos(a), sa = Math.sin(a); // krąg kamieni
    for (let k = 0; k < STONES / 13; k++) { const u = 1 - 1.45 * R(), b = R() * TAU, q = Math.sqrt(Math.max(0, 1 - u * u)), tx = Math.cos(b) * q, tz = Math.sin(b) * q, n = .84 + .3 * noise(tx * 2 + j * 9, tz * 2 + u * 1.5), grain = .55 + .9 * noise(tx * 7 + j, u * 7 + tz * 5);
      const snow = u > .7 - .2 * noise(b * 2, j) && tx > -.2 ? 1 : 0, wa = Math.pow(clamp(-tx * .85 + u * .3), 1.3) * .58 * grain, li = clamp(.07 + .16 * Math.max(0, u) + .3 * snow) * grain, nx = ca * tx - sa * tz, nz = sa * tx + ca * tz;
      f.put(FP[0] + ca * (d + tx * sx * n) - sa * tz * sz * n, gy + u * sy * n, FP[2] + sa * (d + tx * sx * n) + ca * tz * sz * n, 1.35, clamp(.5 * li + wa), u > .55 ? .25 : (Math.atan2(nz, nx) / TAU + 1) % 1, clamp(.2 * (.5 * li + wa) + .76 * li), .6); } }
  const kid = Math.round(PERSON * .36), from = f.n; person(f, PERSON - kid, -.52, .34, L, 1, [.5, .74, .86], 1, true); person(f, kid, .02, .62, L, 1, [.5, .74, .86], .62, true);
  if (from !== PERSON0) console.warn('postacie nie na swoim miejscu', from, PERSON0);
  for (let k = 0; k < FLAME; k++) f.put(R(), R(), R(), K.FIRE, R(), R(), R(), .5 + .5 * R()); // płomień: same liczby losowe, kształt liczy karta graficzna
  for (let k = 0; k < 1500 * Q; k++) f.put(R(), R(), R(), K.EMBER, 1, .6, .2, .9);
  for (let k = 0; k < 5600 * Q; k++) f.put(R(), R(), R(), K.STRIKE, 1, .8, .5, .9);
  return f;
}

/* ---------- 1. płatek: punkt zna swoją komórkę na siatce, reszta jest mgłą ---------- */
function makeFlake() {
  const f = new Shape(), RG = 108;
  while (f.n < SEED) f.put(G() * .4, G() * .4, R() * 2 - 1, 0, 128 / 255, 128 / 255, 1, .7);
  const bokeh = 5200 * Q; for (let k = 0; k < bokeh; k++) { const warm = R() < .3; warm ? f.put(5.5 + G() * 2, -4.4 + G() * 1.2, -11 + G() * 2, 1, 1, .5, .16, .55 + .3 * R()) : f.put(G() * 13, G() * 8, -7 - R() * 14, 1, .4, .62, .85, .22 + .25 * R()); }
  while (f.n < N) { const q = Math.round((R() * 2 - 1) * RG), r = Math.round((R() * 2 - 1) * RG); if (Math.abs(q + r) > RG) continue;
    const jx = R() - .5, jy = R() - .5; f.put(q + r / 2 + jx, r * .8660254 + jy, R() * 2 - 1, 0, (q + 128) / 255, (r + 128) / 255, 1, .4 + .4 * R()); }
  return f;
}

/* ---------- 2. galaktyka ---------- */
function makeGalaxy() {
  const f = new Shape(), pitch = 1 / Math.tan(.27);
  const sa = Math.log(6.1 / 1.1) * pitch; seedBall(f, Math.cos(sa) * 6.1, .02, Math.sin(sa) * 6.1, K.SEED, .05);
  const knots = Array.from({ length: 260 }, () => { const r = 1.8 + 8 * R(); return [r, R() < .5 ? 0 : Math.PI, G() * .13 - .06, .03 + .1 * R() * R()]; });
  while (f.n < N) {
    const u = R();
    if (u < .2) { const r = Math.abs(G()) * .75 + .02, a = R() * TAU, y = G() * .32 * Math.exp(-r * .5); f.put(Math.cos(a) * r * 1.25, y, Math.sin(a) * r, 0, 1, .8, .56, .5 * Math.exp(-r * .5) + .16); }
    else if (u < .72) { const r = 1.05 + 10.4 * Math.pow(R(), .85), arm = R() < .82 ? (R() < .5 ? 0 : Math.PI) : (R() < .5 ? 1.7 : 4.5), a = Math.log(r / 1.1) * pitch + arm + G() * (.17 + .16 * R()), l = fbm(Math.cos(a) * r * 1.4 + 9, Math.sin(a) * r * 1.4 + 9);
      const q = clamp(r / 9), b = .2 + .75 * l * l * 1.7; f.put(Math.cos(a) * r, G() * .07, Math.sin(a) * r, 0, mix(.95, .5, q), mix(.84, .72, q), mix(.74, 1, q), b * mix(1, .7, q) * (1 - .9 * sst(7.6, 11.4, r + G() * .5))); }
    else if (u < .755) { const k = knots[Math.floor(R() * knots.length)], a = Math.log(k[0] / 1.1) * pitch + k[1] + k[2], s = k[3]; f.put(Math.cos(a) * k[0] + G() * s, G() * .04, Math.sin(a) * k[0] + G() * s, 0, 1, .5, .55, .36); }
    else if (u < .93) { const r = -Math.log(1 - R() * .985) * 2.6, a = R() * TAU; f.put(Math.cos(a) * r, G() * .16, Math.sin(a) * r, 0, .72, .76, .88, .24); }
    else { const x = G(), y = G(), z = G(), l = 70 / Math.hypot(x, y, z); f.put(x * l, y * l, z * l, K.STAR, .85, .9, 1, .2 + .6 * Math.pow(R(), 7)); }
  } return f;
}

/* ---------- 3. sieć galaktyk: przybliżenie Zeldowicza (równy gaz + zmarszczki = nici i węzły) ---------- */
async function makeWeb() {
  const f = new Shape(), W = 44, BX = [30, 17, 30], kx = [], ky = [], kz = [], ph = [], am = [], kk = [];
  for (let i = 0; i < W; i++) { const k = .22 * Math.pow(9, i / (W - 1)), u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); kk.push(k); kx.push(k * q * Math.cos(a)); ky.push(k * u); kz.push(k * q * Math.sin(a)); ph.push(R() * TAU); am.push(.74 * Math.pow(k / .5, -.95)); }
  while (f.n < SEED) f.put(G() * .035 + 2.2, G() * .035 - .4, G() * .035 + 6, K.SEED, 1, .66, .3, .8);
  while (f.n < N) {
    if (f.n % 40000 < 2) await new Promise(r => setTimeout(r, 0)); // oddech dla przeglądarki
    const x = (R() * 2 - 1) * BX[0], y = (R() * 2 - 1) * BX[1], z = (R() * 2 - 1) * BX[2]; let X = x, Y = y, Z = z, d = 0;
    for (let i = 0; i < W; i++) { const t = kx[i] * x + ky[i] * y + kz[i] * z + ph[i], s = Math.sin(t) * am[i] / kk[i]; X += kx[i] * s; Y += ky[i] * s; Z += kz[i] * s; d -= am[i] * kk[i] * Math.cos(t); }
    const h = clamp(.36 + d * .24); for (let j = 0; j < 2; j++) f.put(X + j * G() * .07, Y + j * G() * .07, Z + j * G() * .07, 0, mix(.28, 1, h * h), mix(.42, .8, h), mix(.9, .6, h * h), .13 + .57 * h + .25 * Math.pow(R(), 8));
  } return f;
}

/* ---------- 4. czarna dziura: (promień, faza, wysokość) w masach ---------- */
function makeHole() {
  const f = new Shape();
  while (f.n < SEED) f.put(13.5 + G() * .16, G() * .012, G() * .1, 4, 1, .62, .25, .8);
  while (f.n < N) {
    if (R() < .11) { const x = G(), y = G(), z = G(), l = 1 / Math.hypot(x, y, z); f.put(x * l, y * l, z * l, R() < .86 ? 2 : 3, .8, .88, 1, .18 + .7 * Math.pow(R(), 6)); continue; }
    const r = 6.05 + 19 * Math.pow(R(), 1.35), a = R() * TAU, streak = fbm(r * 1.7, (a + Math.log(r) * 5) * 1.1 % TAU), ring = noise(r * 5.5, 3);
    const e = Math.pow(6 / r, 1.25) * (.08 + 2.1 * streak * ring * ring * 1.5) * sst(6, 7.2, r + .5) * (1 - sst(19, 25, r));
    f.put(r, a, G() * .014 * r, R() < .74 ? 0 : 1, 1, .74, .45, .12 + .95 * Math.sqrt(e) * .8);
  } return f;
}

/* ---------- 5. cząstki między pniami ----------
   Najpierw śnieżki i mur, potem to samo z pojedynczą cząstką. Miejsca śladów losujemy z prawdziwego rozkładu:
   raz dla śnieżek, raz dla cząstek (dwie fale, które się dodają), raz dla cząstek podglądanych. */
// Fala z jednej przerwy to suma dwóch wiązek, wąskiej i szerokiej: BEAM = [siła, szerokość]. Obie spełniają równanie falowe.
// Dzięki temu z jednego wzoru wychodzą i wyraźne paski, i dwie osobne plamy, gdy wiadomo, którą stroną leciał elektron.
const LAM = .78, BEAM = [[1, 1.12], [3, .14]], WALL = 8.5, SHORE = 6.4, DEEP = .8, HITS = 6000, hit = { x: [new Float32Array(HITS), new Float32Array(HITS), new Float32Array(HITS)], y: new Float32Array(HITS), side: new Int8Array(HITS) };
// Śnieżki: kto rzuca, stoi za swoją przerwą (STAND), a śnieżka leci prosto, więc trafia w STAND + (SLIT - STAND) / 2,7 * 11,2.
const STAND = 2.3, HANDZ = 2.7, AIMX = STAND + (SLIT - STAND) / HANDZ * (HANDZ + WALL), MAN = 5, BALLS = 420, VOL0 = .9, VOL1 = 4.3, FLY = .95;
function beam(d, z) { let re = 0, im = 0; for (const [c, w] of BEAM) { const zr = Math.PI * w * w / LAM, wz = w * Math.hypot(1, z / zr), a = c * Math.sqrt(w / wz) * Math.exp(-d * d / (wz * wz)), f = Math.PI / LAM * d * d / (z + zr * zr / z) - .5 * Math.atan(z / zr); re += a * Math.cos(f); im += a * Math.sin(f); } return [re, im]; }
function slits(x, z, V) { const a = beam(x - SLIT, z), b = beam(x + SLIT, z); return a[0] ** 2 + a[1] ** 2 + b[0] ** 2 + b[1] ** 2 + 2 * V * (a[0] * b[0] + a[1] * b[1]); }
function snowWall(f, count, x0, x1, z0, thick, h, br) { // mur z ubitych śniegowych cegieł; patrzymy na niego od strony ujemnego z
  const area = [h, thick * .9, x0 > -6 && Math.abs(x0) < 2.7 ? thick * h * .4 / (x1 - x0) : 0, x1 < 6 && Math.abs(x1) < 2.7 ? thick * h * .4 / (x1 - x0) : 0], sum = area.reduce((q, v) => q + v, 0), BW = .78, BH0 = .4;
  for (let k = 0; k < count; k++) { let u = R() * sum, face = 0; while (face < 3 && u > area[face]) u -= area[face++];
    const x = face === 2 ? x0 : face === 3 ? x1 : mix(x0, x1, R()), y = face === 1 ? h : h * R(), z = face === 0 ? z0 : z0 + thick * R(), row = Math.floor(y / BH0), bx = ((x + row * BW * .5) / BW % 1 + 1) % 1, by = y / BH0 % 1, ed = Math.min(Math.min(bx, 1 - bx) * BW, face === 1 ? 1 : Math.min(by, 1 - by) * BH0), joint = sst(.012, .055, ed), top = h + .07 * (noise(x * 2.1, z0 * 3) - .5);
    const grain = .72 + .5 * noise(x * 9, y * 9 + z * 5), lit = face === 1 ? .95 : (.34 + .24 * by) * (.35 + .65 * joint), bulge = joint * .05; f.put(x + G() * .006, y * top / h, z - (face === 0 ? bulge : 0), 1, .52 * lit + .06, .76 * lit + .06, .98 * lit + .05, br * Math.sqrt(lit) * grain * (1 - sst(4.8, 7, Math.abs(x)))); }
}
function makeWave() {
  const f = new Shape(), tone = [.3, .56, .72];
  while (f.n < SEED) f.put(G() * .1, G() * .1, G() * .1, 5, 1, .66, .3, .7);
  const trees = []; for (let i = 0; i < 26; i++) trees.push([(i / 25 * 2 - 1) * 19 + G() * .5, 12.5 + 12 * R(), 8 + 6 * R()]); trees.sort((q, v) => v[1] - q[1]); // las w tle
  for (const [x, z, h] of trees) spruce(f, Math.round(95000 * Q / 26), x, z, h, [-.5, .5, -.7], tone, .95 * (1 - .3 * sst(12, 24, z)), .42, 2.55, 0);
  const W1 = 62000 * Q, W2 = 84000 * Q, KID = 5200 * Q | 0, BIG = 8200 * Q | 0, rest = N - HITS - W1 - W2 - KID - BIG - f.n;
  for (let k = 0; k < rest; k++) { const u = R(), d0 = 8.4 * Math.pow(3.6, R()); let z = d0 - 13.4, x = (R() * 2 - 1) * d0 * .52 + G() * 1.6; if (u < .42) { z = WALL * R(); x = (R() * 2 - 1) * 4.6 + G() * 1.1; }
    const e = 1 - sst(5, 12, Math.abs(x) - .12 * z); f.put(x, (noise(x * 1.1, z * 1.1) - .5) * .14 + (z > WALL + .4 ? (z - WALL) * .02 : 0), z, 0, .55, .82, 1, (.38 + .34 * R()) * Math.sqrt(e) * (.75 + .5 * fbm(x * .5, z * .5))); }
  snowWall(f, W2, -7.2, 7.2, WALL, .5, 2.7, .62);
  const g0 = SLIT - .38, g1 = SLIT + .38, w1 = 2 * g0 + 2 * (7 - g1); snowWall(f, Math.round(W1 * 2 * g0 / w1), -g0, g0, -.25, .5, 1.2, .72); for (const e of [-1, 1]) snowWall(f, Math.round(W1 * (7 - g1) / w1) - 2, e < 0 ? -7 : g1, e < 0 ? -g1 : 7, -.25, .5, 1.2, .72);
  for (const [n, x, z, s] of [[KID, -STAND, -2.95, .74], [BIG, STAND, -3.05, 1]]) { const k = f.n; person(f, n, x, z, [-.6, .5, -.6], 0, [1, .7, .42], s); for (let i = k; i < f.n; i++) { f.p[i * 4 + 1] -= groundH(x, z); f.p[i * 4 + 3] = 1; } }
  while (f.n < N - HITS) f.put(G() * 6, .02, -4 - 5 * R(), 0, .55, .82, 1, .3);
  let top = 0; for (let x = -6; x < 6; x += .1) top = Math.max(top, slits(x, SHORE - DEEP, 1) * 1.1); const draw = (z, f) => { for (; ;) { const x = (R() * 2 - 1) * 6.4; if (R() * top < f(x, z)) return x; } };
  for (let i = 0; i < HITS; i++) { const e = hit.side[i] = R() < .5 ? -1 : 1; hit.x[0][i] = e * (AIMX + clamp(G() * .34, -.9, .9)); hit.y[i] = .35 + 1.75 * (R() + R() + R()) / 3; const z = SHORE + (hit.y[i] - 1.2) * DEEP; hit.x[1][i] = draw(z, (x, q) => slits(x, q, 1)); hit.x[2][i] = draw(z, (x, q) => { const a = beam(x - e * SLIT, q); return a[0] * a[0] + a[1] * a[1]; }); f.put(hit.x[1][i], hit.x[2][i], hit.x[0][i], 6 + (i + .5) / HITS, hit.y[i] / 2.55, 1, 1, 1); }
  return f;
}

/* ---------- 10. pnie i czarna powierzchnia: tu lecą pojedyncze cząstki ---------- */
function makeTrunks() {
  const f = new Shape();
  while (f.n < SEED) f.put(G() * .1, G() * .1, G() * .1, 5, 1, .66, .3, .7);
  for (let i = 0; i < 11000 * Q; i++) f.put(G() * .1, G() * .1, G() * .1, 5.2, 1, .66, .3, .7); // reszta mgiełki elektronu, znika po podejrzeniu
  const trunks = [[0, .7], [-.9, .44], [.9, .46]]; for (let i = 0; i < 9; i++) { const x = SLIT + 1.34 + i * 1.02 + (R() - .5) * .1; trunks.push([x, .5 + R() * .1], [-x, .5 + R() * .1]); }
  const per = Math.floor(128000 * Q / trunks.length);
  for (const [x, r] of trunks) { const id = x * 31, zo = (R() - .5) * .14; for (let k = 0; k < per; k++) {
      const h = 11 * Math.pow(R(), 1.25), a = R() * TAU, ridge = noise(a * 5.5 + id, h * .7) * .16 + noise(a * 13 + id, h * 2.4) * .06, rr = r * (1 + .55 * Math.exp(-h * 2.6)) * (.86 + ridge) * (1 - h * .02);
      const nx = Math.cos(a), nz = Math.sin(a), lit = clamp(.16 + .5 * Math.max(0, nz) + .35 * Math.max(0, -nx)) * (.45 + ridge * 3.4) * Math.exp(-h * .17);
      f.put(x + nx * rr, h - .1, zo + nz * rr, 1, .62 * lit + .05, .8 * lit + .07, .9 * lit + .09, .34 + .66 * lit); } }
  while (f.n < N - HITS) { const near = R() < .82, z = near ? 13.5 * Math.pow(R(), .85) : -7.5 * R(), x = (R() - .5) * (near ? 25 : 22); f.put(x, 0, z, 0, .55, .82, 1, .5 + .4 * R()); }
  for (let i = 0; i < HITS; i++) f.put(hit.x[1][i], hit.x[2][i], 0, 6 + (i + .5) / HITS, hit.y[i] / 2.55, 1, 1, 1);
  return f;
}

/* ---------- 9. przestrzeń jako siatka: (x, 0, z), planeta i satelita ---------- */
const ORBIT = 4.7, GX = 15, GZ = 11, CELL = 1;
function makeSpace() {
  const f = new Shape(), fade = (x, z) => 1 - sst(.55, 1, Math.hypot(x / GX, z / GZ));
  while (f.n < SEED) { const k = f.n, body = k < SEED * .4, sx = body ? .17 : .2, side = R() < .5 ? -1 : 1; let x = (R() * 2 - 1) * sx, y = (R() * 2 - 1) * (body ? .13 : .012), z = body ? (R() * 2 - 1) * .13 : side * (.2 + .62 * R()), l = .9; // satelita: kostka i dwa panele
    if (body) { const e = Math.floor(R() * 3), v = R() < .5 ? -1 : 1; if (e === 0) x = v * sx; else if (e === 1) y = v * .13; else z = v * .13; l = e === 1 && v > 0 ? 1 : .55; } else l = Math.abs(((z * side - .2) / .62 * 4) % 1 - .5) > .42 || Math.abs(x) > .185 ? .35 : .85;
    body ? f.put(x, y, z, 4, 1 * l, .8 * l, .5 * l, .8) : f.put(x, y, z, 4, .35 * l, .62 * l, 1 * l, .72); }
  for (let k = 0; k < 14000 * Q; k++) { let x = G(), y = G(), z = G(); const l = 80 / Math.hypot(x, y, z); f.put(x * l, y * l, z * l, 5, .8, .88, 1, .16 + .7 * Math.pow(R(), 7)); }
  const lines = N - 14000 * Q - 26000 * Q - 60000 * Q - 21000 * Q - f.n; for (let k = 0; k < lines; k++) { if (k % 5 < 2) { const x = (R() * 2 - 1) * GX, z = (R() * 2 - 1) * GZ; f.put(x, 0, z, 0, .3, .58, .92, .3 * Math.sqrt(fade(x, z)) * (.5 + .5 * R())); continue; } const alongX = R() < .55; let x, z; if (alongX) { x = (R() * 2 - 1) * GX; z = Math.round((R() * 2 - 1) * GZ / CELL) * CELL; } else { x = Math.round((R() * 2 - 1) * GX / CELL) * CELL; z = (R() * 2 - 1) * GZ; } f.put(x + G() * .017, 0, z + G() * .017, 0, .34, .62, .95, (.27 + .2 * R()) * Math.sqrt(fade(x, z)) + .02); }
  for (let k = 0; k < 26000 * Q; k++) { const x = Math.round((R() * 2 - 1) * GX / 2) * 2, z = Math.round((R() * 2 - 1) * GZ / 2) * 2; f.put(x, 0, z, 2, 1, .86, .6, .8 * Math.sqrt(fade(x, z))); } // zegary na przecięciach
  for (let k = 0; k < 60000 * Q; k++) { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u), x = Math.cos(a) * q, z = Math.sin(a) * q, n = noise(x * 2.1 + 5, u * 2.1 + z * 1.7) * .62 + noise(x * 5 + 2, u * 5 + z * 4.2) * .28 + noise(x * 11, u * 11 + z * 9) * .1, cl = noise(x * 3.3 + 40, u * 6.5 + z * 2.2), land = n > .54, ice = Math.abs(u) > .86 + .08 * n;
    const c = cl > .66 || ice ? [.9, .95, 1] : land ? [.34 + .3 * n, .5 + .1 * n, .24] : [.07, .26 + .25 * n, .62]; f.put(x, u, z, 1, c[0], c[1], c[2], .8); }
  while (f.n < N) f.put(R(), R() * 2 - 1, R() * 2 - 1, 3, 1, .76, .42, .7); // tor satelity
  return f;
}

/* ---------- Układ Słoneczny. Odległości i rozmiary są ściśnięte, ale kąty planet liczymy z dzisiejszej daty,
   a czasy obiegu są prawdziwe. [półoś w AU, długość średnia i jej zmiana na sto lat, peryhelium, mimośród, promień na ekranie] ---------- */
const PLANETS = [[.387, 252.25, 149472.67, 77.46, .2056, .07], [.723, 181.98, 58517.82, 131.6, .0068, .12], [1, 100.46, 35999.37, 102.94, .0167, .135], [1.524, 355.43, 19140.3, 336.06, .0934, .095], [5.203, 34.4, 3034.75, 14.73, .0484, .44], [9.537, 49.94, 1222.49, 92.6, .0539, .35], [19.19, 313.23, 428.48, 170.95, .0473, .22], [30.07, 304.88, 218.46, 44.96, .0086, .21]];
const SUNR = .66, orbR = a => 2.05 * Math.sqrt(a), DAY0 = (Date.now() / 864e5 - 10957.5) / 36525; // setki lat od początku 2000 roku
function planetAt(i, years) { const [a, l0, l1, w, e] = PLANETS[i], T = DAY0 + years / 100, l = l0 + l1 * T, M = (l - w) * Math.PI / 180; return [orbR(a), (l * Math.PI / 180 + 2 * e * Math.sin(M) + 1.25 * e * e * Math.sin(2 * M)) % TAU]; }
function makeSolar() {
  const f = new Shape(), ball = (n, w, col) => { for (let k = 0; k < n * Q; k++) { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u), x = Math.cos(a) * q, z = Math.sin(a) * q; f.put(x, u, z, w, ...col(x, u, z), .8); } };
  while (f.n < SEED) f.put(R(), G(), G(), 50, 1, .7, .32, .7); // ziarno: krąg wokół Ziemi
  for (let k = 0; k < 62000 * Q; k++) { const band = R() < .6; let x, y, z; if (band) { const a = R() * TAU, g = G() * .13; x = Math.cos(a); z = Math.sin(a); y = x * .55 + g; z += g * .3; } else { x = G(); y = G(); z = G(); } const l = 80 / Math.hypot(x, y, z), t = R(); f.put(x * l, y * l, z * l, 40, mix(.7, 1, t), mix(.82, .88, t), mix(1, .76, t), .14 + .72 * Math.pow(R(), band ? 11 : 7)); }
  for (let i = 0; i < 8; i++) for (let k = 0; k < [9, 10, 14, 11, 15, 17, 19, 22][i] * 1000 * Q; k++) f.put(R(), orbR(PLANETS[i][0]), G() * .008, 10 + i, ...(i === 2 ? [.5, .78, 1] : [.62, .66, .74]), .42);
  for (let k = 0; k < 20000 * Q; k++) f.put(orbR(2.15 + 1.15 * Math.pow(R(), .8)) + G() * .03, R(), G() * .05, 20, .7, .62, .52, .12 + .34 * Math.pow(R(), 5));
  ball(5000, 1, (x, y, z) => { const n = noise(x * 5 + 9, y * 5 + z * 4); return [.5 + .3 * n, .46 + .26 * n, .42 + .22 * n]; });
  ball(10000, 2, (x, y, z) => { const n = noise(x * 2 + y * 3, y * 6 + z); return [.95, .8 + .1 * n, .52 + .2 * n]; });
  ball(20000, 3, (x, u, z) => { const n = noise(x * 2.1 + 5, u * 2.1 + z * 1.7) * .62 + noise(x * 5 + 2, u * 5 + z * 4.2) * .38, cl = noise(x * 3.3 + 40, u * 6.5 + z * 2.2); return cl > .66 || Math.abs(u) > .88 ? [.95, .98, 1] : n > .54 ? [.36, .6, .3] : [.12, .42, .95]; });
  ball(8000, 4, (x, y, z) => { const n = noise(x * 3 + 3, y * 3 + z * 3); return Math.abs(y) > .93 ? [1, .95, .9] : [.95, .4 + .16 * n, .2 + .1 * n]; });
  ball(62000, 5, (x, y, z) => { const b = noise(y * 9 + 3 + .35 * noise(x * 6, z * 6), 2), d = Math.hypot(x - .75, (y + .32) * 2.1, z - .55) < .3; return d ? [.95, .42, .26] : [.6 + .4 * b, .46 + .4 * b, .32 + .4 * b]; });
  ball(38000, 6, (x, y) => { const b = noise(y * 8 + 1, 7); return [.85 + .15 * b, .7 + .16 * b, .44 + .2 * b]; });
  for (let k = 0; k < 40000 * Q; k++) { const r = mix(1.24, 2.27, R()), gap = r > 1.95 && r < 2.03 ? .08 : 1, v = .5 + .5 * noise(r * 22, 4); f.put(r, R(), G() * .003, 30, .92, .8, .6, (r < 1.53 ? .3 : .62) * Math.sqrt(gap) * (.6 + .5 * v)); }
  ball(16000, 7, (x, y) => [.56, .86, .92]); ball(15000, 8, (x, y, z) => { const n = noise(x * 3, y * 7 + z); return [.2 + .1 * n, .38 + .16 * n, .98]; });
  for (let k = 0; k < 26000 * Q; k++) { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); f.put(Math.cos(a) * q, u, Math.sin(a) * q, 9, 1, .5, .16, .5 * R()); } // korona
  while (f.n < N) { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); f.put(Math.cos(a) * q, u, Math.sin(a) * q, 0, 1, .8, .4, .8); }
  return f;
}

/* ---------- lot: gwiazdy mijane po drodze (po osiem punktów na smugę) i te dalekie ---------- */
function makeFlight() {
  const f = new Shape(); seedBall(f, 0, 0, 0, K.SEED, .045);
  while (f.n < N) { const far = R() < .22, t = R(), c = [mix(.62, 1, t), mix(.8, .84, t), mix(1, .62, t)]; let x, y, z, b;
    if (far) { const a = R() * TAU; x = G(); y = G(); z = G(); if (R() < .8) { x = Math.cos(a) * 1.2; z = Math.sin(a) - .5; y = G() * .1 * (1 + 1.6 * Math.max(0, -z)); } const l = 150 / Math.hypot(x, y, z); x *= l; y *= l; z *= l; b = .12 + .5 * Math.pow(R(), 6); }
    else { const r = 3.2 + 61 * Math.sqrt(R()), a = R() * TAU; x = Math.cos(a) * r; y = Math.sin(a) * r * .62; z = R() * 200; b = .3 + .65 * Math.pow(R(), 4); }
    for (let j = 0; j < 8; j++) f.put(x, y, z, far ? 1 : 0, ...c, far && j ? b * .5 : b); }
  return f;
}

/* ---------- atom węgla: mgiełka losowana z prawdziwego rozkładu elektronów, w środku jądro, a w nim kwarki ---------- */
const NUC = [[0, 0, 1.02], [.92, .2, .42], [-.86, .3, .46], [.1, .96, .3], [-.05, -.94, .36], [.52, .72, -.5], [-.6, .66, -.46], [.62, -.66, -.42], [-.58, -.7, -.4], [.98, -.1, -.56], [-.98, -.16, -.5], [0, .05, -1]];
function makeAtom() {
  const f = new Shape(), gam = k => { let s = 0; for (let i = 0; i < k; i++) s -= Math.log(1 - R() * .99999); return s; }, A0 = 1.32;
  while (f.n < SEED) f.put(G(), G(), G(), 50, 1, .72, .36, .8);
  for (let k = 0; k < 22000 * Q; k++) { const x = G(), y = G(), z = G(), l = (30 + 40 * R()) / Math.hypot(x, y, z); f.put(x * l, y * l, z * l, 40, .5, .68, .95, .1 + .4 * Math.pow(R(), 6)); }
  for (let i = 0; i < 12; i++) for (let k = 0; k < 14500 * Q; k++) { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); f.put(Math.cos(a) * q, u, Math.sin(a) * q, 1 + i, ...([0, 1, 4, 6, 8, 9].includes(i) ? [1, .58, .32] : [.42, .6, .86]), .8); } // 6 protonów i 6 neutronów
  for (let j = 0; j < 3; j++) { for (let k = 0; k < 9000 * Q; k++) f.put(G(), G(), G(), 20 + j, ...[[1, .5, .3], [.4, .95, .7], [.5, .62, 1]][j], .8); for (let k = 0; k < 10000 * Q; k++) f.put(R(), G(), G(), 30 + j, 1, .86, .6, .5); }
  while (f.n < N) { const s = R(); let r, x, y, z, c; { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); x = Math.cos(a) * q; y = u; z = Math.sin(a) * q; }
    if (s < .2) { r = gam(3) / 11.4; c = [1, .84, .62]; } else if (s < .5) { let o; do { o = R() * 16; } while (R() > (2 - o) ** 2 * o * o * Math.exp(-o) / 3.1); r = o / 3.2; c = [.42, .7, 1]; } // 1s i 2s
    else { const ax = s < .75 ? 0 : 1; do { const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u); x = Math.cos(a) * q; y = u; z = Math.sin(a) * q; } while (R() > (ax ? y : x) ** 2); r = gam(5) / 3.2; c = ax ? [.62, .6, 1] : [.4, .9, .95]; } // dwa listki 2p
    f.put(x * r * A0, y * r * A0, z * r * A0, 0, ...c, s < .2 ? .42 : .5); }
  return f;
}

/* ---------- 6. słonecznik: (wzdłuż promienia, wysokość, w poprzek), w = numer pestki ---------- */
function makeFlower() {
  const f = new Shape(); seedBall(f, 0, .1, 0, -2, .07);
  for (let n = 0; n < FL; n++) { const q = n / FL, open = sst(.42, .75, q), per = Math.round(mix(110, 215, open) * Q);
    const c = q < .3 ? [mix(.62, .6, q * 3), mix(.72, .5, q * 3), .3] : [mix(.62, 1, open), mix(.4, .68, open), mix(.2, .24, open)];
    for (let k = 0; k < per; k++) { const t = R(), a = R() * TAU, bud = .058 * Math.sqrt(1 - Math.pow(t * .94, 2)), r = bud * mix(.9, .62 + .6 * t, open), h = t * mix(.1, .3, open);
      const lit = .16 + .95 * t * t; f.put(Math.cos(a) * r + open * t * .03, h, Math.sin(a) * r, n, c[0] * lit, c[1] * lit, c[2] * lit, .24 + .5 * t * t); } }
  const PET = 144, per = 900 * Q; for (let j = 0; j < PET; j++) { const n = FL + 4 + j, len = 2.5 + .8 * R(), wid = .3 + .1 * R(), lift = j < 60 ? .55 : .2, curl = (R() - .3) * .8, tw = (R() - .5) * .5;
    for (let k = 0; k < per; k++) { const s = Math.pow(R(), .8), w = wid * Math.pow(Math.sin(Math.PI * Math.pow(s * .97 + .03, .72)), .8), v = (R() * 2 - 1), vein = .55 + .45 * Math.abs(Math.sin(v * 9)), edge = .7 + .3 * v * v;
      f.put(s * len + .05, .05 + lift * Math.sin(s * 2.2) * .8 - curl * s * s + v * w * tw + v * v * w * .35, v * w, n, 1, mix(.56, .78, s), mix(.07, .24, s), (.36 + .3 * s) * vein * edge + .05); } }
  while (f.n < N) { const a = R() * TAU, r = 2 + 13 * Math.sqrt(R()); f.put(Math.cos(a) * r, -2 + 6 * R(), Math.sin(a) * r, -1, 1, .75, .42, .08 + .3 * Math.pow(R(), 5)); }
  return f;
}

/* ---------- 7. stare drzewo o świcie ---------- */
function growTree() {
  const seg = [], tips = []; let az = 0;
  (function branch(x, y, z, dx, dy, dz, len, rad, lvl) {
    const st = lvl === 0 ? 9 : 7, r0 = rad; const kids = lvl === 0 ? 13 : lvl === 1 ? 9 : lvl === 2 ? 6 : 4; let next = lvl === 0 ? .38 : .26; const step = (1 - next) / kids;
    for (let i = 0; i < st; i++) {
      const t0 = i / st, t1 = (i + 1) / st, wob = [.06, .17, .25, .32, .36][lvl];
      dx += G() * wob; dy += G() * wob * .6 + [.04, .045, .025, 0, -.03][lvl]; dz += G() * wob; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const s = len / st, nx = x + dx * s, ny = y + dy * s, nz = z + dz * s, ra = r0 * mix(1, .34, t0), rb = r0 * mix(1, .34, t1); seg.push([x, y, z, nx, ny, nz, ra, rb, lvl]);
      if (lvl >= 3) tips.push([nx, ny, nz, lvl]);
      while (lvl < 4 && next <= t1 + 1e-6) { const q = (next - t0) / (t1 - t0), bx = mix(x, nx, q), by = mix(y, ny, q), bz = mix(z, nz, q); az += GOLD; // gałęzie co 137,5°
        let ux = -dz, uz = dx, ul = Math.hypot(ux, uz) || 1; if (ul < .05) { ux = 1; uz = 0; ul = 1; } ux /= ul; uz /= ul; const vx = dy * uz, vy = dz * ux - dx * uz, vz = -dy * ux;
        const c = Math.cos(az), s2 = Math.sin(az), an = lvl === 0 ? mix(1.55, .35, next) : .55 + .45 * R(), sa = Math.sin(an), ca = Math.cos(an);
        const cl = lvl === 0 ? 9.6 * mix(1.08, .5, next) * (.85 + .3 * R()) : len * (.4 + .2 * R()) * mix(1.1, .7, next);
        branch(bx, by, bz, dx * ca + (ux * c + vx * s2) * sa, dy * ca + vy * s2 * sa, dz * ca + (uz * c + vz * s2) * sa, cl, mix(ra, rb, q) * (lvl === 0 ? .5 : .56), lvl + 1); next += step; }
      x = nx; y = ny; z = nz;
    }
  })(0, -.2, 0, 0, 1, 0, 9.4, 1.02, 0);
  return { seg, tips };
}
function dawnRest(f, meadowCount, L) {
  for (let i = 0; i < 24; i++) { const a = Math.PI * (.96 + 1.08 * R()), r = 20 + 16 * R(); spruce(f, Math.round(1500 * Q), Math.cos(a) * r * 1.5, Math.sin(a) * r, 9 + 7 * R(), L, [.7, .5, .42], .5); }
  meadow(f, meadowCount, 36, [.3, .5, .3]);
  for (let k = 0; k < 3000 * Q; k++) f.put(G() * 10, .2 + R() * 9, G() * 7 + 2, K.DUST, 1, .74, .4, .4);
  sky(f, N - f.n, .4); return f;
}
function makeTree(seed = 34) {
  _s = seed; const f = new Shape(), L = [.8, .28, -.25], tree = growTree();
  while (f.n < SEED) { const t = .16 + .13 * G(), a = R() * TAU, r = .34 * R(); f.put(Math.cos(a) * r, Math.max(.1, t * 6.5), .3 + Math.sin(a) * r, K.SEED, 1, .55, .2, .17); }
  person(f, PERSON * .64 | 0, 2.9, 3.4, L, 0, [1, .74, .46]); person(f, PERSON * .36 | 0, 3.42, 3.62, L, 0, [1, .74, .46], .62);
  let W = 0; const w = tree.seg.map(s => W += Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) * Math.pow(s[6], .98));
  let acc = 0, prev = 0; const wood = 170000 * Q;
  tree.seg.forEach((s, i) => { acc += (w[i] - prev) / W * wood; prev = w[i]; for (; acc >= 1; acc--) { const t = R(), a = R() * TAU, y = mix(s[1], s[4], t);
      let r = mix(s[6], s[7], t); const ridge = s[8] === 0 ? noise(a * 4.5, y * .7) * .3 + noise(a * 11, y * 2) * .12 : .15; if (s[8] === 0) r *= 1 + .95 * Math.exp(-Math.max(0, y) * 1.5) * (.6 + .6 * noise(a * 1.6, 1)); r *= .85 + ridge;
      const nx = Math.cos(a), nz = Math.sin(a), lit = clamp(.05 + 1.05 * Math.pow(Math.max(0, nx * L[0] + nz * L[2] + .12), 1.3) + .1 * Math.max(0, nz)) * (.35 + ridge * 2.3);
      f.put(mix(s[0], s[3], t) + nx * r, y, mix(s[2], s[5], t) + nz * r, K.GROW + s[8] * .1, 1 * lit + .1, .62 * lit + .1, .34 * lit + .12, .3 + .6 * lit); } });
  const key = p => Math.round(p[0] / 1.1) + ',' + Math.round(p[1] / 1.1) + ',' + Math.round(p[2] / 1.1), cell = {}; for (const p of tree.tips) (cell[key(p)] ||= []).push(p); // stara sosna: igły rosną w płaskich chmurach, a między nimi widać konary
  const cells = Object.values(cell).map(c => [0, 1, 2].map(j => c.reduce((s, p) => s + p[j], 0) / c.length).concat(.6 + .5 * R())).filter(() => R() > .3);
  for (let k = 0; k < 210000 * Q; k++) { const c = cells[Math.floor(R() * cells.length)], a = R() * TAU, r = Math.sqrt(R()), h = (1 - r * r) * .34 * R() + G() * .06, x = c[0] + Math.cos(a) * r * c[3] + G() * .07, y = c[1] + h - .05, z = c[2] + Math.sin(a) * r * c[3] + G() * .07;
    const sun = clamp(.3 + x * .055 + (y - 9) * .03 + h * 1.5 + Math.cos(a) * r * .22), n = noise(x * 1.15 + 30, y * 1.15 + z * .7), q = clamp(sun * (.25 + 1.2 * n * n) + (R() - .5) * .16);
    f.put(x, y, z, K.GROW + .35 + .4 * R(), mix(.16, 1, q * q), mix(.34, .8, q), mix(.24, .3, q), .24 + .6 * q); }
  return dawnRest(f, 90000 * Q, L);
}

/* ---------- 8. powalony pień, z którego rośnie las ---------- */
function makeFallen() {
  _s = 4242; const f = new Shape(), L = [.8, .28, -.25], X0 = -6.6, X1 = 7.4, ROT = .5, co = Math.cos(ROT), si = Math.sin(ROT), Q3 = (x, y, z) => [x * co + z * si - .4, y, -x * si + z * co - .8]; // pień leży skosem, karpą do widza
  const cz = x => Math.sin(x * .3) * .35, rad = x => mix(1.05, .36, (x - X0) / (X1 - X0)), wet = x => groundH(...(([q, , w]) => [q, w])(Q3(x, 0, cz(x))));
  const put = (x, y, z, w, r, g, b, k) => { const p = Q3(x, y, z); f.put(p[0], p[1], p[2], w, r, g, b, k); }, green = [.95, .86, .4];
  while (f.n < SEED) put(-1 + G() * .9, 1.05 + G() * .3, cz(-1) + .5 + G() * .3, K.SEED, 1, .55, .2, .17);
  for (let i = 0; i < 24; i++) { const a = Math.PI * (.96 + 1.08 * R()), r = 20 + 16 * R(); spruce(f, Math.round(1500 * Q), Math.cos(a) * r * 1.5, Math.sin(a) * r, 9 + 7 * R(), L, [.7, .5, .42], .5); }
  const far = []; for (let i = 0; i < 30; i++) { const a = Math.PI * (1 + R()), r = 6.5 + 11 * R(), x = Math.cos(a) * r * 1.35, z = Math.sin(a) * r * .9 - 1.6; if (x > 6 && x < 11 && z > -5 || z > -3.4) continue; far.push([x, z, 4 + 8 * R()]); } far.sort((p, q) => p[1] - q[1]);
  const fs = far.reduce((s, t) => s + t[2], 0); for (const t of far) spruce(f, Math.round(112000 * Q * t[2] / fs), t[0], t[1], t[2], L, green, .62, 0, K.GROW);
  const shade = (x, ny, nz, ridge) => (.1 + .62 * Math.pow(Math.max(0, ny * .75 - nz * .25 + .1), 1.5) * (.5 + .06 * (x - X0)) + .62 * Math.max(0, nz) * (.75 + .5 * ny)) * (.35 + ridge * 2.2);
  const back = [], front = []; for (let i = 0; i < 15; i++) { const x = mix(X0 + .9, X1 - .4, (i + .25 + R() * .5) / 15), side = G() * .3; (side < 0 ? back : front).push([x, cz(x) + side * rad(x), .9 + 4.4 * R() * R() + (i % 5 === 2 ? 2.2 : 0)]); }
  const young = l => { for (const [x, z, h] of l) { const p = Q3(x, 0, z); spruce(f, Math.round((1500 + 2300 * h) * Q), p[0], p[2], h, L, green, .62, 0, K.GROW, wet(x) + rad(x) * 1.72, .07); } };
  young(back);
  for (let k = 0; k < 120000 * Q; k++) { const t = Math.pow(R(), 1.1), x = mix(X0, X1, t), a = R() * TAU, brk = X1 - .9 * noise(a * 2.2, 4) * 1.6; if (x > brk) continue;
    const ridge = noise(x * .9, a * 4.5) * .3 + noise(x * 2.6, a * 11) * .13, r = rad(x) * (.84 + ridge), ny = Math.sin(a), nz = Math.cos(a), pat = noise(x * 1.3 + 9, a * 1.7) * .6 + noise(x * 4, a * 5) * .4, moss = sst(.62, 1.05, ny * .75 + pat * .7) * .9, lit = shade(x, ny, nz, ridge);
    put(x, wet(x) + rad(x) * .78 + ny * r, cz(x) + nz * r, 0, mix(1, .58, moss) * lit + .06, mix(.6, .64, moss) * lit + .055, mix(.36, .22, moss) * lit + .055, .32 + .6 * lit); }
  for (const [x, a, len] of [[-2.2, .9, 1.5], [.8, 2.1, 1.1], [3.1, 1.2, 1.9], [4.7, 2.4, 1.2]]) for (let k = 0; k < 1700 * Q; k++) { const t = R(), b = R() * TAU, r = .13 * (1 - .6 * t), l = .1 + .5 * Math.max(0, Math.cos(b)); // ułamane konary
    put(x + t * len * .55 + Math.cos(b) * r, wet(x) + rad(x) * .8 + Math.sin(a) * (rad(x) * .8 + t * len) + Math.sin(b) * r * .5, cz(x) + Math.cos(a) * (rad(x) * .8 + t * len) + Math.sin(b) * r, 0, l + .05, l * .64 + .05, l * .4 + .05, .2 + .5 * l); }
  const roots = Array.from({ length: 64 }, () => ({ a: R() * TAU, len: .5 + 1.9 * R() * R(), th: .07 + .13 * R(), bend: G() * .55, out: -.15 - .75 * R(), ph: R() * 9 })); // karpa: korzenie rozchodzą się promieniście
  const y0 = wet(X0) + rad(X0) * .78; for (let k = 0; k < 40000 * Q; k++) { const q = roots[Math.floor(R() * 64)], t = Math.pow(R(), .8), ang = q.a + q.bend * t * t + Math.sin(t * 7 + q.ph) * .06, d = .35 + q.len * t, b = R() * TAU, r = q.th * Math.pow(1 - t, .8) + .012;
    const ux = Math.sin(ang), uz = Math.cos(ang), y = y0 + ux * d + Math.sin(b) * r * uz, z = cz(X0) + uz * d - Math.sin(b) * r * ux; if (y < wet(X0) - .1) continue; const l = (.1 + .5 * Math.max(0, Math.sin(b)) * Math.max(.2, ux) + .34 * Math.max(0, Math.cos(b))) * (.6 + .7 * noise(t * 9, q.ph * 3));
    put(X0 + q.out * t * t + .1 - Math.cos(b) * r, y, z, 0, l * 1.05 + .03, l * .66 + .03, l * .4 + .035, .24 + .7 * l); }
  young(front); person(f, PERSON * .64 | 0, 3.7, 4.6, L, 0, [1, .74, .46]); person(f, PERSON * .36 | 0, 4.2, 4.8, L, 0, [1, .74, .46], .62); meadow(f, 84000 * Q, 36, [.3, .5, .3]);
  for (let k = 0; k < 3000 * Q; k++) f.put(G() * 10, .2 + R() * 9, G() * 7 + 2, K.DUST, 1, .74, .4, .4); sky(f, N - f.n, .4); return f;
}

/* ---------- soczewkowanie: geodezyjne światła w metryce Schwarzschilda ----------
   Dla punktu w odległości r i pod kątem φ od obserwatora tablica podaje kąt, pod którym
   widać go na niebie. Liczymy u'' = -u + 3u² (u = 1/r, M = 1). */
const LW = 64, LH = 256, LD = 6;
function lensTable(Ro, d, off) {
  const W = LW, H = LH, uu = Float64Array.from({ length: W }, (_, j) => mix(1.0005 / Ro, 1 / 5.9, j / (W - 1))), bc = Math.sqrt(27), bm = Ro / Math.sqrt(1 - 2 / Ro), bs = [];
  for (let i = 1; i <= 220; i++) bs.push(bc * (1 - Math.pow(1 - i / 221, 2.5))); for (let i = 0; i < 1000; i++) bs.push(bc + 1e-5 + (bm - bc) * Math.pow((i + 1) / 1001, 3));
  const inn = Array.from({ length: W }, () => [[0, 0]]), out = Array.from({ length: W }, () => []), h = .014, acc = u => -u + 3 * u * u;
  for (const b of bs) { let u = 1 / Ro, v = Math.sqrt(Math.max(0, 1 / (b * b) - u * u + 2 * u * u * u)), j = 0; const al = Math.asin(Math.min(1, b / bm));
    for (let ph = 0; ph < TAU + .1; ph += h) { const vm = v + acc(u) * h / 2, un = u + vm * h; v = vm + acc(un) * h / 2;
      while (j < W && un > u && uu[j] <= un) { inn[j].push([ph + h * (uu[j] - u) / (un - u), al]); j++; }
      while (j > 0 && un < u && uu[j - 1] >= un) { j--; out[j].push([ph + h * (uu[j] - u) / (un - u), al]); }
      u = un; if (u > .4 || u < 1 / Ro) break; } }
  for (let j = 0; j < W; j++) { const l = inn[j].concat(out[j].reverse()); let i = 0;
    for (let k = 0; k < H; k++) { const ph = k / (H - 1) * TAU; while (i < l.length - 2 && l[i + 1][0] < ph) i++; const a = l[i], b = l[i + 1]; d[off + k * W + j] = mix(a[1], b[1], clamp((ph - a[0]) / Math.max(1e-6, b[0] - a[0]))); } }
}
const lensR = i => BH_NEAR * Math.pow(BH_FAR / BH_NEAR, i / (LD - 1)); // warstwy tablicy: od bliska do daleka
