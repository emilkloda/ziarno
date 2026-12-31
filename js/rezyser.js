'use strict';
/* =====================================================================
   REŻYSER: scenariusz filmu. Każdy rozdział to funkcja, którą czyta się
   z góry na dół: pokaż kadr, powiedz zdanie, poczekaj na widza.
   ===================================================================== */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('ziarno.' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ziarno.' + k, JSON.stringify(v)); } catch (e) { } } };
let L = store.get('jezyk') ?? ((navigator.language || 'pl').toLowerCase().startsWith('pl') ? 0 : 1);

/* ---------- teksty i liczby ---------- */
const nbsp = s => L ? s : s.replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, '$1$2\u00a0');
const fill = (s, v) => nbsp(s.replace(/\{(\w+)\}/g, (_, k) => { const x = v && v[k]; return typeof x === 'function' ? x() : x ?? ''; }));
const TOUCH = matchMedia('(pointer:coarse)').matches, tr = (key, v) => fill((TOUCH && TX[key + '_t'] || TX[key])[L], v); // na telefonie: palec zamiast kursora
const num = (n, d = 0) => n.toLocaleString(L ? 'en-GB' : 'pl-PL', { maximumFractionDigits: d, useGrouping: 'always' });
const form = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const UN = { s: [['sekunda', 'sekundy', 'sekund'], 'second'], m: [['minuta', 'minuty', 'minut'], 'minute'], h: [['godzina', 'godziny', 'godzin'], 'hour'], d: [['dzień', 'dni', 'dni'], 'day'], y: [['rok', 'lata', 'lat'], 'year'] };
const count = (n, u) => num(n) + '\u00a0' + (L ? UN[u][1] + (n === 1 ? '' : 's') : form(n, ...UN[u][0]));
const YEAR = 31557600;
const span = s => s < 60 ? count(Math.floor(s), 's') : s < 3600 ? count(Math.floor(s / 60), 'm') : s < 86400 ? count(Math.floor(s / 3600), 'h') : s < YEAR ? count(Math.floor(s / 86400), 'd') : count(Math.floor(s / YEAR), 'y');

/* ---------- czas filmu: czekanie, płynne zmiany, przerywanie ---------- */
const CANCEL = Symbol('przerwane'); let run = 0, clock = 0, waits = [], tweens = [], skip = false, act = false, mode = '', deepOn = false;
const until = fn => new Promise((res, rej) => waits.push({ fn, res, rej }));
const wait = s => { const e = clock + s; return until(() => clock >= e); };
const beat = s => { skip = false; const e = clock + s; return until(() => clock >= e || skip); };
const ease = (k, to, dur, shape = t => t * t * (3 - 2 * t)) => { tweens = tweens.filter(w => w.k !== k); const w = { k, a: S[k], b: to, t: 0, dur, shape }; tweens.push(w); return { done: () => until(() => w.t >= 1) }; };
const press = () => { act = false; mode = 'press'; cv.focus?.(); return until(() => act).then(() => { mode = ''; hint(); }); };
function abort() { const w = waits; waits = []; tweens = []; for (const x of w) x.rej(CANCEL); }

/* ---------- napisy ---------- */
const line = $('line'), hintEl = $('hint'); let cur = null, curHint = null, lineOut = 0;
const put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
function hush() { line.classList.remove('on'); cur = null; lineOut = performance.now(); }
const quote = t => (L ? '“' : '„') + t + '”', said = c => c.kid ? quote(tr(c.key)) : tr(c.key, c.v);
async function show(key, v, kid = false) {
  if (line.classList.contains('on')) { hush(); } const left = .6 - (performance.now() - lineOut) / 1000; if (left > 0) await wait(left);
  cur = { key, v, kid }; line.classList.toggle('kid', kid); put(line, said(cur)); line.classList.add('on');
}
async function say(key, v, extra = 0) { await show(key, v); await beat(1.9 + tr(key, v).length * .06 + extra); }
function hint(key, v, call = true) { if (!key) { hintEl.classList.remove('on'); curHint = null; return; } curHint = { key, v }; hintEl.classList.toggle('call', call); put(hintEl, tr(key, v)); hintEl.classList.add('on'); }

/* ---------- kadry ---------- */
async function enter(shapeId, v, dur, cut) {
  if (cut) { pool.from = pool.to = shapeId; pool.t = 1; look(v, 0); m.sx = m.x; m.sy = m.y; ease('dim', 1, 1.4); return; }
  if (reduce) dur = Math.min(dur, 2.5);
  if (pool.to !== shapeId) { await until(() => pool.t >= 1); pool.from = pool.to; pool.to = shapeId; pool.t = 0; pool.dur = dur; }
  look(v, dur);
}
const more = id => { $('more').dataset.id = id; $('more').classList.add('on'); };

/* ---------- to, co film pamięta o widzu ---------- */
const born = performance.now(); let flake = null, years = 0, dove = false, touched = false;
const lived = () => (performance.now() - born) / 1000;

