// Jax as a player: how much he knows, how fast he is, and what he draws. He never looks at an answer he did not "know".
import { PUZZLES } from './puzzles.js';
export const LEVELS = ['Easy', 'Normal', 'Hard'];
const KNOWS = [[.52, .28, .1, .05], [.74, .48, .26, .16], [.92, .74, .52, .38]], BUZZ = [[3200, 6500], [1900, 4800], [900, 3000]], PLOTS = [.3, .5, .72], MARK = [50, 38, 26];
// everybody has channels they are good at
const GOOD = ['disney', 'nintendo', 'hits', 'movies', 'food', 'animals'], BAD = ['history', 'geography', 'f1', 'scandal', 'science', 'satc'], JUDGE = ['history', 'geography', 'science', 'scandal', 'f1', 'thrones', 'rings', 'hobbit', 'sopranos'];
export const Jax = {
  get bot() { return this.S.play === 'team' || this.S.play === 'solo'; },
  // two people on one side, each with a phone: against the dogs, or against two others
  get crew() { return this.S.play === 'team' || this.S.play === 'teams'; },
  crewOf(s) { return this.humans.filter(h => this.side(h) === s); },
  mateOf(h) { const S = this.S; if (S.play !== 'teams') return S.folks[1 - h]; const k = this.crewOf(this.side(h)).find(j => j !== h); return k === undefined ? undefined : S.folks[k]; },
  // three or four people: nobody plays three against one
  get fair() { const n = [0, 1].map(t => this.S.folks.filter(p => p?.team === t).length); return this.humans.length < 3 || n.every(k => k === 1 || k === 2); },
  get humans() { return this.S.folks.map((p, i) => p ? i : -1).filter(i => i >= 0); },
  side(i) { return this.bot ? 0 : this.S.play === 'teams' ? this.S.folks[i].team : i; },
  artist(i) { return this.crew ? this.S.folks[i] : this.S.players[i]; },
  mark() { return MARK[this.S.level]; },
  between([a, b]) { return a + this.rand() * (b - a); },
  knows(q, extra = 0) { const p = KNOWS[this.S.level][q.level - 1] + (GOOD.includes(q.topic) || this.S.duo && JUDGE.includes(q.topic) ? .1 : BAD.includes(q.topic) ? -.18 : 0) + extra; return this.rand() < p; },
  // called at the start of every phase: does Jax do something, and when
  plan() { const S = this.S; S.botAt = 0; S.botDo = null; if (!this.bot) return; const at = (ms, m) => { S.botAt = this.now + ms; S.botDo = m; }, q = S.q, L = S.level, pickOne = (know, off = []) => { const all = q.opts.map((_, k) => k).filter(k => !off.includes(k)), r = q.opts.indexOf(q.right); return know ? r : this.one(all); };
    switch (S.phase) {
      case 'boardPick': if (S.turn === 1) { const C = []; S.board.forEach((c, i) => c.cells.forEach((v, r) => v && C.push({ k: 'pick', c: i, r }))); at(this.between([1800, 3400]), this.one(C)); } break;
      case 'boardBuzz': S.know = this.knows(q); if (S.know || this.rand() < .16) at(this.between(BUZZ[L]), { k: 'buzz' }); break;
      case 'boardAnswer': if (S.who === 1) { const know = S.know || S.steal && this.knows(q, -.25), guess = know || !S.steal || this.rand() < .3; at(this.between([1600, 3400]), guess ? { k: 'answer', o: pickOne(know, S.tried) } : { k: 'pass' }); } break;
      case 'deathAnswer': at(Math.min(S.len * .8, this.between([1800, 6000])), { k: 'answer', o: pickOne(this.knows(q, .06)) }); break;
      case 'closest': { const r = S.num.right, year = r > 1800 && r < 2100, off = (this.rand() * 2 - 1) * (year ? [22, 12, 6][L] : r * [.6, .35, .18][L]); at(this.between([4000, 9000]), { k: 'number', v: String(Math.max(0, Math.round(r + off))) }); break; }
      case 'plotShow': { const E = S.plot; if (E.botStep === E.shown) at(this.between([3200, 7800]), { k: 'guess', t: this.puzzle().names[0] }); else if (E.shown > 1 && E.shown < 5 && this.rand() < .14) { const kind = /song/i.test(this.puzzle().type); at(this.between([2500, 6500]), { k: 'guess', t: this.one(PUZZLES.filter(p => p !== this.puzzle() && /song/i.test(p.type) === kind)).names[0] }); } break; }
      default: this.morePlan(at, pickOne); } },
  // when Jax would get this puzzle: 1 to 4 emojis, 5 with the letters, 0 never
  plotStep() { if (this.rand() > PLOTS[this.S.level]) return 0; const r = this.rand(); return r < .05 ? 1 : r < .22 ? 2 : r < .52 ? 3 : r < .85 ? 4 : 5; },
  botTick() { const S = this.S; if (!S.botAt || this.now < S.botAt) return; const m = S.botDo; S.botAt = 0; S.botDo = null; this.by = null; this.at = 1; const f = this['on_' + S.phase]; if (f && m) f.call(this, 1, m); },
  // ---- two people, one answer. The value when both agree, nothing while they do not
  agree(o) { const S = this.S; S.tans[this.by] = o; const L = this.humans.map(h => S.tans[h]); if (L.includes(null)) { this.onEvent('lock'); this.changed(); return null; } if (new Set(L).size === 1) return L[0]; if (!S.split) { S.split = true; S.len = 9000; S.until = this.now + 9000; this.onEvent('nobody'); this.line('split'); } else this.onEvent('click'); this.changed(); return null; },
  // time is up: one answer is enough, two different ones are not
  final() { const L = [...new Set(this.humans.map(h => this.S.tans[h]).filter(v => v !== null))]; return L.length === 1 ? L[0] : null; },
  // Jax draws while you watch: what is on the paper after so much of the time
  jaxDraws() { const S = this.S, D = S.doodle; if (S.phase !== 'doodleDraw' || !D.full) return; const gone = S.len - (S.until - this.now), all = D.full.reduce((a, s) => a + s.p.length / 2, 0), n = Math.floor(all * Math.min(1, gone / 34000)); if (n === D.seen) return; D.seen = n; D.ink = []; let left = n; for (const s of D.full) { if (left <= 0) break; D.ink.push({ ...s, p: s.p.slice(0, left * 2) }); left -= s.p.length / 2; } this.onEvent('ink'); },
};

