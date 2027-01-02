// The bonus rounds: Jax's Offer and Emoji Plot. Added to the Show in game.js. Nothing here draws.
import { PUZZLES } from './puzzles.js';
export const CASES = [1, 5, 10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1250, 1500, 2000, 2500];
export const PLOT = [500, 400, 300, 200, 100], BONUS = { offer: "Jax's Offer", emoji: 'Emoji Plot', bomb: 'Slime Bomb', order: 'Put It in Order', higher: 'Higher or Lower', map: 'Where the Heck Are We?', spin: 'The Big Spin', wave: 'Brain Waves', hue: 'Name That Color', ships: 'Sink the Boats', goof: 'Who Is That Goof?', golf: 'Mini Golf', curl: 'Curling', air: 'Air Hockey', pong: 'Ping Pong', hockey: 'Hockey Like It’s 1994', uhoh: 'Uh-Oh!', liar: 'Liar’s Dice', roll: 'Roll Over!', hunt: 'Word Hunt', partner: 'Know Your Partner', bowl: 'Bowling', tower: 'Tipsy Tower', zoom: 'Zoom Out', bone: 'Who Took the Bone?' };
// the ones without trivia have their own list, and their own surprise
export const MINIS = ['wave', 'hue', 'ships', 'goof', 'golf', 'curl', 'air', 'pong', 'hockey', 'uhoh', 'liar', 'roll', 'hunt', 'partner', 'bowl', 'tower', 'zoom', 'bone'], TRIVIA = Object.keys(BONUS).filter(k => !MINIS.includes(k));
// about how long each one takes. A surprise counts as four
export const MINUTES = { offer: 6, emoji: 3, bomb: 3, order: 4, higher: 3, map: 4, spin: 6, wave: 4, hue: 5, ships: 5, goof: 4, golf: 5, curl: 4, air: 3, pong: 3, hockey: 3, uhoh: 5, liar: 5, roll: 4, hunt: 4, partner: 5, bowl: 5, tower: 5, zoom: 3, bone: 9 }, minutes = L => L.reduce((s, b) => s + (MINUTES[b] || 4), 0);
const S_name = (s, k) => s.S.play === 'team' ? s.S.folks[k].name : s.S.players[0].name;
const plotId = p => 'plot/' + p.names[0];
// the letters that help at the very end: the first one of every word, and a line for each of the others
export const clue = t => t.split(' ').map(w => { let first = true; return [...w].map(c => { if (!/[\p{L}\p{N}]/u.test(c)) return c; if (first) { first = false; return c.toUpperCase(); } return '_'; }).join(' '); }).join('   ');
export const Bonus = {
  // ---- choosing one. "Surprise us" never gives the same one twice in a row, and leaves out Emoji Plot when the new puzzles are gone
  plotsLeft() { return PUZZLES.filter(p => !this.used.has(plotId(p))).length; },
  // The Big Spin stays special: a surprise is not often that one
  bonusPick(off = []) { const last = this.said._bonus, rare = this.rand() < .6, L = TRIVIA.filter(k => !off.includes(k)).filter((k, _, A) => A.length === 1 || k !== 'emoji' || this.plotsLeft() >= 5), M0 = L.filter(k => k !== last), M1 = M0.filter(k => k !== 'spin' || !rare), M = M1.length ? M1 : M0; return this.one(M.length ? M : L); },
  miniPick(off = []) { const L = MINIS.filter(k => !off.includes(k)), M = L.filter(k => k !== this.said._mini), k = this.one(M.length ? M : L); this.said._mini = k; return k; },
  toBonus(k) { this.said._bonus = k; this.S.clock = 0; k === 'emoji' ? this.toPlot() : k === 'offer' ? this.toOffer() : this['to_' + k](); },
  afterBonus() { if (this.S.sub) return this.streetBack(); this.S.game === 'show' ? this.nextBonus() : this.finish(); },
  nextBonus() { const S = this.S, b = this.bonuses[S.bonusAt || 0]; S.bonusAt = (S.bonusAt || 0) + 1; if (b) this.closeRound(b); b ? this.toBonus(b) : this.toDeath(); },

  // ---- Jax's Offer: 18 cases, eight questions, four calls
  toOffer() { this.S.offer = { vals: this.shuffle(CASES), open: [], mine: [null, null], heat: [0, 0], sold: [null, null], bid: [null, null], said: [null, null], pick: [null, null], last: [], k: 0, call: 0 }; this.line('offer'); this.go('offerIntro', 14000); },
  end_offerIntro() { this.quiet(); this.go('offerPick', 15000); },
  owners() { return this.bot ? [0] : [0, 1]; },
  freeCases() { const O = this.S.offer; return CASES.map((_, c) => c).filter(c => !O.open.includes(c) && !O.mine.includes(c) && !O.pick.includes(c)); },
  on_offerPick(i, m) { const O = this.S.offer; if (m.k !== 'case' || O.mine[i] !== null || !this.freeCases().includes(m.c)) return; O.mine[i] = m.c; this.onEvent('lock'); if (this.owners().every(k => O.mine[k] !== null)) this.end(); else this.changed(); },
  end_offerPick() { const O = this.S.offer; for (const i of this.owners()) if (O.mine[i] === null) O.mine[i] = this.one(this.freeCases()); this.askOffer(); },
  askOffer() { const S = this.S, O = S.offer; if (O.k >= 8 || this.owners().every(k => O.sold[k] !== null)) return this.settle(); O.k++; const q = this.nextQ(); S.tans = [null, null]; S.split = false; S.players.forEach(p => { p.ans = null; }); this.quiet(); this.go('offerRead', this.readTime(q.q), { q: { ...q, opts: this.shuffle(q.opts) } }); },
  end_offerRead() { this.onEvent('light'); this.go('offerAnswer', 12000); },
  on_offerAnswer(i, m) { this.on_deathAnswer(i, m); },
  end_offerAnswer() { const S = this.S, O = S.offer; if (this.bot && S.players[0].ans === null) S.players[0].ans = this.final(); const ok = S.players.map(p => p.ans !== null && S.q.opts[p.ans] === S.q.right); S.players.forEach((p, i) => { p.ok = ok[i]; if (this.bot && i) { if (!ok[0]) this.score(1, 100); } else if (O.sold[i] !== null) { if (ok[i]) this.score(i, 100); } else O.heat[i] += ok[i] ? 1 : -1; }); this.onEvent(ok[0] || ok[1] ? 'right' : 'wrong'); this.go('offerReveal', 4000); },
  end_offerReveal() { this.S.offer.pick = [null, null]; this.go('offerOpen', 10000); },
  on_offerOpen(i, m) { const O = this.S.offer; if (this.S.play === 'team') i = this.by; if (this.S.play === 'solo') i = O.pick[0] === null ? 0 : 1; if (m.k !== 'case' || O.pick[i] !== null || !this.freeCases().includes(m.c)) return; O.pick[i] = m.c; this.onEvent('lock'); if (O.pick.every(c => c !== null)) this.end(); else this.changed(); },
  end_offerOpen() { const O = this.S.offer; for (const i of [0, 1]) if (O.pick[i] === null) O.pick[i] = this.one(this.freeCases()); O.last = O.pick; O.open.push(...O.pick); O.pick = [null, null]; const v = O.last.map(c => O.vals[c]), big = v[0] >= v[1] ? 0 : 1; this.onEvent('open', Math.max(...v) >= 1000 ? 1 : 0); if (v[big] >= 1500) this.line('bigcase', { a: this.bot ? S_name(this, big) : big, v: v[big].toLocaleString('en-US') }); else if (v[big] <= 100) this.line('smallcase'); else this.quiet(); this.go('offerShow', 4200); },
  end_offerShow() { const O = this.S.offer; O.k % 2 ? this.askOffer() : this.toCall(); },
  // what is left on average, times how well you answered. Eight out of eight gets more than a fair price
  bid(i) { const O = this.S.offer, L = O.vals.filter((_, c) => !O.open.includes(c)), mean = L.reduce((a, b) => a + b, 0) / L.length; return Math.max(10, Math.round(mean * Math.max(.25, Math.min(1.25, .4 + .12 * (O.call - 1) + .05 * O.heat[i])) / 10) * 10); },
  toCall() { const O = this.S.offer; O.call++; this.S.tans = [null, null]; this.S.split = false; O.bid = [0, 1].map(i => O.sold[i] === null && this.owners().includes(i) ? this.bid(i) : null); O.said = [null, null]; this.line('call'); this.onEvent('ring'); this.go('offerCall', 18000); },
  on_offerCall(i, m) { const O = this.S.offer; if (m.k !== 'deal' || O.bid[i] === null || O.said[i] !== null) return; if (this.bot) { const r = this.agree(m.yes === true ? 1 : 0); if (r === null) return; O.said[i] = r === 1; } else O.said[i] = m.yes === true; this.onEvent('lock'); if (O.bid.every((b, k) => b === null || O.said[k] !== null)) this.end(); else this.changed(); },
  end_offerCall() { const O = this.S.offer; if (this.bot && O.said[0] === null) O.said[0] = this.final() === 1; const yes = [0, 1].filter(i => O.bid[i] !== null && O.said[i]), no = [0, 1].filter(i => O.bid[i] !== null && !O.said[i]); for (const i of yes) O.sold[i] = O.bid[i]; this.onEvent(yes.length ? 'cash' : 'nobody'); if (yes.length) this.line('deal', { a: yes[0] }); else this.line('nodeal', { a: no[0] }); this.go('offerHang', 4500); },
  end_offerHang() { this.askOffer(); },
  settle() { const S = this.S, O = S.offer; O.got = [0, 1].map(i => this.bot && i ? O.sold[0] === null ? 0 : Math.max(0, O.vals[O.mine[0]] - O.sold[0]) : O.sold[i] ?? O.vals[O.mine[i]]); [0, 1].forEach(i => this.score(i, O.got[i])); const gap = i => O.vals[O.mine[i]] - O.got[i], sold = this.owners().filter(i => O.sold[i] !== null).sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))), kept = this.owners().filter(i => O.sold[i] === null).sort((a, b) => O.got[a] - O.got[b]); this.onEvent('open', Math.max(...O.got) >= 1000 ? 1 : 0);
    if (kept.length && O.got[kept[0]] <= 100) this.line('keptbad', { a: kept[0], v: O.got[kept[0]] }); else if (sold.length && gap(sold[0]) > 300) this.line('soldbad', { a: sold[0] }); else if (sold.length) this.line('soldgood', { a: sold[0] }); else this.line('keptgood', { a: kept.at(-1) }); this.go('offerEnd', 11000); },
  end_offerEnd() { this.afterBonus(); },

  // ---- Emoji Plot: five of them, four emojis each, then some letters
  toPlot() { const S = this.S, on = new Set(S.topics.map(q => q.t)), ids = PUZZLES.map((_, k) => k), f = ids.filter(k => !this.used.has(plotId(PUZZLES[k]))), age = [...this.used], old = ids.filter(k => !f.includes(k)).sort((a, b) => age.indexOf(plotId(PUZZLES[a])) - age.indexOf(plotId(PUZZLES[b]))), mine = this.shuffle(f.filter(k => on.has(PUZZLES[k].t))).slice(0, 3), rest = this.shuffle(f.filter(k => !mine.includes(k)));
    S.plot = { list: this.shuffle([...mine, ...rest, ...old].slice(0, 5)), k: -1, shown: 0, lock: [false, false, false], guesses: [], won: null, got: [0, 0] }; this.line('plot'); this.go('plotIntro', 13000); },
  end_plotIntro() { this.nextPlot(); },
  nextPlot() { const E = this.S.plot; if (++E.k >= E.list.length) return this.afterBonus(); this.use(plotId(PUZZLES[E.list[E.k]])); Object.assign(E, { shown: 1, botStep: this.bot ? this.plotStep() : 0, lock: [false, false, false], guesses: [], won: null }); this.quiet(); this.onEvent('pick'); this.go('plotShow', 9000); },
  end_plotShow() { const E = this.S.plot; if (E.shown >= 5) { this.onEvent('nobody'); this.line('plotmiss'); return this.go('plotReveal', 5500); } E.shown++; E.lock = [false, false, false]; this.onEvent('light'); this.go('plotShow', E.shown === 5 ? 15000 : 9000); },
  on_plotShow(i, m) { const E = this.S.plot, P = PUZZLES[E.list[E.k]], t = String(m.t || '').trim().slice(0, 40), seat = this.bot ? this.by ?? 2 : i; if (m.k !== 'guess' || !t || E.lock[seat]) return; const r = this.judgeGuess(t, P.names.join('|')); E.guesses.push({ t, by: i, seat, r });
    if (r === 2) { const v = PLOT[E.shown - 1]; E.won = i; E.gain = v; E.got[i]++; this.score(i, v); this.onEvent('right', i); this.line(E.shown === 1 ? 'plotfast' : 'plotright', { a: i, t: `"${P.names[0]}"` }); return this.go('plotReveal', 5500); }
    if (r === 1) { this.onEvent('guess'); return this.changed(); } E.lock[seat] = true; this.onEvent('wrong', i); if ((this.bot ? [...this.humans, 2] : [0, 1]).every(k => E.lock[k])) return this.end(); this.changed(); },
  end_plotReveal() { this.nextPlot(); },
  puzzle() { const E = this.S.plot; return E && E.k >= 0 ? PUZZLES[E.list[Math.min(E.k, E.list.length - 1)]] : null; },

  // ---- what a phone may see of it. Never what is in a case, and never the other one's offer
  bonusView(i, v, who, mate) { const S = this.S, O = S.offer, E = S.plot, o = S.players[1 - i], p = S.players[i], skipped = S.folks[who].skip === S.n, seat = this.bot ? who : i, mine = S.play === 'team' ? who : i;
    const cases = () => CASES.map((_, c) => O.open.includes(c) ? 'x' : c === O.mine[i] ? 'me' : c === O.mine[1 - i] ? 'you' : O.pick.includes(c) ? 'x' : '');
    switch (S.phase) {
      case 'offerIntro': return { ...v, screen: 'skip', did: skipped, text: "Jax's Offer: keep your case, or sell it" };
      case 'plotIntro': return { ...v, screen: 'skip', did: skipped, text: 'Emoji Plot: first to type it wins' };
      case 'offerPick': return O.mine[i] === null ? { ...v, screen: 'cases', cases: cases(), text: 'Pick a case to keep. You will not see inside.' } : { ...v, text: `Number ${O.mine[i] + 1} is yours` };
      case 'offerOpen': return (S.play === 'solo' ? O.pick[1] : O.pick[mine]) === null ? { ...v, screen: 'cases', cases: cases(), text: S.play === 'solo' ? 'Pick two cases to open. Hope for small ones.' : 'Pick a case to open. Hope it is a small one.' } : { ...v, text: `Opening number ${O.pick[mine] + 1}` };
      case 'offerRead': return { ...v, text: 'Read the question on the TV' };
      case 'offerAnswer': if (this.bot) return this.teamAnswer(v, who, mate); return { ...v, screen: 'answer', q: S.q.q, cat: S.q.cat, opts: S.q.opts, off: [], mine: p.ans };
      case 'offerReveal': return { ...v, good: p.ok, text: O.sold[i] !== null ? p.ok ? 'Right! 100 points' : 'Not that one' : p.ok ? 'Right! Jax will offer more' : 'Jax will offer less' };
      case 'offerCall': if (S.play === 'team' && O.said[i] === null && !S.split && S.tans[who] !== null) return { ...v, text: `Waiting for ${mate.name}` }; if (S.play === 'team' && S.split) v = { ...v, key: v.key + 'split' + S.tans, mine: S.tans[who], theirs: S.tans[1 - who] }; return O.bid[i] === null ? { ...v, text: `Jax is talking to ${o.name}` } : O.said[i] !== null ? { ...v, text: O.said[i] ? 'You took the deal' : 'You kept your case' } : { ...v, screen: 'offer', bid: O.bid[i], num: O.mine[i] + 1, last: O.call === 4, high: O.vals.filter((_, c) => !O.open.includes(c)).reduce((a, b) => Math.max(a, b)), small: O.vals.filter((_, c) => !O.open.includes(c)).reduce((a, b) => Math.min(a, b)) };
      case 'offerEnd': return { ...v, text: `You got ${O.got[i].toLocaleString('en-US')} points` };
      case 'plotShow': { const P = this.puzzle(); return { ...v, key: 'plot' + E.k, screen: 'plot', type: P.type, emo: P.e.slice(0, E.shown), clue: E.shown > 4 ? clue(P.names[0]) : '', worth: PLOT[E.shown - 1], lock: E.lock[seat], shown: E.shown, guesses: E.guesses.filter(g => g.seat === seat).slice(-3).map(g => ({ t: g.t, close: g.r === 1 })) }; }
      case 'plotReveal': return { ...v, text: E.won === i ? `You got it! ${E.gain} points` : E.won === null ? 'Nobody got it' : `${o.name} got it first`, good: E.won === i ? true : undefined };
      default: return null; } } };