/* =====================================================================  Rozdziały  */
/* Historię popycha ciekawość: rozdział kończy się, gdy widz zada następne pytanie (q). */
let first = true;
const CH = [
  { id: 'ogien', snd: 'cisza', shape: FOREST, view: 'czern', pre: {}, async go(cut) {
    years = 0; dove = false; flake = null;
    if (cut) await enter(FOREST, 'czern', 0, true);
    if (first) { first = false; await beat(.8); } else await say('slowo');
    const q = store.get('pytanie'); if (q && q.q) { hint('czeka', { q: q.q }, false); await say('swiatlo', 0, 2); } else { await show('swiatlo'); await beat(1.5); } hint('h_iskra'); await press();
    S.strike = 0; S.strikeK = .8; Snd.strike(.7); await wait(1.5); hint('h_jeszcze'); await press();
    hush(); S.strike = 0; S.strikeK = 1.35; Snd.strike(1.1); await wait(.32);
    Snd.ignite(); Snd.set('ogien'); ease('fire', 1.2, .7); ease('reveal', 1, 7, t => t * t * (2 - t)); await wait(.9); ease('fire', 1, 2.5); await wait(.8); look('ogien', 8); await wait(5.4);
    look('blisko', 8); await say('usiadz', 0, 1); await question('p_grzeje', true); look('zar', 9); await wait(1.6);
    more('ogien'); hint('h_dalej'); await say('cieplo', 0, .3); ease('sun', 1, 2.5); ease('fire', .72, 2.5); await say('lato', 0, 1.2); ease('sun', 0, 2.2); ease('fire', 1.2, 2); await say('oddaje', 0, .5); ease('fire', 1, 2.5); await say('postac', 0, .5);
  } },
  { id: 'platek', q: 'p_snieg', snd: 'platek', shape: FLAKE, view: 'platek', pre: { reveal: 1, fire: 1 }, async go(cut) {
    flake = new Flake(); flData.fill(0); sendFlake(flake); S.flT = 0; S.melt = 0; touched = false;
    await enter(FLAKE, 'platek', 6.5, cut); await wait(cut ? 2.2 : 3.4); await say('platek'); await show('inny'); await beat(1.8);
    hint('h_platek'); $('axis').classList.add('on'); grow = { t: 0, note: 0, seed: Math.random() * 1e3, d: .8 };
    await until(() => flake.rad >= 104); grow = null; $('axis').classList.remove('on'); hint(); hush(); await wait(1.2);
    await say('ramiona'); more('platek'); await say(touched ? 'ten' : 'ten2', 0, 1.2); await show('zniknie'); await wait(.8); ease('melt', .8, 4.4); Snd.drop(); await wait(3.6);
  } },
  { id: 'ziarno', q: 'p_zniknal', snd: 'ziarno', shape: FOREST, view: 'blisko', pre: { reveal: 1, fire: .55 }, async go(cut) {
    S.reveal = 1; S.fire = .55; S.seed = 0; S.ash = 0; S.plant = 0; S.strikeK = 0; if (!cut) ease('melt', 1, 1); await enter(FOREST, 'blisko', 5.5, cut); await wait(cut ? 2.2 : 3.6);
    await say('woda', 0, .3); ease('fire', 0, 7, t => t); ease('ash', 1, 9, t => t * t); await wait(.6); await say('gasnie', 0, 1); more('ziarno'); look('ziarnko', 6.5); ease('seed', 1, 5); await wait(2.4); await show('zostalo'); await beat(4.2); hint('h_posadz'); await press();
    S.ring = 0; ease('plant', 1, 1.4); Snd.plant(); await wait(.7); await say('czas', 0, .5);
  } },
  { id: 'neutrina', q: 'p_noc', snd: 'neutrina', shape: FOREST, view: 'neutrina', pre: { reveal: 1, seed: 1, plant: 1, ash: 1 }, async go(cut) {
    S.seed = 1; S.plant = 1; S.fire = 0; S.ash = 1; await enter(FOREST, 'neutrina', 6.5, cut); await wait(cut ? 2.2 : 2.6); await say('noc'); await show('spod'); await beat(2.6); hint('h_neu');
    let held = 0; mode = 'hold'; each = dt => { const on = m.down || held > 1.6; if (m.down) held += dt; part = held / 1.6; S.neu += ((on ? 1 : 0) - S.neu) * (1 - Math.pow(on ? .12 : .3, dt)); };
    await until(() => held > 1.6); mode = ''; hint(); more('neutrina'); await say('miliardy', 0, .5); await show('szklo'); await wait(1.2); hint('licznik', { n: () => num(65e9 * lived()) }, false); await beat(6);
  }, async out() { hint(); each = null; ease('neu', 0, 2.5); } },
  { id: 'uklad', q: 'p_kropki', snd: 'uklad', shape: SOLAR, view: 'uklad', pre: { reveal: 1, seed: 1, plant: 1, ash: 1 }, async go(cut) {
    S.yr = 0; S.mark = 0; await wait(cut ? 0 : 1.4); await enter(SOLAR, 'uklad', 7, cut); await wait(cut ? 2.2 : 4); await say('planety', 0, .4); ease('mark', 1, 1.6); await say('dzis', 0, .8); more('uklad'); look('okrazenia', 6); await wait(1); await show('siedem'); await wait(2.4);
    let v = 0, lap = 0; hint('h_okr'); mode = 'hold'; each = dt => { const n = Math.floor(S.yr), on = m.down; v += ((on ? 1 : 0) - v) * (1 - Math.pow(.06, dt)); S.yr = Math.min(7, S.yr + dt * v * .85); part = S.yr / 7; if (n > lap) { lap = n; Snd.lap(n); }
      const k = on || S.yr > .05 && v > .3 ? 'ile' : 'h_okr'; if (!curHint || curHint.key !== k) { hintEl.classList.toggle('big', k === 'ile'); hint(k, k === 'ile' ? { n: () => Math.min(7, Math.floor(S.yr) + (S.yr < 7 ? 1 : 0)) } : 0, k !== 'ile'); } };
    await until(() => S.yr >= 7); each = null; mode = ''; Snd.lap(8); await wait(1.3); hint(); await wait(.6); hintEl.classList.remove('big'); ease('mark', 0, 1.5); look('neptun', 6); await wait(2); await say('neptun', 0, 1);
  }, async out() { each = null; } },
  { id: 'galaktyka', q: 'p_gwiazdy', snd: 'galaktyka', shape: GALAXY, view: 'galaktyka', pre: {}, async go(cut) {
    S.sq = S.road = 0; await enter(GALAXY, 'galaktyka', 7, cut); await wait(cut ? 2.2 : 1.8); await say('zostawmy', 0, 1.2); if (!cut) await wait(1);
    await say('slonca', 0, .5); more('galaktyka'); await say('sto', 0, .5); look('ziarenko', 6.5); await wait(2.5); await say('cieple', 0, 2);
  } },
  { id: 'lot', q: 'p_dolecimy', snd: 'lot', shape: FLIGHT, view: 'lot', pre: {}, async go(cut) {
    S.eta = S.eng = S.sq = S.road = 0; await enter(FLIGHT, 'lot', 6.5, cut); await wait(cut ? 2.2 : 1.6); await say('rakieta', 0, .4);
    const q = trip = { tau: 0, eta: 0, x: 0, t: 0, on: false, done: false, said: 0 }; clk('wrakiecie', 'naziemi'); $('clocks').classList.add('on'); hint('h_rakieta'); mode = 'hold'; each = tripStep;
    await until(() => q.done); mode = ''; hint(); more('lot'); await say('dolecieli', 0, .5); hush(); await enter(GALAXY, 'scisk', 5.5); S.road = 1; await wait(4); each = null; Snd.fly(0, 0);
    await say('droga', 0, .6); ease('sq', 1, 5.5); await say('skraca', 0, 1.2); ease('sq', 0, 3.4); await say('naniby', { a: () => count(Math.round(q.tau), 'y'), b: () => count(1e5, 'y') }, .8);
  }, async out() { $('clocks').classList.remove('on'); each = null; trip = null; ease('road', 0, 1); } },
  { id: 'siec', q: 'p_dalej', snd: 'siec', shape: WEB, view: 'siec', pre: {}, async go(cut) {
    S.ex = S.dark = 0; await enter(WEB, 'siec', 7, cut); await wait(cut ? 2.2 : 4.2); await say('galaktyka', 0, 1.6); more('siec'); await say('liczyc', 0, .5); await wait(.8); await say('male', 0, .8); await say('ale', 0, 1.2);
  } },
  { id: 'ciemno', q: 'p_ciemno', snd: 'ciemno', shape: WEB, view: 'ciemno', pre: {}, async go(cut) {
    S.ex = S.dark = 0; await enter(WEB, 'ciemno', 7, cut); await wait(cut ? 2.2 : 1); await say('poczatek', 0, .8); hint('h_rosnie'); await press(); Snd.plant();
    ease('ex', 1.15, 17, t => t * (.35 + .65 * t)); await wait(.8); await say('rosnie', 0, .8); await say('gasna', 0, .5); await say('energiac', 0, .8); more('ciemno'); ease('dark', 1, 5); await wait(.6); await say('materia', 0, 1.4); await say('piec', 0, 1); await say('reszta', 0, .8);
  } },
  { id: 'grawitacja', q: 'p_trzyma', snd: 'grawitacja', shape: SPACE, view: 'siatka', pre: {}, async go(cut) {
    S.mass = 0; S.sat = .22; S.wave = 0; await enter(SPACE, 'siatka', 6.5, cut); await wait(cut ? 2.2 : 3.6); await say('grawitacja', 0, .3); await show('siatka'); await beat(6); hint('h_masa');
    mode = 'hold'; each = dt => { if (m.down) S.mass = Math.min(1, S.mass + dt / 4.2); part = S.mass; Snd.mass(S.mass); }; await until(() => S.mass >= 1); each = null; mode = ''; hint(); Snd.plant();
    await say('wygina', 0, .5); more('grawitacja'); await say('dookola', 0, .8); ease('wave', 1, 2.5); await say('zegarki', 0, 2.5);
  } },
  { id: 'dziura', q: 'p_ciezkie', snd: 'dziura', shape: HOLE, view: 'dziura', pre: {}, async go(cut) {
    S.dive = S.back = 0; if (!cut) { S.mass = 1; await ease('mass', 2, 3.4, t => t * t).done(); } await enter(HOLE, 'dziura', 5.5, cut); await wait(cut ? 2.2 : 3.8); await say('dziura', 0, .4); ease('back', 1, 1.6); await say('tyl', 0, .8); ease('back', 0, 2); await show('przyda'); more('dziura'); await beat(3.5);
    dive = { T: 0, you: 0, they: 0, ev: -1, evAt: -9, rate: 1 }; mode = 'hold'; clk('uciebie', 'wlesie'); $('clocks').classList.add('on'); hint('h_nurkuj');
    await until(() => dive.T <= 0 && dive.they > YEAR && dive.done); mode = ''; hint(); years = Math.floor(dive.they / YEAR); dove = true; dive = null; Snd.dive(0, 0);
    await say('zegar', 0, .8);
  }, async out() { $('clocks').classList.remove('on'); dive = null; Snd.dive(0, 0); S.dive = S.back = 0; } },
  { id: 'atom', q: 'p_male', snd: 'atom', shape: ATOM, view: 'atom', pre: {}, async go(cut) {
    S.zoom = 0; await enter(ATOM, 'atom', 6.5, cut); await wait(cut ? 2.2 : 3.6); await say('dziel', 0, .6); await say('mgla', 0, .4); await say('budulec', 0, .4); hint('h_glebiej'); await press(); hush(); Snd.plant();
    await ease('zoom', 1, 5.5).done(); await say('jadro', 0, .8); hint('h_glebiej2'); await press(); hush(); Snd.plant(); more('atom');
    await ease('zoom', 2, 5).done(); await say('kwarki', 0, .8); hint('h_glebiej3'); await press(); hush(); ease('zoom', 2.35, 1.3); Snd.strike(.25); await wait(1.1); ease('zoom', 2, 2.6); await say('dno', 0, .8); await say('czastki', 0, .8);
  } },
  { id: 'fala', q: 'p_malutkie', snd: 'fala', shape: WAVE, view: 'fala', pre: {}, async go(cut) {
    S.obs = 0; S.wave = 0; S.hits = 0; S.kind = 0; S.vol = 0; flight[0] = 2; await enter(WAVE, 'fala', 6.5, cut); await wait(cut ? 2.2 : 3.6); await show('dziwne'); await beat(3.2);
    await volley(0, 420, 'h_sniezki'); await say('kupki', 0, .4);
    ease('hits', 0, 1.1); hush(); await wait(1); await enter(TRUNKS, 'pnie', 5.5); await wait(2.4); S.hits = 0; await show('jedna'); await beat(2.6); await volley(1, 5000, 'h_czastki'); await say('paski', 0, .8); more('fala');
    ease('wave', 1, 3); await say('fale', 0, 1.2); await say('naraz', 0, .6); hush(); hint('h_fala');
    let since = 0; light = true; m.on = false; // latarka zapala się dopiero, gdy widz sam poruszy kursorem
    each = dt => { const k = S.obs > .5 ? 2 : 1; if (k !== S.kind) { S.kind = k; S.hits = 0; flight[0] = 2; } S.hits = Math.min(5000, S.hits + dt * (300 + S.hits * 1.2)); if (S.obs > .8) since += dt; part = since / 2.6;
      if (flight[0] >= 1) { const n = ((S.hits + 250) * Math.exp(1.2 * .95) - 250) * .93; aim(k, n < 5000 ? n : 1 + Math.random() * 4999); } flight[0] = Math.min(1, flight[0] + dt / .95); };
    mode = 'find'; await until(() => since > 2.6); mode = ''; hint(); await say('slad', 0, 1.2); await say('ktoredy', 0, .6); await say('zawsze', 0, .6); await say('spor'); await say('wolno', 0, .5);
  }, async out() { light = false; each = null; flight[0] = 2; } },
  { id: 'slonecznik', q: 'p_kwiat', snd: 'slonecznik', shape: FLOWER, view: 'slonecznik', pre: {}, async go(cut) {
    const goal = m.x > 0 ? -.34 : .34; let slack = .035, t = 0; S.lock = 0; S.arm = -1; S.ang = 137.50776 + angleOff(m.x - goal, slack); await enter(FLOWER, 'slonecznik', 6.5, cut); await wait(cut ? 2.2 : 3.8);
    await say('porzadek'); await show('pestka'); await beat(3.4); mode = 'find'; const d = () => tr(m.x < goal ? 'prawo' : 'lewo');
    let ok = 0; each = dt => { t += dt; slack = Math.min(.14, .035 + Math.max(0, t - 8) * .006); const off = angleOff(m.x - goal, slack), k = 1 - Math.pow(.02, dt), far = Math.abs(m.x - goal); S.ang += (137.50776 + off - S.ang) * k; ok = Math.abs(S.ang - 137.50776) < .06 ? ok + dt : 0; Snd.error(Math.abs(S.ang - 137.50776)); // im dłużej szukasz, tym łatwiej trafić
      part = clamp(1 - far / 1.2); part *= part; const h = off === 0 ? 'k_goraco' : far > .42 ? 'k_zimno' : 'k_cieplo'; if (!curHint || curHint.key !== h) hint(h, { d }); };
    await until(() => ok > .55); each = null; mode = ''; Snd.error(0); S.ang = 137.50776; hint(); Snd.find(); ease('lock', 1, 4.2); await say('jest', 0, 1.2);
    more('slonecznik'); await show('policz'); await wait(1); for (const n of [55, 89]) { S.armN = n; S.arm = 0; hint('ile', { n: () => clamp(Math.floor(S.arm * 2) + 1, 1, n) }, false); hintEl.classList.add('big'); ease('arm', n / 2 + 4, n === 55 ? 5.2 : 6.6, t => t); await until(() => S.arm >= n / 2 + 4); await wait(.3); }
    S.arm = -1; hint(); await wait(.4); hintEl.classList.remove('big'); await say('spirale', 0, .5); await say('luz', 0, .4);
  } },
  { id: 'powrot', q: 'p_ziarno', snd: 'powrot', shape: TREE, view: 'powrot', pre: {}, async go(cut) {
    const y = years || 100, fallen = y >= 400, T = fallen ? FALLEN : TREE, goal = fallen ? clamp((y - 385) / 110, .3, 1) : Math.max(.13, 1 - Math.exp(-y / 48)); S.fallen = fallen; S.age = fallen ? .02 : .03; S.plant = 0; S.arm = -1; S.ang = 137.50776; S.lock = 1;
    await enter(T, fallen ? 'las' : 'powrot', 6.5, cut); await wait(cut ? 1.2 : 4.6);
    ease('age', goal, fallen ? 9 : 5 + 5 * goal, t => 1 - Math.pow(1 - t, 2.2)); await wait(1.4); await say('minelo', { m: () => span(lived()), y: () => count(y, 'y') }, 1);
    if (goal > .5 || fallen) Snd.theme(0, .2, .7); more('powrot'); await say(fallen ? 'upadlo' : y < 30 ? 'mlode' : 'stare', 0, 1); await say('skladniki', 0, .8); await say('punkty', { N: () => num(N), d: () => tr(fallen ? 'd_las' : 'd_drzewo') }, .5);
    look('pytanie', 9); await say('pyta', 0, 1.2); await say('przestaja', 0, .8); Snd.set('koniec'); await say('niemusisz', 0, 1.6); await show('pytanie'); await wait(1); panel('ask', true); if (!LITE) $('q').focus({ preventScroll: true });
    await until(() => planted); panel('ask', false); S.ring = 9; ease('plant', 1, 4.6); await wait(4.1); S.ring = 0; Snd.plant(); await wait(.5); Snd.theme(1, .13, .5); await show('posadzone'); tally(16, 'koniec', 'Koniec filmu'); await wait(4);
    shared = 0; $('who').value = ''; await show('wyslac'); hint('dokogo', 0, false); await wait(.6); panel('share', true); await until(() => shared); panel('share', false); hint(); // 1: zostaje u widza, 2: wysłane
    await show(shared === 2 ? 'polecialo' : 'posadzone'); hint(shared === 2 ? 'zostajetez' : 'zostaje', 0, false); await wait(1.5); panel('end', true); $('card').hidden = !flake; await until(() => false);
  } }
];
let grow = null, dive = null, trip = null, light = false, each = null, planted = false, part = 0, thrown = null, STEP = 1 / 60;
const angleOff = (x, slack) => Math.sign(x) * (Math.abs(x) < slack ? 0 : Math.pow(Math.abs(x) - slack, 1.45) * 13); // im bliżej celu, tym dokładniej

