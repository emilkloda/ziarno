'use strict';
/* =====================================================================
   DŹWIĘK: wszystko powstaje na żywo, bez plików.
   Motyw przewodni to ciąg Fibonacciego zagrany jako stopnie gamy D-dur:
   1 1 2 3 5 8, czyli D D E Fis A D'. Pierwszy raz w całości brzmi w finale.
   ===================================================================== */
const Snd = (() => {
  let ac, out, wet, dry, noiseBuf, on = true, live = false; const V = {}; // V: ciągłe głosy
  const MAJ = [0, 2, 4, 5, 7, 9, 11], hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const deg = (d, oct = 0) => 62 + 12 * oct + MAJ[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7); // stopień gamy -> nuta, 1 = D4
  const FIB = [1, 1, 2, 3, 5, 8];
  const CH = { // akordy scen (MIDI)
    cisza: [], ogien: [38, 50, 57, 62, 66], platek: [57, 62, 66, 69, 76], ziarno: [35, 47, 54, 62, 66], neutrina: [40, 52, 59, 66, 71], uklad: [43, 50, 57, 62, 66], galaktyka: [31, 43, 50, 57, 66], lot: [38, 45, 57, 64], siec: [], ciemno: [31, 38, 50, 57, 64], atom: [40, 52, 59, 66, 71], grawitacja: [33, 45, 52, 57, 64], dziura: [26, 38, 45], fala: [42, 54, 61, 64], slonecznik: [45, 52, 57, 62, 66], powrot: [38, 45, 50, 57, 62, 66, 69], koniec: [38, 50, 57, 66, 69]
  };
  // tempo nut: [odstęp w s, szansa, oktawa, głośność]
  const PLAY = { ogien: [2.1, .62, 0, .16], platek: [.9, .5, 1, .1], ziarno: [2.4, .7, 0, .16], neutrina: [1.5, .4, 1, .08], uklad: [1.7, .55, 1, .08], galaktyka: [2.3, .8, 0, .15], ciemno: [2.6, .65, 0, .13], atom: [1.2, .5, 1, .08], grawitacja: [2.2, .6, 0, .11], fala: [1.7, .45, 0, .1], slonecznik: [.62, .5, 1, .09], powrot: [1.15, 1, 0, .22], koniec: [2.2, .75, 0, .15] };
  let scene = 'cisza', nextNote = 0, step = 0, pads = [], detune = 0, crackAt = 0, tickA = 0, tickB = 0, dive = 0, rate = 0;

  function init(ctx) {
    ac = ctx || new (window.AudioContext || window.webkitAudioContext)(); const sr = ac.sampleRate;
    noiseBuf = ac.createBuffer(1, sr * 3, sr); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = w * .5 + b * 2.4; }
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .006; comp.release.value = .3;
    out = ac.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(on ? .85 : 0, ac.currentTime, .4); comp.connect(out).connect(ac.destination); dry = ac.createGain(); dry.connect(comp);
    const len = sr * 4.8, ir = ac.createBuffer(2, len, sr); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const t = i / sr, k = .5 * Math.exp(-t * .8) + .02; lp += ((Math.random() * 2 - 1) - lp) * k; x[i] = lp * Math.exp(-t * 1.25) * Math.min(1, t * 60); } }
    const rv = ac.createConvolver(); rv.buffer = ir; wet = ac.createGain(); wet.gain.value = 1; const rg = ac.createGain(); rg.gain.value = .95; wet.connect(rv).connect(rg).connect(comp);
    V.wind = noise('bandpass', 420, .7); V.fire = noise('lowpass', 210, .5); V.air = noise('highpass', 5200, .4); V.deep = tone(36.7, 'sine'); V.deep2 = tone(55, 'triangle', 160); V.beatA = tone(220, 'sine'); V.beatB = tone(221.6, 'sine'); V.err = tone(hz(66), 'triangle', 900);
    live = true;
  }
  function noise(type, f, q) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const l = ac.createBiquadFilter(); l.type = type; l.frequency.value = f; l.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(l).connect(g); g.connect(dry); s.start(0, Math.random() * 2); return { g: g.gain, f: l.frequency }; }
  function tone(f, type, lp) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; const g = ac.createGain(); g.gain.value = 0; if (lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp; o.connect(l).connect(g); } else o.connect(g); g.connect(dry); g.connect(wet); o.start(); return { g: g.gain, f: o.frequency }; }
  const to = (p, v, tc = .8) => p.setTargetAtTime(v, ac.currentTime, tc);

  function note(n, vel, len = 3.2, when = 0) { // miękki fortepian: kilka gasnących alikwotów
    if (!live) return; const t = ac.currentTime + when, f = hz(n), g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.6), t + len * .6);
    lp.connect(g); g.gain.value = 1; g.connect(dry); const s = ac.createGain(); s.gain.value = .8; g.connect(s).connect(wet);
    [[1, 1, 1], [2.001, .32, .6], [3.004, .13, .4], [4.01, .05, .28]].forEach(([k, a, l]) => { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * k; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * a, t + .009); e.gain.exponentialRampToValueAtTime(1e-4, t + len * l); o.connect(e).connect(lp); o.start(t); o.stop(t + len * l + .05); });
  }
  function burst(f, q, vel, len, when = 0, type = 'bandpass', send = .3) { if (!live) return; const t = ac.currentTime + when, s = ac.createBufferSource(); s.buffer = noiseBuf; const l = ac.createBiquadFilter(); l.type = type; l.frequency.value = f; l.Q.value = q; const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(l).connect(g); g.connect(dry); const w = ac.createGain(); w.gain.value = send; g.connect(w).connect(wet); s.start(t, Math.random() * 2.5, len + .05); }

  function chord(notes, vol, tc) {
    for (const p of pads) { to(p.g.gain, 0, tc); const o = p.o; setTimeout(() => o.forEach(x => { try { x.stop(); } catch (e) { } }), tc * 7000); } pads = [];
    notes.forEach((n, i) => { const g = ac.createGain(), l = ac.createBiquadFilter(), pan = ac.createStereoPanner(); g.gain.value = 0; l.type = 'lowpass'; l.frequency.value = 340 + i * 90; l.Q.value = .3; pan.pan.value = notes.length > 1 ? (i / (notes.length - 1) - .5) * .9 : 0;
      const o = [-4, 5].map(c => { const x = ac.createOscillator(); x.type = 'sawtooth'; x.frequency.value = hz(n); x.detune.value = c; x.connect(l); x.start(); return x; }); l.connect(pan).connect(g); g.connect(dry); g.connect(wet); to(g.gain, vol / Math.sqrt(notes.length) * (i ? 1 : 1.25), tc); pads.push({ g, o, l, n }); });
  }

  const api = {
    get live() { return live; }, get on() { return on; }, init,
    set(name) { if (!live || name === scene) { scene = name; return; } scene = name; step = 0; nextNote = ac.currentTime + 1.2; const t = ac.currentTime;
      chord(CH[name] || [], { powrot: .15, dziura: .05, siec: 0 }[name] ?? .095, name === 'siec' ? 1.1 : 1.8);
      to(V.wind.g, { cisza: .035, ogien: .02, platek: .008, ziarno: .032, neutrina: .012, powrot: .012, koniec: .014 }[name] || 0, 1.2); to(V.wind.f, 420, .8); to(V.air.g, { neutrina: .012, galaktyka: .0035, atom: .003 }[name] || 0, 1.5);
      if (name !== 'dziura') { to(V.deep.g, { galaktyka: .1, ciemno: .12 }[name] || 0, 1.5); to(V.deep2.g, 0, 1); } to(V.beatA.g, name === 'fala' ? .05 : 0, 1.2); to(V.beatB.g, name === 'fala' ? .05 : 0, 1.2); to(V.err.g, 0, .5); },
    fire(v) { if (live) to(V.fire.g, v * .13, .35); api._fire = v; }, _fire: 0,
    strike(k) { burst(5200, 1.2, .5 * k, .07); burst(2600, 3, .35 * k, .16, .012); [3150, 4720, 6900].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.035 * k, t); g.gain.exponentialRampToValueAtTime(1e-4, t + .3 + i * .1); o.connect(g); g.connect(dry); g.connect(wet); o.start(t); o.stop(t + .6); }); },
    ignite() { burst(260, .5, .7, 1.7, 0, 'lowpass', .5); burst(900, .5, .16, 1.1, .1); note(38, .3, 7); note(50, .16, 6, .05); },
    freeze(d) { note(deg([1, 2, 3, 5, 6][Math.floor(Math.random() * 5)], 1 + (Math.random() < .3 + .4 * d ? 1 : 0)), .035 + .03 * Math.random(), 1.8); },
    drop() { note(86, .1, 1.2); note(81, .07, 1.6, .06); },
    plant() { note(38, .28, 6); note(45, .16, 6, .02); note(62, .14, 5, .5); },
    find() { [50, 57, 62, 66, 69, 74, 78].forEach((n, i) => note(n, .14, 5, i * .09)); },
    ask() { note(deg(3), .1, 2.6); note(deg(6), .12, 3.2, .16); }, // pytanie: dwie nuty w górę
    yes() { note(deg(5), .1, 2.4); note(deg(8), .13, 3.6, .1); },
    toss(k) { k ? note(deg(8, 1), .06, 1.2) : burst(700, .8, .1, .16); },
    hit(k) { k ? note(deg([1, 2, 3, 5, 6][Math.floor(Math.random() * 5)], 2), .035, .9) : burst(320, .7, .16, .12, 0, 'lowpass'); },
    mass(v) { if (!live) return; to(V.deep.g, .13 * v, .2); to(V.deep.f, 36.7 + 12 * (1 - v), .3); },
    theme(oct = 0, vel = .22, gap = .62) { FIB.forEach((d, i) => { note(deg(d, oct), vel * (.8 + i * .06), 4.5, i * gap); if (i % 2 === 0) note(deg(d, oct) - 12, vel * .45, 4.5, i * gap); }); note(deg(5, oct) - 12, vel * .5, 7, 5 * gap); note(deg(3, oct), vel * .5, 7, 5 * gap); },
    obs(v) { if (live && scene === 'fala') to(V.beatB.g, .05 * (1 - v), .25); }, // interferencję słychać jako dudnienie
    error(e) { if (!live) return; to(V.err.g, Math.min(.05, e * .02), .15); V.err.f.setTargetAtTime(hz(66) * (1 + Math.min(.09, e * .012)), ac.currentTime, .1); },
    dive(d, r) { dive = d; rate = r; if (!live) return; to(V.deep.g, .06 + .2 * d, .4); to(V.deep.f, 36.7 * (1 - .22 * d), .5); to(V.deep2.g, .05 * d, .4); to(V.wind.g, .05 * d * d, .4); to(V.wind.f, 420 - 280 * d, .4); },
    lap(n) { note(deg(n, 1), .13, 3); }, // siedem okrążeń, siedem stopni gamy
    fly(k, on) { if (!live) return; to(V.deep.g, .05 + .15 * k, .3); to(V.deep.f, 36.7 * (1 + .5 * k), .4); to(V.wind.g, .012 + (.02 + .07 * k) * on, .3); to(V.wind.f, 260 + 1500 * k, .4); },
    mute() { on = !on; if (live) { out.gain.cancelScheduledValues(ac.currentTime); to(out.gain, on ? .85 : 0, .15); } return on; },
    sleep(s) { if (live) s ? ac.suspend() : ac.resume(); },
    tick() { if (!live || ac.state === 'suspended') return; const t = ac.currentTime;
      if (api._fire > .02 && t > crackAt) { crackAt = t + .03 + Math.random() * .34 / (.3 + api._fire); if (Math.random() < .8) burst(1200 + Math.random() * 3800, 2.5, (.03 + .17 * Math.pow(Math.random(), 4)) * api._fire, .012 + .045 * Math.random(), 0, 'bandpass', .12); }
      if (scene === 'dziura') { if (t > tickA) { tickA = t + 1; burst(1900, 14, .22, .05, 0, 'bandpass', .4); } if (rate > .02 && t > tickB) { tickB = t + Math.max(.022, 1 / Math.max(.6, rate)); burst(3300, 18, .1 + .05 * dive, .025, 0, 'bandpass', .25); } } // lewy zegar tyka co sekundę, zegar lasu co rok
      const p = PLAY[scene]; if (p && t > nextNote) { nextNote = t + p[0]; if (Math.random() < p[1]) { const have = { ogien: 3, ziarno: 3, platek: 5, galaktyka: 5 }[scene] || 6, d = scene === 'powrot' || scene === 'galaktyka' || scene === 'ogien' ? FIB[step % have] : FIB[Math.floor(Math.random() * have)]; step++; note(deg(d, p[2]), p[3] * (.75 + .4 * Math.random()), 4); if (scene === 'powrot' && step % 3 === 1) note(deg(d, -1), p[3] * .55, 5); } } }
  };
  return api;
})();
