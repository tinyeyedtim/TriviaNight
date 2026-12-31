// The bonus rounds: Jax's Offer and Emoji Plot. Added to the Show in game.js. Nothing here draws.
import { PUZZLES } from './puzzles.js';
export const CASES = [1, 5, 10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1250, 1500, 2000, 2500];
export const PLOT = [500, 400, 300, 200, 100], BONUS = { offer: "Jax's Offer", emoji: 'Emoji Plot' };
const plotId = p => 'plot/' + p.names[0];
// the letters that help at the very end: the first one of every word, and a line for each of the others
export const clue = t => t.split(' ').map(w => { let first = true; return [...w].map(c => { if (!/[\p{L}\p{N}]/u.test(c)) return c; if (first) { first = false; return c.toUpperCase(); } return '_'; }).join(' '); }).join('   ');
export const Bonus = {
  // ---- choosing one. "Surprise us" never gives the same one twice in a row, and leaves out Emoji Plot when the new puzzles are gone
  plotsLeft() { return PUZZLES.filter(p => !this.used.has(plotId(p))).length; },
  bonusPick() { const last = this.said._bonus, L = Object.keys(BONUS).filter(k => k !== 'emoji' || this.plotsLeft() >= 5), M = L.filter(k => k !== last); return this.one(M.length ? M : L); },
  toBonus(k) { this.said._bonus = k; this.S.clock = 0; k === 'emoji' ? this.toPlot() : this.toOffer(); },
  afterBonus() { this.S.game === 'show' ? this.toDeath() : this.finish(); },

  // ---- Jax's Offer: 18 cases, eight questions, four calls
  toOffer() { this.S.offer = { vals: this.shuffle(CASES), open: [], mine: [null, null], heat: [0, 0], sold: [null, null], bid: [null, null], said: [null, null], pick: [null, null], last: [], k: 0, call: 0 }; this.line('offer'); this.go('offerIntro', 14000); },
  end_offerIntro() { this.quiet(); this.go('offerPick', 15000); },
  freeCases() { const O = this.S.offer; return CASES.map((_, c) => c).filter(c => !O.open.includes(c) && !O.mine.includes(c) && !O.pick.includes(c)); },
  on_offerPick(i, m) { const O = this.S.offer; if (m.k !== 'case' || O.mine[i] !== null || !this.freeCases().includes(m.c)) return; O.mine[i] = m.c; this.onEvent('lock'); if (O.mine.every(c => c !== null)) this.end(); else this.changed(); },
  end_offerPick() { const O = this.S.offer; for (const i of [0, 1]) if (O.mine[i] === null) O.mine[i] = this.one(this.freeCases()); this.askOffer(); },
  askOffer() { const S = this.S, O = S.offer; if (O.k >= 8 || O.sold.every(v => v !== null)) return this.settle(); O.k++; const q = this.nextQ(); S.players.forEach(p => { p.ans = null; }); this.quiet(); this.go('offerRead', this.readTime(q.q), { q: { ...q, opts: this.shuffle(q.opts) } }); },
  end_offerRead() { this.onEvent('light'); this.go('offerAnswer', 12000); },
  on_offerAnswer(i, m) { this.on_deathAnswer(i, m); },
  end_offerAnswer() { const S = this.S, O = S.offer, ok = S.players.map(p => p.ans !== null && S.q.opts[p.ans] === S.q.right); S.players.forEach((p, i) => { p.ok = ok[i]; if (O.sold[i] !== null) { if (ok[i]) this.score(i, 100); } else O.heat[i] += ok[i] ? 1 : -1; }); this.onEvent(ok[0] || ok[1] ? 'right' : 'wrong'); this.go('offerReveal', 4000); },
  end_offerReveal() { this.S.offer.pick = [null, null]; this.go('offerOpen', 10000); },
  on_offerOpen(i, m) { const O = this.S.offer; if (m.k !== 'case' || O.pick[i] !== null || !this.freeCases().includes(m.c)) return; O.pick[i] = m.c; this.onEvent('lock'); if (O.pick.every(c => c !== null)) this.end(); else this.changed(); },
  end_offerOpen() { const O = this.S.offer; for (const i of [0, 1]) if (O.pick[i] === null) O.pick[i] = this.one(this.freeCases()); O.last = O.pick; O.open.push(...O.pick); O.pick = [null, null]; const v = O.last.map(c => O.vals[c]), big = v[0] >= v[1] ? 0 : 1; this.onEvent('open', Math.max(...v) >= 1000 ? 1 : 0); if (v[big] >= 1500) this.line('bigcase', { a: big, v: v[big].toLocaleString('en-US') }); else if (v[big] <= 100) this.line('smallcase'); else this.quiet(); this.go('offerShow', 4200); },
  end_offerShow() { const O = this.S.offer; O.k % 2 ? this.askOffer() : this.toCall(); },
  // what is left on average, times how well you answered. Eight out of eight gets more than a fair price
  bid(i) { const O = this.S.offer, L = O.vals.filter((_, c) => !O.open.includes(c)), mean = L.reduce((a, b) => a + b, 0) / L.length; return Math.max(10, Math.round(mean * Math.max(.25, Math.min(1.25, .4 + .12 * (O.call - 1) + .05 * O.heat[i])) / 10) * 10); },
  toCall() { const O = this.S.offer; O.call++; O.bid = [0, 1].map(i => O.sold[i] === null ? this.bid(i) : null); O.said = [null, null]; this.line('call'); this.onEvent('ring'); this.go('offerCall', 18000); },
  on_offerCall(i, m) { const O = this.S.offer; if (m.k !== 'deal' || O.bid[i] === null || O.said[i] !== null) return; O.said[i] = m.yes === true; this.onEvent('lock'); if (O.bid.every((b, k) => b === null || O.said[k] !== null)) this.end(); else this.changed(); },
  end_offerCall() { const O = this.S.offer, yes = [0, 1].filter(i => O.bid[i] !== null && O.said[i]), no = [0, 1].filter(i => O.bid[i] !== null && !O.said[i]); for (const i of yes) O.sold[i] = O.bid[i]; this.onEvent(yes.length ? 'cash' : 'nobody'); if (yes.length) this.line('deal', { a: yes[0] }); else this.line('nodeal', { a: no[0] }); this.go('offerHang', 4500); },
  end_offerHang() { this.askOffer(); },
  settle() { const S = this.S, O = S.offer; O.got = [0, 1].map(i => O.sold[i] ?? O.vals[O.mine[i]]); [0, 1].forEach(i => this.score(i, O.got[i])); const gap = i => O.vals[O.mine[i]] - O.got[i], sold = [0, 1].filter(i => O.sold[i] !== null).sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))), kept = [0, 1].filter(i => O.sold[i] === null).sort((a, b) => O.got[a] - O.got[b]); this.onEvent('open', Math.max(...O.got) >= 1000 ? 1 : 0);
    if (kept.length && O.got[kept[0]] <= 100) this.line('keptbad', { a: kept[0], v: O.got[kept[0]] }); else if (sold.length && gap(sold[0]) > 300) this.line('soldbad', { a: sold[0] }); else if (sold.length) this.line('soldgood', { a: sold[0] }); else this.line('keptgood', { a: kept.at(-1) }); this.go('offerEnd', 11000); },
  end_offerEnd() { this.afterBonus(); },

  // ---- Emoji Plot: five of them, four emojis each, then some letters
  toPlot() { const S = this.S, on = new Set(S.topics.map(q => q.t)), ids = PUZZLES.map((_, k) => k), f = ids.filter(k => !this.used.has(plotId(PUZZLES[k]))), age = [...this.used], old = ids.filter(k => !f.includes(k)).sort((a, b) => age.indexOf(plotId(PUZZLES[a])) - age.indexOf(plotId(PUZZLES[b]))), mine = this.shuffle(f.filter(k => on.has(PUZZLES[k].t))).slice(0, 3), rest = this.shuffle(f.filter(k => !mine.includes(k)));
    S.plot = { list: this.shuffle([...mine, ...rest, ...old].slice(0, 5)), k: -1, shown: 0, lock: [false, false], guesses: [], won: null, got: [0, 0] }; this.line('plot'); this.go('plotIntro', 13000); },
  end_plotIntro() { this.nextPlot(); },
  nextPlot() { const E = this.S.plot; if (++E.k >= E.list.length) return this.afterBonus(); this.use(plotId(PUZZLES[E.list[E.k]])); Object.assign(E, { shown: 1, lock: [false, false], guesses: [], won: null }); this.quiet(); this.onEvent('pick'); this.go('plotShow', 9000); },
  end_plotShow() { const E = this.S.plot; if (E.shown >= 5) { this.onEvent('nobody'); this.line('plotmiss'); return this.go('plotReveal', 5500); } E.shown++; E.lock = [false, false]; this.onEvent('light'); this.go('plotShow', E.shown === 5 ? 15000 : 9000); },
  on_plotShow(i, m) { const E = this.S.plot, P = PUZZLES[E.list[E.k]], t = String(m.t || '').trim().slice(0, 40); if (m.k !== 'guess' || !t || E.lock[i]) return; const r = this.judgeGuess(t, P.names.join('|')); E.guesses.push({ t, by: i, r });
    if (r === 2) { const v = PLOT[E.shown - 1]; E.won = i; E.gain = v; E.got[i]++; this.score(i, v); this.onEvent('right', i); this.line(E.shown === 1 ? 'plotfast' : 'plotright', { a: i, t: `"${P.names[0]}"` }); return this.go('plotReveal', 5500); }
    if (r === 1) { this.onEvent('guess'); return this.changed(); } E.lock[i] = true; this.onEvent('wrong', i); if (E.lock[0] && E.lock[1]) return this.end(); this.changed(); },
  end_plotReveal() { this.nextPlot(); },
  puzzle() { const E = this.S.plot; return E && E.k >= 0 ? PUZZLES[E.list[Math.min(E.k, E.list.length - 1)]] : null; },

  // ---- what a phone may see of it. Never what is in a case, and never the other one's offer
  bonusView(i, v) { const S = this.S, O = S.offer, E = S.plot, o = S.players[1 - i], p = S.players[i];
    const cases = () => CASES.map((_, c) => O.open.includes(c) ? 'x' : c === O.mine[i] ? 'me' : c === O.mine[1 - i] ? 'you' : O.pick.includes(c) ? 'x' : '');
    switch (S.phase) {
      case 'offerIntro': return { ...v, screen: 'skip', did: p.skip === S.n, text: "Jax's Offer: keep your case, or sell it" };
      case 'plotIntro': return { ...v, screen: 'skip', did: p.skip === S.n, text: 'Emoji Plot: first to type it wins' };
      case 'offerPick': return O.mine[i] === null ? { ...v, screen: 'cases', cases: cases(), text: 'Pick a case to keep. You will not see inside.' } : { ...v, text: `Number ${O.mine[i] + 1} is yours` };
      case 'offerOpen': return O.pick[i] === null ? { ...v, screen: 'cases', cases: cases(), text: 'Pick a case to open. Hope it is a small one.' } : { ...v, text: `Opening number ${O.pick[i] + 1}` };
      case 'offerRead': return { ...v, text: 'Read the question on the TV' };
      case 'offerAnswer': return { ...v, screen: 'answer', q: S.q.q, cat: S.q.cat, opts: S.q.opts, off: [], mine: p.ans };
      case 'offerReveal': return { ...v, good: p.ok, text: O.sold[i] !== null ? p.ok ? 'Right! 100 points' : 'Not that one' : p.ok ? 'Right! Jax will offer more' : 'Jax will offer less' };
      case 'offerCall': return O.bid[i] === null ? { ...v, text: `Jax is talking to ${o.name}` } : O.said[i] !== null ? { ...v, text: O.said[i] ? 'You took the deal' : 'You kept your case' } : { ...v, screen: 'offer', bid: O.bid[i], num: O.mine[i] + 1, last: O.call === 4, high: O.vals.filter((_, c) => !O.open.includes(c)).reduce((a, b) => Math.max(a, b)), small: O.vals.filter((_, c) => !O.open.includes(c)).reduce((a, b) => Math.min(a, b)) };
      case 'offerEnd': return { ...v, text: `You got ${O.got[i].toLocaleString('en-US')} points` };
      case 'plotShow': { const P = this.puzzle(); return { ...v, key: 'plot' + E.k, screen: 'plot', type: P.type, emo: P.e.slice(0, E.shown), clue: E.shown > 4 ? clue(P.names[0]) : '', worth: PLOT[E.shown - 1], lock: E.lock[i], shown: E.shown, guesses: E.guesses.filter(g => g.by === i).slice(-3).map(g => ({ t: g.t, close: g.r === 1 })) }; }
      case 'plotReveal': return { ...v, text: E.won === i ? `You got it! ${E.gain} points` : E.won === null ? 'Nobody got it' : `${o.name} got it first`, good: E.won === i ? true : undefined };
      default: return null; } } };