/* Pytanie: przycisk, na który czeka cały film. Kliknięte zostaje na ekranie, aż padnie odpowiedź. */
const next = $('next'); let curAsk = null, askAt = 0;
function askText() { next.replaceChildren(quote(tr(curAsk.key))); if (curAsk.help) { const s = document.createElement('small'); s.textContent = tr('h_pytaj'); next.append(s); } }
async function question(key, help) { hint(); await wait(.35); curAsk = { key, help }; askText(); next.classList.add('on'); Snd.ask(); askAt = clock; act = false; mode = 'ask'; idleAsk(curAsk).catch(() => {}); await until(() => act); mode = ''; curAsk = null; next.classList.remove('on'); Snd.yes(); await show(key, 0, true); }

async function idleAsk(a) { await wait(8); if (curAsk === a && !a.help) { a.help = true; askText(); } } // kto się zawahał, dostaje podpowiedź

/* Rzucanie: kilka razy sam widz, potem leci już samo, coraz szybciej. To, co leci, zawsze ląduje w chwili i w miejscu,
   w którym zapala się jego własny ślad: numer śladu wynika z tego, ile ich będzie w chwili lądowania. */
function aim(k, n) { const i = clamp(Math.floor(n - .5), 0, HITS - 1), x = hit.x[k][i]; flight[0] = 0; flight[1] = x; flight[2] = hit.y[i]; flight[3] = k === 2 ? hit.side[i] : Math.sign(x) || 1; }
function tossAt(n, aimed) { // śnieżka widza: strona i miejsce tam, gdzie padło kliknięcie (scena jest odbita, stąd minus w tap)
  const i = n % MAN, x = aimed || (i % 2 ? -SLIT : SLIT), e = x < 0 ? -1 : 1;
  man[i * 2] = e * (AIMX + clamp((x * e - SLIT) * .9 + (Math.random() - .5) * .3, -.85, .85)); man[i * 2 + 1] = hit.y[i]; flight[0] = 0; flight[1] = man[i * 2]; flight[2] = man[i * 2 + 1]; flight[3] = e;
}
async function volley(kind, goal, key) {
  S.kind = kind; S.hits = 0; S.vol = 0; flight[0] = 2; const v = thrown = { want: 0, n: 0, idle: 0, auto: 0, snd: 0, dur: kind ? 1.7 : 1.05 }; hint(key); mode = 'throw';
  const count = t => kind ? MAN + (goal - MAN) * Math.pow(t / 5.5, 3) : MAN + (goal - MAN) * Math.pow(Math.max(0, t - VOL0) / VOL1, 2);
  each = dt => { part = v.n / MAN; v.idle += dt; if (flight[0] < 1) { flight[0] = Math.min(1, flight[0] + dt / v.dur); if (flight[0] >= 1 && !v.auto) { S.hits++; Snd.hit(kind); } }
    if (v.auto) { v.auto += dt; const was = Math.floor(S.hits); S.hits = Math.min(goal, count(v.auto)); v.snd -= dt;
      if (!kind) { S.vol = v.auto; if (Math.floor(S.hits) > was && v.snd <= 0) { v.snd = .11; Snd.hit(0); } } // śnieżki: każda leci osobno
      else { S.wave = Math.max(S.wave, .42 * clamp((v.auto - .4) / 2.4)); v.dur = .5; if (flight[0] >= 1 && S.hits < goal) { aim(kind, Math.min(goal, count(v.auto + .5))); Snd.hit(kind); } } return; }
    if (v.idle > 5) v.want = 2; if (flight[0] >= 1) { if (v.n >= MAN) { v.auto = .01; mode = ''; hint(); hush(); } else if (v.want > 0) { kind ? aim(kind, S.hits + .5) : tossAt(v.n, v.want === 1 ? v.x : 0); if (kind) v.dur = [2.9, 2.3, 1.8, 1.4, 1.4][v.n]; v.want = 0; v.idle = 0; v.n++; Snd.toss(kind); } } };
  await until(() => S.hits >= goal && (flight[0] >= 1 || !kind)); each = null; flight[0] = 2; await wait(.5);
}
const panel = (id, on) => { const e = $(id); if (on) { e.classList.add('in'); void e.offsetWidth; e.classList.add('on'); } else { e.classList.remove('on'); setTimeout(() => { if (!e.classList.contains('on')) e.classList.remove('in'); }, 1200); } document.body.classList.toggle('typing', on && id !== 'end'); };

