'use strict';
/* Płatek śniegu: automat komórkowy C. Reitera na siatce sześciokątnej.
   Każda komórka to odrobina wilgoci. Zamarza, gdy zbierze jej dość i sąsiaduje z lodem.
   Pogoda (temperatura, wilgotność) zmienia się w trakcie wzrostu, więc kształt jest zapisem drogi. */
class Flake {
  constructor() {
    this.W = 256; this.RG = 119; const W = this.W, n = W * W, R = this.RG;
    this.s = new Float64Array(n); this.u = new Float64Array(n); this.v = new Float64Array(n);
    this.rec = new Uint8Array(n); this.when = new Float32Array(n); this.nb = [1, -1, W, -W, W - 1, 1 - W];
    const cells = [], edge = [];
    for (let r = -R; r <= R; r++) for (let q = -R; q <= R; q++) { if (Math.abs(q + r) > R) continue; const i = (r + 128) * W + q + 128; (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) === R ? edge : cells).push(i); }
    this.cells = Int32Array.from(cells); this.edge = Int32Array.from(edge); this.beta = .45; this.t = 0; this.rad = 0; this.path = [];
    for (const i of cells) this.s[i] = this.beta; for (const i of edge) this.s[i] = this.beta;
    this.freeze(128 * W + 128); this.s[128 * W + 128] = 1;
  }
  freeze(i) { if (this.when[i]) return; this.when[i] = Math.max(1, this.t); this.rec[i] = 1; for (const d of this.nb) this.rec[i + d] = 1;
    const q = i % this.W - 128, r = (i / this.W | 0) - 128; this.rad = Math.max(this.rad, Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))); }
  // d: 1 = gałązki (ok. -15 °C i wilgotno), 0 = płytki
  step(d) {
    const { s, u, v, rec, cells, edge, W } = this, beta = .62 - .24 * d, gam = .0065 - .0055 * d, db = (beta - this.beta) * .06; this.beta += db; this.t++;
    for (let k = 0; k < cells.length; k++) { const i = cells[k]; if (rec[i]) { u[i] = 0; v[i] = s[i] + gam; } else { u[i] = Math.max(0, s[i] + db); v[i] = 0; } }
    for (let k = 0; k < edge.length; k++) u[edge[k]] = this.beta;
    const fresh = [];
    for (let k = 0; k < cells.length; k++) { const i = cells[k], a = (u[i + 1] + u[i - 1]) + (u[i + W] + u[i - W]) + (u[i + W - 1] + u[i - W + 1]);
      const x = Math.round((u[i] * .5 + a / 12 + v[i]) * 1e8) / 1e8; s[i] = x; if (x >= 1 && !this.when[i]) fresh.push(i); }
    for (const i of fresh) this.freeze(i);
  }
}
if (typeof module !== 'undefined') module.exports = { Flake };
