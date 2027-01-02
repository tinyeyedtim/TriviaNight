// Build your own show: any games, in any order, the same one twice if you like. Every game is worth one trophy. Added to the Show in game.js. Nothing here draws.
import { BONUS, MINIS, TRIVIA, MINUTES } from './bonus.js';
export const MAX = 10, MAIN = ['board', 'doodle', 'death'], QUIZ = [...MAIN, ...TRIVIA], ALL = [...QUIZ, ...MINIS];
export const TITLE = { board: 'The Board', doodle: 'Doodle Duel', death: 'Sudden Death', street: 'Black Dog Board Game', ...BONUS }, MINS = { board: 7, doodle: 7, death: 4, ...MINUTES };
export const length = L => L.reduce((s, g) => s + MINS[g], 0) + Math.ceil(L.length / 5);
// these pick their questions from the channels
export const CHANNELS = ['board', 'doodle', 'death', 'offer', 'bomb', 'spin'];
const clean = L => (Array.isArray(L) ? L : []).filter(g => ALL.includes(g)).slice(0, MAX);
export const Own = {
  toBuild(fill) { const S = this.S; S.own = true; S.plan = clean(S.plan); if (fill) this.fill(fill); this.line('build'); this.go('build', 0); },
  // five games at once. They show up in the list, so you can still change them
  fill(k) { const S = this.S, mix = L => this.shuffle(L).slice(0, 5); if (k === 'mini') S.plan = mix(MINIS); else if (k === 'quiz') S.plan = this.ordered(mix(QUIZ)); else if (k === 'mix') S.plan = this.ordered([...this.shuffle(QUIZ).slice(0, 2), ...this.shuffle(MINIS).slice(0, 3)]); },
  // Sudden Death is a good last one
  ordered(L) { L = this.shuffle(L); return L.includes('death') ? [...L.filter(g => g !== 'death'), 'death'] : L; },
  on_build(i, m) { const S = this.S; if (m.k === 'add') { if (!ALL.includes(m.g) || S.plan.length >= MAX) return; S.plan = [...S.plan, m.g]; } else if (m.k === 'drop') { if (!Number.isInteger(m.at) || S.plan[m.at] !== m.g) return; S.plan = S.plan.filter((_, k) => k !== m.at); } else if (m.k === 'fill' && ['mini', 'quiz', 'mix'].includes(m.f)) this.fill(m.f); else if (m.k === 'clear') S.plan = []; else if (m.k === 'built') { if (!S.plan.length) return; this.onEvent('click'); S.folks.forEach(p => { if (p) p.done = false; }); if (!S.plan.some(g => CHANNELS.includes(g))) return this.opening(); this.line('guide'); return this.go('guide', 0); } else return; this.onEvent('click'); this.changed(); },
  // ---- one game after the other. Each one starts at zero, like when you play it by itself
  startOwn() { const S = this.S; S.at = 0; S.cups = [0, 0]; S.won = []; S.last = false; this.nextOwn(); },
  nextOwn() { const S = this.S; S.game = S.plan[S.at]; this.zero(); if (S.game === 'board') { this.build(); S.shown = S.board.flatMap(c => c.cells); } this.startGame(); },
  zero() { const S = this.S; S.clock = 0; S.tries = 0; S.loser = null; S.q = null; S.split = false; S.tans = [null, null]; S.players.forEach(p => { Object.assign(p, { score: 0, pie: [], streak: 0, ans: null, num: null }); delete p.lives; delete p.max; }); },
  toCup(w) { const S = this.S; S.clock = 0; S.cups[w]++; S.won.push({ g: S.game, w, s: S.players.map(p => p.score) }); this.noteGame(S.game, w); this.onEvent('cash'); this.line('cup', { a: w }); this.go('cup', 9000); },
  end_cup() { const S = this.S, [a, b] = S.cups; if (++S.at < S.plan.length) return this.nextOwn(); this.zero(); S.last = true; if (a === b) return this.toClosest(); this.slime(a < b ? 0 : 1); },
  // ---- the record. Who was on which side, and who won. tv.js keeps it
  sides() { const S = this.S, f = h => S.folks[h].name; return S.play === 'versus' ? S.players.map(p => [p.name]) : S.play === 'teams' ? [0, 1].map(s => this.crewOf(s).map(f)) : [this.humans.map(f), [S.duo ? '~dogs' : '~jax']]; },
  noteGame(g, w) { const [a, b] = this.sides(); this.onEvent('record', { g, a, b, w, ...(this.bot ? { l: this.S.level } : {}) }); },
  // in the full show every round has a winner too: whoever made the most points in it
  closeRound(next) { const S = this.S; if (S.game !== 'show') return; const now = S.players.map(p => p.score), [a, b] = now.map((v, i) => v - (S.base?.[i] ?? 0)); if (S.round && a !== b) this.noteGame(S.round, a > b ? 0 : 1); S.base = now; S.round = next; },
  ownView(i, v, who) { const S = this.S; if (S.phase === 'build') return { ...v, key: 'build', screen: 'build', left: 0, plan: S.plan }; if (S.phase === 'cup') { const w = S.won.at(-1).w, n = S.plan[S.at + 1]; return { ...v, screen: 'skip', did: S.folks[who].skip === S.n, text: `${w === i ? 'The trophy is yours!' : `${S.players[w].name} ${this.manyOf(w) ? 'get' : 'gets'} the trophy.`} ${n ? `Next: ${TITLE[n]}` : 'That was the last game'}`, good: w === i }; } return null; },
  manyOf(i) { return !!(this.S.players[i]?.bot && this.S.duo); },
};