let ch = 0;
/* Licznik (GoatCounter, bez ciasteczek): każdy rozdział raz na wejście. „film-” to oglądanie od początku, „skok-” po wybraniu rozdziału z menu lub linku.
   Pytanie widza nigdy nie trafia do licznika. Gdy licznik jest zablokowany, film działa zwyczajnie. */
let origin0 = 0; const counted = new Set();
function tally(n, id, title) {
  const path = (origin0 ? 'skok-' : 'film-') + String(n).padStart(2, '0') + '-' + id, name = (origin0 ? 'Skok: ' : 'Film: ') + title; if (counted.has(path)) return; counted.add(path);
  const go = left => { try { const g = window.goatcounter; if (g && g.count) g.count({ path, title: name, event: true }); else if (left) setTimeout(go, 1000, left - 1); } catch (e) { } }; go(60);
}
let clocksFor = ['uciebie', 'wlesie']; const clk = (a, b) => { clocksFor = [a, b]; put($('la'), tr(a)); put($('lb'), tr(b)); put($('ca'), span(0)); put($('cb'), span(0)); };
function clean() { hush(); hint(); next.classList.remove('on'); curAsk = null; part = 0; thrown = null; hintEl.classList.remove('big'); panel('ask', false); panel('share', false); panel('end', false); for (const id of ['axis', 'clocks', 'more']) $(id).classList.remove('on'); grow = dive = trip = each = null; light = planted = false; mode = ''; act = skip = false; Snd.fire(0); }
async function play(i, boot) {
  ++run; abort(); origin0 = i; if (!boot) { clean(); ch = i; mark(); peek(4); $('more').classList.remove('on'); }
  try {
    if (!boot) { ease('dim', 0, .5, t => t); await wait(.55); const d = S.dim; Object.assign(S, S0, CH[i].pre); S.dim = d; }
    for (let k = i; k < CH.length; k++) { if (k > i) { await question(CH[k].q); if (CH[k - 1].out) await CH[k - 1].out(); } else if (k > 0) await show(CH[k].q, 0, true);
      ch = k; $('more').classList.remove('on'); mark(); peek(4); tally(k + 1, CH[k].id, ROZDZIALY[k][0]); Snd.set(CH[k].snd); await CH[k].go(k === i); }
  } catch (e) { if (e !== CANCEL) { console.error(e); throw e; } }
}