/* ---------- Jax's drawings. o: circle  e: oval  a: part of a circle (from, to in degrees)  l: line. A color first if it is not black ---------- */
const COLORS = { k: '#1d1830', r: '#ff3b2f', b: '#1b86ff', g: '#2fb050', y: '#ffc400', n: '#8a5a35', o: '#ff8a2b' };
const ART = {
  'sun': 'y o 500 500 170; y l 500 280 500 160; y l 500 720 500 840; y l 280 500 160 500; y l 720 500 840 500; y l 345 345 260 260; y l 655 345 740 260; y l 345 655 260 740; y l 655 655 740 740; a 500 520 80 20 160; o 440 460 12; o 560 460 12',
  'house|home': 'l 250 480 250 820 750 820 750 480; r l 190 500 500 220 810 500; n l 440 820 440 640 560 640 560 820; b l 310 540 400 540 400 620 310 620 310 540; b l 610 540 700 540 700 620 610 620 610 540; r l 640 330 640 220 700 220 700 390',
  'tree': 'n l 450 840 460 580; n l 550 840 540 580; g o 500 400 200; g a 360 480 120 60 260; g a 640 480 120 -80 120; r o 430 360 20; r o 560 310 20; r o 590 440 20',
  'snowman': 'o 500 700 170; o 500 440 120; o 500 260 80; o 470 240 8; o 530 240 8; o l 500 265 570 280 500 290; n l 385 430 230 340; n l 615 430 770 340; l 410 190 590 190; l 440 190 440 90 560 90 560 190; o 500 420 8; o 500 480 8',
  'cat': 'o 500 380 160; l 370 290 350 150 460 225; l 540 225 650 150 630 290; o 440 360 14; o 560 360 14; r l 480 420 520 420 500 445 480 420; l 500 445 460 480; l 500 445 540 480; l 340 400 200 370; l 340 430 200 440; l 660 400 800 370; l 660 430 800 440; e 500 700 150 170; a 700 740 120 -60 100',
  'fish': 'b e 450 500 240 150; b l 680 500 850 370 850 630 680 500; o 330 460 16; a 250 500 60 -50 50; b a 480 500 70 -80 80; b a 580 500 60 -80 80; b l 400 355 480 260 540 365',
  'car': 'r l 150 660 150 520 300 500 390 360 640 360 730 500 860 530 860 660 150 660; o 310 670 80; o 700 670 80; b l 340 490 410 400 500 400 500 490 340 490; b l 540 400 620 400 690 490 540 490 540 400; y o 830 570 18',
  'sailboat|boat|sail boat|ship': 'n l 220 640 780 640 680 780 320 780 220 640; l 500 640 500 180; r l 500 200 740 570 500 570; b l 500 260 320 570 500 570; b l 80 820 180 790 280 820 380 790 480 820 580 790 680 820 780 790 900 820',
  'flower': 'y o 500 350 60; r o 500 230 65; r o 610 310 65; r o 570 440 65; r o 430 440 65; r o 390 310 65; g l 500 510 500 860; g a 420 700 80 -90 20; g a 580 760 80 160 270',
  'star': 'y l 500 150 590 400 850 400 640 560 720 810 500 660 280 810 360 560 150 400 410 400 500 150',
  'heart': 'r l 500 800 300 600 210 460 210 340 290 250 400 250 500 360 600 250 710 250 790 340 790 460 700 600 500 800',
  'ice cream cone|ice cream': 'n l 360 480 500 860 640 480 360 480; n l 420 640 580 480; n l 580 640 420 480; r a 500 470 145 180 360; r a 500 330 100 160 380; r o 500 210 28',
  'umbrella': 'b a 500 480 300 180 360; b a 300 480 100 180 360; b a 500 480 100 180 360; b a 700 480 100 180 360; n l 500 400 500 780; n a 440 780 60 0 180; l 500 180 500 130',
  'glasses|sunglasses|eyeglasses': 'o 320 500 140; o 680 500 140; a 500 500 50 200 340; l 180 470 80 400; l 820 470 920 400; b l 260 520 340 420; b l 620 520 700 420',
  'pizza|pizza slice': 'y l 220 290 500 860 780 290; n l 200 280 350 220 500 205 650 220 800 280; n l 220 330 360 275 500 260 640 275 780 330; r o 420 420 45; r o 580 400 45; r o 500 590 45; g l 480 330 520 350; g l 460 500 440 530',
  'balloon': 'r e 500 350 180 220; r l 480 570 520 570 500 600; l 500 600 470 680 530 760 480 860; b a 440 290 70 180 260',
  'rainbow': 'r a 500 700 360 180 360; o a 500 700 310 180 360; y a 500 700 260 180 360; g a 500 700 210 180 360; b a 500 700 160 180 360; e 150 740 100 50; e 850 740 100 50',
  'cactus': 'g l 430 820 430 260 460 200 540 200 570 260 570 820; g l 430 560 280 560 260 530 260 400 320 400 320 490 430 490; g l 570 500 680 500 680 360 740 360 740 540 720 570 570 570; n l 340 820 660 820; l 500 300 500 330; l 480 440 480 470; l 520 600 520 630; r o 500 170 26',
  'spider': 'o 500 540 120; o 500 380 70; l 390 500 260 400 180 520; l 380 540 230 500 140 640; l 385 580 250 600 190 760; l 420 640 320 720 300 860; l 610 500 740 400 820 520; l 620 540 770 500 860 640; l 615 580 750 600 810 760; l 580 640 680 720 700 860; r o 475 370 9; r o 525 370 9; l 500 310 500 40',
  'snail': 'n o 560 520 190; n o 560 520 130; n o 560 520 70; g l 760 710 220 710 180 640 200 520 260 500 300 560 320 640 400 640; g l 215 510 180 400; g l 255 500 260 390; o 180 390 14; o 260 380 14',
  'rocket|space ship|spaceship': 'l 400 700 400 380 440 260 500 160 560 260 600 380 600 700 400 700; b o 500 420 55; r l 400 560 290 740 400 700; r l 600 560 710 740 600 700; o l 430 710 460 880 500 760 540 880 570 710; r l 420 330 580 330',
  'key': 'y o 300 500 130; y o 300 500 55; y l 430 480 840 480 840 620 780 620 780 540 720 540 720 610 660 610 660 530 430 530',
  'moon|crescent moon': 'y a 480 500 300 50 310; y a 620 500 235 92 268',
  'ladder': 'n l 380 140 340 880; n l 620 140 660 880; n l 375 240 625 240; n l 368 360 632 360; n l 362 480 638 480; n l 355 600 645 600; n l 350 720 650 720',
  'mushroom': 'r a 500 460 280 180 360; r l 220 460 780 460; l 420 460 400 800 600 800 580 460; r o 400 340 40; r o 560 290 48; r o 660 400 34; g l 280 810 720 810',
  'light bulb|lightbulb|bulb': 'y a 500 390 200 125 415; y l 385 555 420 660; y l 615 555 580 660; l 420 670 580 670; l 425 720 575 720; l 440 770 560 770; o l 450 560 440 420 480 470 520 420 560 470 550 560; y l 500 120 500 60; y l 760 240 820 190; y l 240 240 180 190',
  'kite': 'b l 560 120 760 340 520 660 340 330 560 120; r l 560 120 520 660; r l 340 330 760 340; l 520 660 460 740 540 800 440 900; y l 440 720 500 760; y l 500 780 560 820',
  'snake': 'g l 180 700 260 600 360 640 440 760 540 760 600 640 560 520 440 480 400 380 460 280 600 260 700 300; g l 180 740 270 650 340 690 420 810 560 810 650 660 610 480 490 440 450 380 490 320 600 310 690 350; g e 740 320 70 50; o 750 305 9; r l 810 325 880 325 910 300; r l 880 325 910 350',
  'butterfly': 'n e 500 500 24 170; b l 480 420 340 220 200 260 220 430 480 500; b l 520 420 660 220 800 260 780 430 520 500; o l 480 520 300 560 260 700 380 760 485 600; o l 520 520 700 560 740 700 620 760 515 600; l 490 335 430 220; l 510 335 570 220; y o 310 340 34; y o 690 340 34',
  'mountain|mountains': 'l 80 800 360 260 520 560 660 360 920 800 80 800; b l 285 405 330 450 365 400 405 450 440 415; b l 605 440 645 475 680 435 710 445; y o 800 200 70',
  'apple': 'r l 500 330 400 290 290 350 260 500 310 690 420 800 500 770 580 800 690 690 740 500 710 350 600 290 500 330; n l 500 330 520 200; g l 520 240 600 170 680 190 620 260 520 240',
  'coffee cup|cup|coffee|mug|tea': 'l 280 420 310 760 620 760 650 420 280 420; a 660 560 90 -80 95; n l 300 470 635 470; l 380 350 360 290 400 240 380 180; l 470 350 450 290 490 240 470 180; l 560 350 540 290 580 240 560 180',
  'clock|alarm clock': 'o 500 500 270; l 500 500 500 320; r l 500 500 620 560; l 500 245 500 275; l 500 725 500 755; l 245 500 275 500; l 725 500 755 500; r a 330 230 80 150 330; r a 670 230 80 210 390; l 330 720 270 820; l 670 720 730 820',
  'fried egg|egg|eggs': 'l 300 360 430 240 600 260 700 350 800 440 780 600 660 700 560 780 400 760 280 680 190 560 220 430 300 360; y o 490 500 110; y a 490 500 60 190 260',
  'candle': 'r l 420 820 420 420 580 420 580 820; r l 420 470 450 540 470 430; n l 320 820 680 820 640 880 360 880 320 820; l 500 420 500 360; o l 500 360 450 290 500 170 550 290 500 360; y l 500 340 480 290 500 240 520 290 500 340',
  'ghost': 'l 300 800 300 400 340 270 430 200 570 200 660 270 700 400 700 800 630 730 570 800 500 730 430 800 370 730 300 800; o 430 400 30; o 570 400 30; e 500 530 36 56',
};
const turn = (x, y, rx, ry, a, b) => { const P = [], n = Math.max(8, Math.round(Math.abs(b - a) * Math.max(rx, ry) / 1400) + 6); for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; P.push(x + Math.cos(t) * rx, y + Math.sin(t) * ry); } return P; };
// long lines get points in between, so the pen travels and does not jump. And a dog's hand shakes a little
const strokes = t => t.split(';').map((s, k) => { const w = s.trim().split(/\s+/); let c = 'k'; if (w[0] in COLORS && /[oeal]/.test(w[1]) && isNaN(w[1])) c = w.shift(); const kind = w.shift(), v = w.map(Number), raw = kind === 'o' ? turn(v[0], v[1], v[2], v[2], -90, 275) : kind === 'e' ? turn(v[0], v[1], v[2], v[3], -90, 275) : kind === 'a' ? turn(v[0], v[1], v[2], v[2], v[3], v[4]) : v, p = [raw[0], raw[1]]; for (let i = 2; i < raw.length; i += 2) { const a = raw[i - 2], b = raw[i - 1], d = Math.hypot(raw[i] - a, raw[i + 1] - b), n = Math.max(1, Math.round(d / 26)); for (let j = 1; j <= n; j++) p.push(a + (raw[i] - a) * j / n, b + (raw[i + 1] - b) * j / n); } return { id: 'j' + k, c: COLORS[c], w: 14, p: p.map((q, i) => Math.round(Math.max(0, Math.min(1000, q + 5 * Math.sin(i * .9 + k * 2)))) ) }; });
export const DRAWINGS = Object.entries(ART).map(([word, t]) => ({ word, ink: strokes(t) }));
