// The Big Spin: a right answer, a spin, a letter. One phrase a game. Added to the Show through more.js. Nothing here draws.
import { PHRASES } from './phrases.js';
// the wheel, clockwise from the top. A number is what every letter pays
export const WHEEL = [100, 'LOSE A TURN', 150, 'DOUBLE', 100, 300, 'SLIME', 200, 100, 'STEAL', 150, 500];
export const SOLVE = 1000, STEAL = 250, PLAIN = 100, TWICE = 1000, SPINTIME = 240000, FLIP = 1700;
const OFTEN = 'ETAOINSRHLDUCMFYWGPBVKXQJZ', az = t => [...new Set(t.replace(/[^A-Z]/g, ''))];
export { PHRASES };
export const Spin = {
  to_spin() { const f = PHRASES.map((_, k) => k).filter(k => !this.used.has('spin/' + PHRASES[k][1])), k = this.one(f.length ? f : PHRASES.map((_, j) => j)); this.use('spin/' + PHRASES[k][1]); this.S.spin = { kind: PHRASES[k][0], text: PHRASES[k][1], got: [], who: this.behind(), by: null, sum: [0, 0], wedge: null, last: '', hits: 0, tries: [], won: null, race: false }; this.line('spin'); this.go('spinIntro', 15000); },
  end_spinIntro() { this.S.clock = this.now + SPINTIME; this.spinTurn(this.S.spin.who); },
  hidden() { const P = this.S.spin; return az(P.text).filter(c => !P.got.includes(c)); },
  mask() { const P = this.S.spin; return P.text.replace(/[A-Z]/g, c => P.got.includes(c) ? c : '_'); },
  // somebody's turn: a quick question first. In a team the two people take turns
  spinTurn(i, again) { const S = this.S, P = S.spin, H = this.humans; P.who = i; P.wedge = null; if (!again && this.bot && i === 0) P.by = H.find(h => h !== P.by) ?? H[0]; if (this.now >= S.clock || this.hidden().length <= 1) return this.toRace(); const q = this.nextQ((q, id) => q[0] < 3 && q[1].length < 84); this.quiet(); this.go('spinAsk', 16000, { q: { ...q, opts: this.shuffle(q.opts) }, result: null }); },
  myTurn(i) { const P = this.S.spin; return i === P.who && !(this.bot && i === 0 && this.by !== P.by); },
  on_spinAsk(i, m) { const S = this.S; if (!this.myTurn(i)) return; if (m.k === 'solve') return this.toSolve(); if (m.k !== 'answer' || !S.q.opts[m.o]) return; if (S.q.opts[m.o] === S.q.right) { this.onEvent('right', i); return this.go('spinReady', 9000, { result: 'right' }); } this.spinMiss('wrong'); },
  end_spinAsk() { this.spinMiss('late'); },
  spinMiss(why) { this.S.spin.why = why; this.onEvent('wrong'); this.go('spinMiss', 3000, { result: 'wrong' }); },
  end_spinMiss() { this.spinTurn(1 - this.S.spin.who); },
  on_spinReady(i, m) { if (m.k === 'spin' && this.myTurn(i)) this.end(); },
  // the wheel knows where it stops as soon as it starts. Before anybody has points from this game, the bad corners make no sense
  end_spinReady() { const P = this.S.spin, no = [...(P.sum[P.who] > 0 ? [] : ['SLIME', 'DOUBLE']), ...(this.S.players[1 - P.who].score > 0 ? [] : ['STEAL'])], at = this.one(WHEEL.map((_, k) => k).filter(k => !no.includes(WHEEL[k]))); P.wedge = at; P.lean = this.rand() * 18 - 9; this.onEvent('wheel'); this.go('spinWheel', 5600); },
  end_spinWheel() { const S = this.S, P = S.spin, i = P.who, w = WHEEL[P.wedge], add = v => { P.sum[i] += v; this.score(i, v); }; P.pay = typeof w === 'number' ? w : PLAIN; P.move = 0;
    if (w === 'LOSE A TURN') { this.line('spinlose', { a: i }); return this.spinMiss('lose'); }
    if (w === 'SLIME') { P.move = P.sum[i]; add(-P.sum[i]); this.line('spinslime', { a: i }); this.onEvent('boom'); P.why = 'slime'; return this.go('spinMiss', 4500); }
    if (w === 'DOUBLE') { P.move = Math.min(TWICE, P.sum[i]); add(P.move); this.onEvent('cash'); } if (w === 'STEAL') { P.move = Math.min(STEAL, Math.max(0, S.players[1 - i].score)); add(P.move); this.score(1 - i, -P.move); this.onEvent('cash'); } this.go('spinLetter', 15000); },
  on_spinLetter(i, m) { const S = this.S, P = S.spin; if (!this.myTurn(i)) return; if (m.k === 'solve') return this.toSolve(); const c = m.c; if (m.k !== 'letter' || typeof c !== 'string' || !/^[A-Z]$/.test(c) || P.got.includes(c) || P.tries.includes(c)) return; P.last = c; P.hits = P.text.split(c).length - 1; if (!P.hits) { P.tries.push(c); return this.spinMiss('letter'); } P.got.push(c); const v = P.hits * P.pay; P.sum[i] += v; this.score(i, v); this.onEvent('letter', P.hits); this.go('spinShow', 2600); },
  end_spinLetter() { this.spinMiss('late'); },
  // a letter that is there: you stay on, and get the next question
  end_spinShow() { const P = this.S.spin; if (!this.hidden().length) return this.solved_(P.who); this.spinTurn(P.who, true); },
  toSolve() { this.S.spin.guess = ''; this.quiet(); this.go('spinSolve', 22000); },
  on_spinSolve(i, m) { const P = this.S.spin; if (m.k !== 'guess' || !this.myTurn(i) || !String(m.t ?? '').trim()) return; P.guess = String(m.t).slice(0, 50); if (this.judgeGuess(P.guess, P.text.toLowerCase()) === 2) return this.solved_(i); this.spinMiss('guess'); },
  end_spinSolve() { this.spinMiss('late'); },
  solved_(i) { const P = this.S.spin; P.won = i; P.show = P.got.slice(); P.got = az(P.text); this.S.clock = 0; if (i !== null) { P.sum[i] += SOLVE; this.score(i, SOLVE); this.onEvent('cash'); this.line('spinwon', { a: i }); } else { this.onEvent('wrong'); this.line('spinnone'); } this.go('spinEnd', 9500); },
  // time is up: the letters come by themselves, and the first one to type it wins
  toRace() { const P = this.S.spin, H = this.shuffle(this.hidden()); this.S.clock = 0; P.race = true; P.wedge = null; P.order = H; P.lock = [0, 0, 0, 0]; P.guess = ''; this.quiet(); this.onEvent('light'); this.go('spinRace', 3500 + H.length * FLIP + 6000); },
  flips() { const S = this.S, P = S.spin; if (S.phase !== 'spinRace') return; const n = Math.floor((this.now - (S.until - S.len) - 3500) / FLIP) + 1; if (P.order.length && n > 0 && P.start !== S.n) { P.start = S.n; P.flip = 0; } if (P.start === S.n && P.flip < n && P.order.length > 1) { P.flip++; P.got.push(P.order.shift()); this.onEvent('letter', 1); this.changed(); } },
  on_spinRace(i, m) { const P = this.S.spin, me = this.by ?? 2; if (m.k !== 'guess' || this.now < P.lock[me]) return; const t = String(m.t ?? '').slice(0, 50); if (!t.trim()) return; if (this.judgeGuess(t, P.text.toLowerCase()) === 2) return this.solved_(i); P.lock[me] = this.now + 1500; P.guess = t; P.bad = i; this.onEvent('wrong', i); this.changed(); },
  end_spinRace() { this.solved_(null); },
  end_spinEnd() { this.afterBonus(); },

  spinView(i, v, who, mate) { const S = this.S, P = S.spin, mine = P && i === P.who && !(this.bot && i === 0 && P.by !== who), name = P ? this.bot && P.who === 0 ? S.folks[P.by ?? this.humans[0]].name : S.players[P.who].name : ''; switch (S.phase) {
    case 'spinIntro': return { ...v, screen: 'skip', did: S.folks[who].skip === S.n, text: 'The Big Spin: answer, spin, pick a letter' };
    case 'spinAsk': return mine ? { ...v, screen: 'spinask', q: S.q.q, cat: 'Right: you get to spin', opts: S.q.opts, off: [] } : { ...v, text: `${name} has a question` };
    case 'spinReady': return mine ? { ...v, screen: 'spinner' } : { ...v, text: `${name} gets to spin` };
    case 'spinWheel': return { ...v, text: 'Look at the wheel' };
    case 'spinMiss': return { ...v, text: mine ? { wrong: 'Wrong', late: 'Too slow', lose: 'You lose your turn', slime: 'Slimed! Your points from this round are gone', letter: `No ${P.last}`, guess: 'That is not it' }[P.why] : i !== P.who ? 'Your turn is next' : 'Now it is his turn', good: !mine };
    case 'spinLetter': return mine ? { ...v, screen: 'letters', mask: this.mask(), off: [...P.got, ...P.tries], pay: P.pay } : { ...v, text: `${name} picks a letter` };
    case 'spinShow': return { ...v, text: mine ? `${P.hits} time${P.hits > 1 ? 's' : ''} ${P.last}: ${P.hits * P.pay} points` : `${P.hits} time${P.hits > 1 ? 's' : ''} ${P.last}`, good: mine };
    case 'spinSolve': return mine ? { ...v, screen: 'solve', mask: this.mask(), kind: P.kind, race: false, bad: '' } : { ...v, text: `${name} wants to solve it` };
    case 'spinRace': return { ...v, screen: 'solve', mask: this.mask(), kind: P.kind, race: true, bad: P.bad === i ? P.guess : '' };
    case 'spinEnd': return { ...v, text: P.won === i ? `You solved it! ${SOLVE.toLocaleString('en-US')} points` : P.won === null ? 'Nobody got it' : `${S.players[P.won].name} solved it`, good: P.won === i }; } return null; },

  // Jax likes the letters he has heard of. He solves when enough of it is there
  spinJax(at, pick) { const S = this.S, P = S.spin, L = S.level; if (!S.phase.startsWith('spin')) return; const all = az(P.text).length, left = this.hidden().length, sees = left / all < [.16, .3, .45][L]; if (S.phase === 'spinRace') { const n = Math.max(0, left - Math.floor(all * [.1, .24, .4][L])); return at(3500 + n * FLIP + this.between([1500, 6000]), { k: 'guess', t: P.text }); } if (P.who !== 1) return;
    switch (S.phase) { case 'spinAsk': at(this.between([2600, 7500]), sees && this.rand() < [.25, .5, .8][L] ? { k: 'solve' } : { k: 'answer', o: pick(this.knows(S.q, .06)) }); break; case 'spinReady': at(1500, { k: 'spin' }); break;
      case 'spinLetter': { const free = [...OFTEN].filter(c => !P.got.includes(c) && !P.tries.includes(c)), in_ = free.filter(c => P.text.includes(c)); at(this.between([2500, 6000]), { k: 'letter', c: in_.length && this.rand() < [.15, .35, .6][L] ? this.one(in_) : free[Math.floor(this.rand() ** 2 * Math.min(free.length, [12, 8, 5][L]))] }); break; }
      case 'spinSolve': at(this.between([3500, 8000]), { k: 'guess', t: this.rand() < [.7, .85, .95][L] ? P.text : 'squirrel' }); } },
};