/* ---------- każda klatka ---------- */
function frame(dt) {
  const w = deepOn ? .25 : 1, fd = deepOn ? 0 : dt; clock += fd; STEP = fd; S.t += dt * w; S.snowT += dt * w * S.snowV; S.trav += dt * w * 1.4; S.holeT += dt * w * (1 + 2.5 * S.dive); S.strike += fd; S.ring += fd * .42;
  const ez = 1 - Math.pow(.02, dt), px = reduce ? .25 : 1; m.sx += (m.x * px - m.sx) * ez; m.sy += (m.y * px - m.sy) * ez;
  if (pool.t < 1) pool.t = Math.min(1, pool.t + fd / pool.dur); if (pool.t >= 1) pool.from = pool.to; if (cam.t < 1) cam.t = Math.min(1, cam.t + fd / cam.dur);
  if (fd) {
    for (const t of tweens) { t.t = Math.min(1, t.t + fd / t.dur); S[t.k] = t.a + (t.b - t.a) * t.shape(t.t); } tweens = tweens.filter(t => t.t < 1);
    if (each) each(fd); if (grow) growStep(fd); else if (flake && S.flT > 0 && S.flT < flake.t + 900) S.flT += fd * 150; if (dive) diveStep(fd); lampStep(fd); if (pool.to === SPACE || pool.from === SPACE) spaceStep(fd);
    const due = waits.filter(x => x.fn()); if (due.length) { waits = waits.filter(x => !due.includes(x)); for (const x of due) x.res(); }
  }
  if (curHint && curHint.v) put(hintEl, tr(curHint.key, curHint.v)); if (cur && cur.v) put(line, said(cur));
  Snd.fire(pool.to === FOREST ? S.fire : pool.to === FLAKE && pool.t < 1 ? 1 - pool.t : 0); Snd.tick(); dimNow += ((deepOn ? .3 : 1) - dimNow) * (1 - Math.pow(.03, dt)); const d = S.dim; S.dim = d * dimNow; draw(); S.dim = d; cue(dt);
}
let dimNow = 1;

/* ---------- pierścień przy kursorze: „tu coś zrobisz” i ile już zrobione ---------- */
const ringEl = $('cue'), arc = $('arc'); let cueA = 0, cueP = 0;
function cue(dt) { const on = !deepOn && ['press', 'hold', 'throw', 'find'].includes(mode); cueA += ((on ? 1 : 0) - cueA) * (1 - Math.pow(.02, dt)); if (cueA < .01) { if (ringEl.style.opacity !== '0') ringEl.style.opacity = '0'; cueP = 0; return; }
  cueP += (clamp(mode === 'press' ? 0 : part) - cueP) * (1 - Math.pow(.001, dt)); const beatK = m.down && mode === 'hold' ? .86 : 1 + .08 * Math.sin(clock * 3.4), x = m.on ? (m.x + 1) / 2 * innerWidth : innerWidth * .56, y = m.on ? (m.y + 1) / 2 * innerHeight : innerHeight * .45;
  ringEl.style.opacity = cueA.toFixed(3); ringEl.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${beatK.toFixed(3)})`; arc.style.strokeDashoffset = (100 - 100 * cueP).toFixed(1); }

function growStep(dt) { // płatek: kursor prowadzi go przez suche i wilgotne warstwy chmury
  grow.t += dt; const wob = (noise(grow.t * .8, grow.seed) - .5) * .5, auto = .5 + .75 * Math.sin(grow.t * .9 + grow.seed) * .7, want = clamp((touched ? .5 + m.x * .62 : auto) + wob * .55); grow.d += (want - grow.d) * (1 - Math.pow(.05, dt));
  const goal = 104 * Math.pow(clamp(grow.t / 14), .92); for (let i = 0, t0 = performance.now(); i < 9 && flake.rad < goal && performance.now() - t0 < 6; i++) flake.step(grow.d); sendFlake(flake);
  S.flT = Math.max(S.flT, flake.t - 20 + Math.min(20, grow.t * 60)); if (flake.rad > grow.note + 3) { grow.note = flake.rad; Snd.freeze(grow.d); } $('dry').style.opacity = 1 - .75 * grow.d; $('wet').style.opacity = .25 + .75 * grow.d;
}

/* Czarna dziura. T to czas nurkowania; tempo rośnie wykładniczo od zwykłego do 22 lat na sekundę. */
const G0 = 1.0174, G1 = .6 * YEAR;
const paceAt = T => T <= 6 ? G0 * Math.pow(G1 / G0, T / 6) : Math.min(22 * YEAR, G1 * Math.pow(2, (T - 6) / 2.6));
const tall = y => { const h = 36 * Math.pow(1 - Math.exp(-y / 55), 1.25); return h < 1 ? Math.max(1, Math.round(h * 100)) + '\u00a0cm' : num(h, h < 10 ? 1 : 0) + '\u00a0m'; };
function diveStep(dt) {
  const q = dive, down = m.down && !q.stop; if (down) { q.T += dt; q.done = false; } else q.T = Math.max(0, Math.min(q.T, 6 + Math.max(0, q.T - 6) * Math.pow(.02, dt)) - dt * 1.9);
  q.rate = paceAt(q.T); q.you += dt; q.they += dt * q.rate; const y = q.they / YEAR; S.dive = clamp(q.T <= 6 ? q.T / 6 * .82 : .82 + .18 * (1 - Math.exp(-(q.T - 6) / 7)));
  if (y > 470) q.stop = true; Snd.dive(S.dive, q.rate / YEAR);
  let e = -1; while (e + 1 < KRONIKA.length && KRONIKA[e + 1][0] <= y) e++; if (e > q.ev && clock - q.evAt > 1.7) { q.ev = e; q.evAt = clock; q.due = clock + .4; line.classList.remove('on'); }
  if (q.due && clock >= q.due) { q.due = 0; TX._k = KRONIKA[q.ev].slice(1); cur = { key: '_k' }; put(line, tr('_k')); line.classList.add('on'); }
  if (q.T <= 0 && y >= 1) q.done = true; part = Math.min(1, y);
  const key = q.stop ? 'dosc' : down ? (y >= 400 ? 'pusc_las' : y >= 1 ? 'pusc' : q.T > 1.2 ? 'spi' : 'h_nurkuj') : y >= 1 ? 'wraca' : 'h_nurkuj'; if (!curHint || curHint.key !== key) hint(key, { w: () => tall(dive ? dive.they / YEAR : 1) }, key !== 'wraca' && key !== 'dosc');
  put($('ca'), span(q.you)); put($('cb'), span(q.they));
}

/* Rakieta. Silnik daje ciężar taki jak na Ziemi (1,03 roku świetlnego na rok do kwadratu). Sekunda filmu to rok w rakiecie.
   eta to pospieszność: rośnie równo z czasem załogi, a prędkość, zegar Ziemi i droga wynikają z niej wprost ze wzorów Einsteina. */
const GEE = 1.0323, WIDE = 1e5, near1 = eta => { const q = 200 / (Math.exp(2 * eta) + 1); return q > 1 ? Math.floor(100 - q) + '%' : '99' + (q <= .1 ? (L ? '.' : ',') + '9'.repeat(Math.floor(-Math.log10(q))) : '') + '%'; };
const lightYears = n => { n = Math.max(1, Math.round(n)); return num(n) + '\u00a0' + (L ? 'light year' + (n === 1 ? '' : 's') : form(n, 'rok świetlny', 'lata świetlne', 'lat świetlnych')); };
function tripStep(dt) {
  const q = trip, on = m.down && !q.done; S.eng += ((on ? 1 : 0) - S.eng) * (1 - Math.pow(.02, dt)); if (on) q.on = true;
  if (q.on && !q.done) { if (on) q.eta += GEE * dt; q.tau += dt; let dx = Math.sinh(q.eta) * dt, dT = Math.cosh(q.eta) * dt; if (q.x + dx >= WIDE) { const k = (WIDE - q.x) / dx; dx *= k; dT *= k; q.done = true; } q.x += dx; q.t += dT; }
  const v = Math.tanh(q.eta * .45), want = q.done ? .5 : 1.9 * (1 - Math.exp(-q.eta / 3.2)); S.eta += (want - S.eta) * (1 - Math.pow(q.done ? .25 : .02, dt)); S.trav += dt * v * (q.done ? 30 : 85); part = Math.min(1, q.eta / 12.2); Snd.fly(q.done ? .25 : v * (.4 + .6 * part), on ? 1 : 0);
  if (q.done) { put($('ca'), count(Math.round(q.tau), 'y')); put($('cb'), count(WIDE, 'y')); return; }
  const key = on ? 'lecimy' : 'h_rakieta'; if (!curHint || curHint.key !== key) hint(key, on ? { v: () => near1(q.eta), d: () => lightYears((WIDE - q.x) / Math.cosh(q.eta)) } : 0, !on);
  const say2 = q.eta > 6.4 ? 2 : q.eta > 1.5 ? 1 : 0; if (say2 > q.said) { q.said = say2; show(say2 > 1 ? 'krocej' : 'wolniej').catch(() => {}); }
  put($('ca'), span(q.tau * YEAR)); put($('cb'), span(q.t * YEAR));
}

function spaceStep(dt) { // satelita leci, a zegary na siatce tykają: bliżej masy wolniej
  const M = Math.min(1, S.mass), out = M < .6 && (S.sat < .24 || S.sat > .88); S.sat = (S.sat + dt / 11 * (out ? 2.6 : 1)) % 1; S.clkA += dt * 3; S.clkB += dt * 3 * M;
}

function lampStep(dt) { // latarka: czy światło kursora pada na przerwy między pniami
  let want = 0; if (light && ray && m.on) { const s = -ray.o[2] / ray.d[2], lx = ray.o[0] + ray.d[0] * s, ly = ray.o[1] + ray.d[1] * s, k = 1 - Math.pow(.004, dt); lamp[0] += (lx - lamp[0]) * k; lamp[1] += (clamp(ly, .2, 4) - lamp[1]) * k; lamp[2] = .8; if (Math.abs(lx) < 3.5 && ly > -1.4 && ly < 3.6) want = 1; }
  S.obs += (want - S.obs) * (1 - Math.pow(.05, dt)); if (pool.to === TRUNKS) Snd.obs(S.obs);
}

/* =====================================================================  Widz  */
function wake() { if (!Snd.live) { try { Snd.init(); const n = CH[ch].snd; Snd.set(''); Snd.set(n); } catch (e) { console.warn(e); } } }
function tap() { if (mode === 'press' || mode === 'ask' && clock - askAt > .4) act = true; else if (mode === 'throw') { if (thrown) { thrown.want = 1; const r = toward && toward(m.x, m.y); thrown.x = r ? -(r.o[0] - r.d[0] * r.o[2] / r.d[2]) : 0; } } else if (mode === '') skip = true; }
next.onclick = () => { wake(); next.blur(); tap(); };
const place = e => { m.x = e.clientX / innerWidth * 2 - 1; m.y = e.clientY / innerHeight * 2 - 1; m.on = true; }; let at0 = 0, xy0 = [0, 0];
addEventListener('pointermove', e => { if (grow && Math.hypot(e.movementX || 0, e.movementY || 0) > 1) touched = true; place(e); if (e.clientY > innerHeight * .84 || e.clientY < innerHeight * .1) peek(2.5); });
cv.addEventListener('pointerdown', e => { place(e); m.down = true; at0 = performance.now(); xy0 = [e.clientX, e.clientY]; if (grow) touched = true; });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { m.down = false; });
cv.addEventListener('click', e => { wake(); if (performance.now() - at0 < 450 && Math.hypot(e.clientX - xy0[0], e.clientY - xy0[1]) < 14) tap(); });
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { keep(false); return deep(false); } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'f' || e.key === 'F') full(); else if (e.key === 'ArrowRight') { wake(); mode === 'ask' ? tap() : jump(ch + 1); } else if (e.key === 'ArrowLeft') { wake(); jump(ch - 1); } else if ((e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON' && !deepOn) { e.preventDefault(); wake(); m.down = true; if (!e.repeat) tap(); } });
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') m.down = false; });
const jump = i => { if (i >= 0 && i < CH.length) { deep(false); play(i); } };

const nav = $('nav'); let peekT = 0; const peek = s => { nav.classList.add('on'); clearTimeout(peekT); peekT = setTimeout(() => nav.classList.remove('on'), s * 1000); };
ROZDZIALY.forEach((_, i) => { const b = document.createElement('button'); b.onclick = () => { wake(); b.blur(); jump(i); }; nav.append(b); });
const mark = () => [...nav.children].forEach((b, i) => b.setAttribute('aria-current', i === ch));

function deep(on) { if (on === deepOn) return; deepOn = on; const d = $('deep'); if (on) { facts(); d.scrollTop = 0; } d.classList.toggle('on', on); document.body.classList.toggle('deep', on); $('text').style.opacity = on ? 0 : ''; $('text').style.transition = 'opacity .6s'; if (on) $('close').focus({ preventScroll: true }); else { $('close').blur(); m.down = false; } }
function facts() { const box = $('facts'); box.textContent = ''; for (const [a, b, c, d] of GLEBIEJ[$('more').dataset.id] || []) { const x = document.createElement('article'), h = document.createElement('h2'), p = document.createElement('p'); h.textContent = nbsp(L ? b : a); p.textContent = nbsp(L ? d : c); x.append(h, p); box.append(x); } }
$('more').onclick = () => deep(true); $('close').onclick = () => deep(false); $('deep').addEventListener('click', e => { if (e.target === $('deep') || e.target === $('facts')) deep(false); });

$('ask').addEventListener('submit', e => { e.preventDefault(); const q = $('q').value.trim(); if (!q) { $('q').focus(); return; } store.set('pytanie', { q, lata: years, kiedy: new Date().toISOString() }); wake(); $('q').blur(); planted = true; });
/* Pytanie wychodzi z przeglądarki tylko wtedy, gdy widz sam naciśnie „Wyślij”. Trafia do Formularza Google; jego odpowiedzi nie da się odczytać, widać tylko brak połączenia. */
let shared = 0; const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeIhJNZm6QXUvgUZNhm6OsNBj1lQMjKqgzLaPnb0sKN2FW1IQ/formResponse';
$('share').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('fly'); if (b.disabled) return; b.disabled = true; wake(); $('who').blur();
  try { await Promise.race([fetch(FORM, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', body: new URLSearchParams({ 'entry.380280069': $('q').value.trim().slice(0, 140), 'entry.1916858881': $('who').value.trim().slice(0, 40) }) }), new Promise((_, no) => setTimeout(no, 12000))]); shared = 2; }
  catch (x) { hint('niedoszlo', 0, false); }
  b.disabled = false;
});
$('stay').onclick = () => { wake(); $('stay').blur(); shared = 1; };
$('again').onclick = () => { $('q').value = ''; play(0); }; $('snd').onclick = () => { const was = Snd.live; wake(); if (was || !Snd.on) Snd.mute(); words(); }; $('lang').onclick = () => { L = 1 - L; store.set('jezyk', L); words(); };
$('card').onclick = card; $('back').onclick = () => keep(false);

/* Pełny ekran. iPhone go nie wspiera, więc przycisk tam znika. */
const root = document.documentElement, inFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement); $('full').hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
function full() { if ($('full').hidden) return; const r = inFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (r && r.catch) r.catch(() => {}); }
$('full').onclick = () => { full(); $('full').blur(); }; for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { put($('full'), tr(inFull() ? 'okno' : 'pelny')); });

function words() {
  document.documentElement.lang = L ? 'en' : 'pl'; document.title = tr('tytul'); [...nav.children].forEach((b, i) => { b.textContent = ROZDZIALY[i][L]; b.setAttribute('aria-label', ROZDZIALY[i][L]); });
  for (const [id, k] of Object.entries({ more: 'glebiej', close: 'zamknij', lang: 'jezyk', la: clocksFor[0], lb: clocksFor[1], full: inFull() ? 'okno' : 'pelny', back: 'k_wroc', down: 'k_pobierz', send: 'k_wyslij', how: 'k_jak', dry: 'sucho', wet: 'wilgotno', plant: 'zasadz', fly: 'wyslij', stay: 'dlasiebie', card: 'karta', again: 'odnowa' })) $(id).textContent = tr(k);
  $('snd').textContent = tr(Snd.live && Snd.on ? 'cisza' : 'dzwiek'); $('q').placeholder = tr('pole'); $('q').setAttribute('aria-label', tr('pole')); $('who').placeholder = tr('kto'); $('who').setAttribute('aria-label', tr('kto')); if (cur) put(line, said(cur)); if (curAsk) askText(); if (curHint) put(hintEl, tr(curHint.key, curHint.v)); if (deepOn) facts();
}

/* ---------- pamiątka: płatek widza jako obrazek. Najpierw go pokazujemy, dopiero potem widz zapisuje: na telefonach
   samo pobieranie bywa zablokowane, ale przytrzymanie obrazka albo systemowe „udostępnij” działa. ---------- */
let shotUrl = '';
function keep(on) { $('keep').classList.toggle('on', on); document.body.classList.toggle('deep', on); $('text').style.opacity = on ? 0 : ''; if (on) $('back').focus({ preventScroll: true }); }
function card() {
  if (!flake) return; const w = 1200, h = 1500, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), g = x.createRadialGradient(w / 2, 600, 40, w / 2, 700, 1050); g.addColorStop(0, '#10222f'); g.addColorStop(.6, '#070d14'); g.addColorStop(1, '#04070b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const f = flake, W = f.W, ice = i => f.when[i] ? f.s[i] : 0, sc = 4.35, rot = Math.PI / 6; x.globalCompositeOperation = 'lighter';
  for (const i of f.cells) { if (!f.when[i]) continue; const q = i % W - 128, r = (i / W | 0) - 128, gx = ice(i + 1) - ice(i - 1), gy = (ice(i + W) - ice(i - W) - .5 * gx) * 1.155, a = (q + r / 2) * sc, b = r * .866 * sc, px = w / 2 + a * Math.cos(rot) - b * Math.sin(rot), py = 610 + a * Math.sin(rot) + b * Math.cos(rot);
    const nz = 1 / Math.hypot(gx * 1.15, gy * 1.15, 1), cold = Math.pow(Math.max(0, (gx * .5 - gy * .62) * nz + .56 * nz), 3), warm = Math.pow(Math.max(0, (-gx * .72 + gy * .5) * nz + .3 * nz), 3), v = .13 + .8 * cold + .25 * (1 - nz);
    x.fillStyle = `rgba(${Math.round(mix(120, 235, cold) + 90 * warm)},${Math.round(mix(180, 246, cold) + 20 * warm)},${Math.round(255 - 110 * warm)},${clamp(v + warm * .4)})`; x.beginPath(); x.arc(px, py, sc * .62, 0, TAU); x.fill(); }
  x.globalCompositeOperation = 'source-over'; x.textAlign = 'center'; const font = s => `${s}px "Sitka Display","Iowan Old Style","Palatino Linotype",Georgia,serif`; x.fillStyle = '#e9e4d8'; x.font = font(50); x.fillText(tr('k_platek'), w / 2, 1262); x.fillStyle = '#ffb45e'; x.font = font(38);
  const y = years; if (y) x.fillText(y >= 400 ? tr('k_upadlo') : tr('k_drzewo', { y: count(y, 'y') }), w / 2, 1330); x.fillStyle = '#93a0a4'; x.font = font(28); x.fillText(new Date().toLocaleDateString(L ? 'en-GB' : 'pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }), w / 2, 1420);
  const name = L ? 'my-snowflake.png' : 'moj-platek.png'; $('pic').src = c.toDataURL('image/png'); $('pic').alt = tr('k_platek'); keep(true); $('send').hidden = true; $('down').removeAttribute('href');
  c.toBlob(b => { URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(b); $('down').href = shotUrl; $('down').download = name; let file = null; try { file = new File([b], name, { type: 'image/png' }); } catch (e) { }
    if (TOUCH && file && navigator.canShare && navigator.canShare({ files: [file] })) { $('send').hidden = false; $('send').onclick = () => navigator.share({ files: [file] }).catch(() => {}); } }, 'image/png'); return c;
}

/* ---------- pętla: najwyżej 60 kl./s; gdy karta nie nadąża, spada rozdzielczość, nie płynność.
   Jednorazowa czkawka nic nie zmienia, a po 12 spokojnych sekundach ostrość wraca (najwyżej 4 razy, żeby nie falowała). ---------- */
let last = 0, fc = 0, ft = 0, weak = 0, good = 0, raises = 0; const stat = { fps: 0 }, BUDGET = budget;
function loop(now) {
  requestAnimationFrame(loop); const d = now - last; if (d < 1000 / 60 - 2.8) return; last = now; if (document.hidden) return;
  if (d < 100) { fc++; ft += d; if (ft > 1500) { stat.fps = fc / ft * 1000; if (stat.fps < 48) { good = 0; if (++weak > 1) { weak = 0; budget = Math.max(.6e6, budget * .8); resize(); } } else { weak = 0; good = stat.fps > 57 ? good + 1 : 0; if (good > 7 && raises < 4 && budget < BUDGET && pool.t >= 1) { good = 0; raises++; budget = Math.min(BUDGET, budget / .8); resize(); } } fc = ft = 0; } }
  frame(Math.min(d, 60) / 1000);
}
document.addEventListener('visibilitychange', () => Snd.sleep(document.hidden)); addEventListener('resize', () => { if (gl && rt.length) resize(); });

/* Adres z nazwą prowadzi prosto do rozdziału, np. #dziura. Numery to adresy z pierwszej wersji filmu: dalej działają. */
const OLD = ['ogien', 'platek', 'ziarno', 'neutrina', 'galaktyka', 'siec', 'grawitacja', 'dziura', 'fala', 'slonecznik', 'powrot'], chapterAt = h => CH.findIndex(c => c.id === (OLD[h] || h));

/* Postęp ładowania: ile zwykle trwa każda część (w milisekundach). Kiełek rusza przed częścią i rośnie tak długo, ile ona potrwa. */
const COST = { las: 220, makeFlake: 60, makeSolar: 190, makeGalaxy: 520, makeFlight: 285, makeAtom: 485, makeWeb: 1110, makeSpace: 105, makeHole: 155, makeWave: 180, makeTrunks: 55, makeFlower: 90, makeTree: 200, makeFallen: 250, lens: 75, shaders: 350 }, COSTS = Object.values(COST).reduce((a, b) => a + b);
let grown = 0, pace = 1;
function sprout(n) { // n: nazwa części, która się właśnie zaczyna
  const c = COST[n] || 0, p0 = grown / COSTS; grown += c; const p = grown / COSTS, box = $('load'), stem = box.querySelector('.stem'); stem.style.transitionDuration = Math.max(.12, c * pace / 1000).toFixed(2) + 's'; stem.style.transform = `scaleY(${p.toFixed(3)})`;
  box.querySelectorAll('.leaf').forEach((l, i) => l.classList.toggle('on', p0 > [.46, .73][i])); box.setAttribute('aria-valuenow', Math.round(p * 100)); put(box.querySelector('p'), tr(p < .13 ? 'l_las' : p < .8 ? 'l_gwiazdy' : 'l_chwilka'));
  return c < 150 ? 0 : new Promise(r => { const t = setTimeout(r, 60); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); }); // długa część: najpierw niech przeglądarka to narysuje
}

(async () => {
  const t0 = performance.now(), breath = () => new Promise(r => setTimeout(r, 0)); words(); const fail = t => { $('load').classList.add('off'); put(line, t); line.classList.add('on'); }; if (!gl) return fail(tr('brak'));
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  requestAnimationFrame(() => requestAnimationFrame(() => { if (ch) return; cur = { key: 'slowo' }; put(line, tr('slowo')); line.classList.add('on'); })); await new Promise(r => setTimeout(r, 120));
  try {
    initGL(); resize(); const path = [FOREST, FLAKE, FOREST, SOLAR, GALAXY, FLIGHT, GALAXY, WEB, SPACE, HOLE, ATOM, WAVE, TRUNKS, FLOWER, TREE], pairs = [[FOREST, FOREST]]; for (let i = 1; i < path.length; i++) { pairs.push([path[i - 1], path[i]], [path[i], path[i]]); } pairs.push([FLOWER, FALLEN], [FALLEN, FALLEN]);
    order(FOREST, FOREST); await breath(); const T = {}, time = async (n, f) => { await sprout(n); const a = performance.now(); const r = await f(); T[n] = Math.round(performance.now() - a); if (COST[n] > 150) pace = clamp(T[n] / COST[n], .3, 8); await breath(); return r; };
    upload(FOREST, await time('las', makeForest)); for (const p of pairs) order(...p);
    const later = [[FLAKE, makeFlake], [SOLAR, makeSolar], [GALAXY, makeGalaxy], [FLIGHT, makeFlight], [ATOM, makeAtom], [WEB, makeWeb], [SPACE, makeSpace], [HOLE, makeHole], [WAVE, makeWave], [TRUNKS, makeTrunks], [FLOWER, makeFlower], [TREE, makeTree], [FALLEN, makeFallen]]; for (const [i, f] of later) upload(i, await time(f.name, f));
    const lens = new Float32Array(LW * LH * LD); sprout('lens'); for (let i = 0; i < LD; i++) await time('lens' + i, () => lensTable(lensR(i), lens, i * LW * LH)); sendLens(lens);
    const t1 = performance.now(); await sprout('shaders'); for (const p of pairs) { const q = order(...p); while (!ready(q) && performance.now() - t0 < 2e4) await new Promise(r => setTimeout(r, 15)); finish(q); }
    window.film = { S, m, stat, gl, pool, cam, play, jump, frame, T, card, Snd, deep, get ch() { return ch; }, get clock() { return clock; }, get dive() { return dive; }, get trip() { return trip; }, get flake() { return flake; }, set years(v) { years = v; }, get years() { return years; }, get size() { return [W, H]; }, get mode() { return mode; }, shaderMs: Math.round(performance.now() - t1), loadMs: Math.round(performance.now() - t0) };
    frame(0); requestAnimationFrame(loop); cv.classList.add('on'); $('load').classList.add('off'); const h = chapterAt(location.hash.slice(1)); if (h > 0) { first = false; play(h); } else play(0, true);
  } catch (e) { console.error(e); fail(String(e.message || e).slice(0, 300)); }
})();
