// More games, added to the Show in game.js. Nothing here draws. Every game has: to_name, its phases, what a phone may see, and what Jax does.
import { LISTS, far } from './lists.js'; import { Where } from './where.js'; import { Spin } from './spin.js'; import { Minis } from './minis.js'; import { Arcade } from './arcade.js'; import { UhOh } from './uhoh.js'; import { Dice } from './dice.js'; import { Hunt } from './hunt.js'; import { Partner } from './partner.js'; import { Alley } from './alley.js'; import { Tower } from './tower.js'; import { Zoom } from './zoom.js'; import { Bone } from './bone.js'; import { Street } from './street.js';
export const PUT = 100, ALL = 250, ROWS = 5, HIGH = 50, ROUNDWIN = 300, MISSES = 2;
export const BOMBS = 3, BOOM = 500, PASS = 50;
const SLOW = [[3600, 7600], [2500, 5600], [1700, 3700]];
export const More = {
  ...Where, ...Spin, ...Minis, ...Arcade, ...UhOh, ...Dice, ...Hunt, ...Partner, ...Alley, ...Tower, ...Zoom, ...Bone, ...Street,
  // ---- Slime Bomb: answer right and it goes to the other side. Nobody knows how long the fuse is. The clock of the show is the fuse
  to_bomb() { const a = this.behind(); this.S.bomb = { k: 0, first: [a, 1 - a, this.one([0, 1])], hold: null, by: null, got: [0, 0], passes: 0 }; this.line('bomb'); this.go('bombIntro', 12000); },
  end_bombIntro() { this.nextBomb(); },
  nextBomb() { const S = this.S, B = S.bomb; if (B.k >= this.few(BOMBS, 1)) { S.clock = 0; return this.afterBonus(); } B.hold = null; B.passes = 0; this.quiet(); S.clock = this.now + this.between([30000, 56000]); this.toHold(B.first[B.k++]); },
  // in a team the bomb goes to the two people in turns
  toHold(i, same) { const B = this.S.bomb, H = this.humans; if (!same) { B.hold = i; if (this.bot && i === 0) B.by = H.find(h => h !== B.by) ?? H[0]; } const q = this.nextQ((q, id) => q[0] < 3 && q[1].length < 76); this.go('bombHold', 0, { q: { ...q, opts: this.shuffle(q.opts) } }); },
  on_bombHold(i, m) { const S = this.S, B = S.bomb; if (m.k !== 'answer' || i !== B.hold || !S.q.opts[m.o] || this.bot && i === 0 && this.by !== B.by) return; if (S.q.opts[m.o] === S.q.right) { this.score(i, PASS); B.passes++; this.onEvent('pass', 1 - i); return this.toHold(1 - i); } this.onEvent('wrong', i); this.go('bombStuck', 2200); },
  end_bombStuck() { this.toHold(this.S.bomb.hold, true); },
  fuse() { const S = this.S; if (['bombHold', 'bombStuck'].includes(S.phase) && this.now >= S.clock) this.boom(); },
  boom() { const S = this.S, B = S.bomb, w = 1 - B.hold; S.clock = 0; B.got[w]++; this.score(w, BOOM); this.onEvent('boom'); this.line('boom', { a: this.bot && B.hold === 0 ? S.folks[B.by].name : B.hold, b: w }); this.go('bombBoom', 6500); },
  end_bombBoom() { this.nextBomb(); },

  // ---- lists: the ones from tonight's channels first, then the ones not seen for the longest time
  lists(count, size) { const S = this.S, on = new Set(S.topics.map(q => q.t)), id = k => `list/${LISTS[k].t}/${LISTS[k].q}`, age = [...this.used], ok = this.shuffle(LISTS.map((_, k) => k)).filter(k => this.draw(k, size)), f = ok.filter(k => !this.used.has(id(k))), old = ok.filter(k => !f.includes(k)).sort((a, b) => age.indexOf(id(a)) - age.indexOf(id(b))), mine = f.filter(k => on.has(LISTS[k].t)).slice(0, Math.ceil(count * .7)), L = [...mine, ...f.filter(k => !mine.includes(k)), ...old].slice(0, count); L.forEach(k => this.use(id(k))); return this.shuffle(L); },
  // so many things from a list, never two that are too close to call
  draw(k, size) { const l = LISTS[k], out = []; for (const i of this.shuffle(l.items.map((_, j) => j))) { if (out.every(j => far(l, l.items[i][1], l.items[j][1]))) out.push(i); if (out.length === size) return out; } return null; },

  // ---- Put It in Order: five things, both at once. In a team one of you taps, in turns
  to_order() { this.S.order = { list: this.lists(this.few(ROWS, 1), 5).map(l => ({ l, row: this.draw(l, 5) })), k: -1, said: [null, null], got: [0, 0], all: [false, false] }; this.line('order'); this.go('orderIntro', 12000); },
  end_orderIntro() { this.nextOrder(); },
  nextOrder() { const O = this.S.order; if (++O.k >= O.list.length) return this.afterBonus(); O.said = [null, null]; O.draft = [[], []]; O.by = this.bot ? this.humans[O.k % this.humans.length] : null; O.sol = null; this.quiet(); this.onEvent('pick'); this.go('orderPlay', 40000); },
  on_orderPlay(i, m) { const O = this.S.order, p = m.p; if (!['order', 'draft'].includes(m.k) || O.said[i] || this.bot && i === 0 && this.by !== O.by || !Array.isArray(p) || p.length > 5 || new Set(p).size !== p.length || p.some(v => ![0, 1, 2, 3, 4].includes(v))) return; if (m.k === 'draft') { O.draft[i] = p.slice(); return; } if (p.length < 5) return; O.said[i] = p.slice(); this.onEvent('lock'); if (O.said.every(Boolean)) this.end(); else this.changed(); },
  // places 0 to 4 in the right order
  solved() { const R = this.S.order.list[this.S.order.k], I = LISTS[R.l].items; return [0, 1, 2, 3, 4].sort((a, b) => I[R.row[a]][1] - I[R.row[b]][1]); },
  end_orderPlay() { const O = this.S.order, sol = O.sol = this.solved(); [0, 1].forEach(i => { const p = O.said[i] ||= O.draft[i]; const n = sol.filter((v, k) => p[k] === v).length; O.all[i] = n === 5; O.got[i] = n * PUT + (n === 5 ? ALL : 0); this.score(i, O.got[i]); }); this.onEvent(O.got[0] + O.got[1] >= 400 ? 'right' : 'wrong'); const [a, b] = O.got; if (O.all[0] !== O.all[1]) this.line('orderall', { a: O.all[0] ? 0 : 1 }); else if (Math.min(a, b) <= 100) this.line('orderbad', { a: a < b ? 0 : 1 }); else this.quiet(); this.go('orderShow', 9000); },
  end_orderShow() { this.nextOrder(); },

  // ---- Higher or Lower: one row of things, both say if the next one is more or less. Two misses and the round is gone. Best of three
  to_higher() { this.S.higher = { list: this.lists(3, 7).map(l => ({ l, row: this.draw(l, 12) || this.longest(l) })), r: -1, wins: [0, 0] }; this.line('higher'); this.go('higherIntro', 12000); },
  // next to each other they must be far enough apart, but not all of them
  longest(k) { const l = LISTS[k]; let best = []; for (let t = 0; t < 30; t++) { const left = this.shuffle(l.items.map((_, j) => j)), row = [left.pop()]; for (;;) { const at = left.findIndex(j => far(l, l.items[j][1], l.items[row.at(-1)][1])); if (at < 0) break; row.push(left.splice(at, 1)[0]); } if (row.length > best.length) best = row; } return best; },
  end_higherIntro() { this.nextRow(); },
  nextRow() { const H = this.S.higher; if (Math.max(...H.wins) >= this.few(2, 1) || ++H.r >= 3) return this.afterBonus(); Object.assign(H, { at: 0, miss: [0, 0], time: [0, 0], won: null }); this.askHigher(); },
  askHigher() { const S = this.S; S.higher.ans = [null, null]; S.higher.ok = [null, null]; S.tans = [null, null]; S.split = false; this.quiet(); this.onEvent('pick'); this.go('higherAsk', S.higher.at ? 10000 : 14000); },
  isUp() { const H = this.S.higher, R = H.list[H.r], I = LISTS[R.l].items; return I[R.row[H.at + 1]][1] > I[R.row[H.at]][1]; },
  on_higherAsk(i, m) { const S = this.S, H = S.higher; if (m.k !== 'hl' || H.ans[i] !== null) return; let up = m.up === true; if (this.bot && i === 0) { const r = this.agree(up ? 1 : 0); if (r === null) return; up = r === 1; } H.ans[i] = up; H.time[i] += this.now - (S.until - S.len); this.onEvent('lock'); if (H.ans.every(a => a !== null)) this.end(); else this.changed(); },
  end_higherAsk() { const S = this.S, H = S.higher, up = this.isUp(); if (this.bot && H.ans[0] === null) { const f = this.final(); if (f !== null) H.ans[0] = f === 1; } H.ok = H.ans.map(a => a === up); H.ok.forEach((ok, i) => { if (ok) this.score(i, HIGH); else H.miss[i]++; if (H.ans[i] === null) H.time[i] += 10000; }); H.at++; this.onEvent(H.ok[0] || H.ok[1] ? 'right' : 'wrong'); this.quiet(); this.go('higherShow', 3600); },
  end_higherShow() { const H = this.S.higher, [a, b] = H.miss, out = Math.max(a, b) >= MISSES, last = H.at + 1 >= H.list[H.r].row.length; if (!out && !last) return this.askHigher(); H.won = a !== b ? a < b ? 0 : 1 : H.time[0] === H.time[1] ? this.behind() : H.time[0] < H.time[1] ? 0 : 1; H.fast = a === b; H.wins[H.won]++; this.score(H.won, ROUNDWIN); this.onEvent('cash'); this.line('higherwon', { a: H.won }); this.go('higherRound', 5500); },
  end_higherRound() { this.nextRow(); },

  // ---- what a phone may see
  moreView(i, v, who, mate) { const S = this.S, o = S.players[1 - i], B = S.bomb, intro = text => ({ ...v, screen: 'skip', did: S.folks[who].skip === S.n, text });
    const R = S.order, H = S.higher, mine = B && B.hold === i && (S.play !== 'team' || B.by === who), name = B && B.hold !== null ? this.bot && B.hold === 0 ? S.folks[B.by].name : S.players[B.hold].name : '';
    switch (S.phase) {
      case 'bombIntro': return intro('Slime Bomb: answer right to throw it over');
      case 'bombHold': return mine ? { ...v, screen: 'answer', q: S.q.q, cat: 'You have the bomb!', opts: S.q.opts, off: [] } : { ...v, text: `${name} has the bomb` };
      case 'bombStuck': return mine ? { ...v, text: 'Wrong! You still have it', good: false } : { ...v, text: `${name} is stuck with it` };
      case 'bombBoom': return mine ? { ...v, text: 'It was you', good: false, slimed: true } : B.hold === i ? { ...v, text: `It got ${name}`, good: false } : { ...v, text: `${BOOM} points for you`, good: true };
      case 'orderIntro': return intro('Put It in Order: tap them from first to last');
      case 'orderPlay': { const Q = R.list[R.k], l = LISTS[Q.l]; if (this.bot && R.by !== who) return { ...v, text: `${mate.name} taps. You may help` }; return { ...v, screen: 'order', q: l.q, first: l.first, row: Q.row.map(j => l.items[j][0]), mine: R.said[i] }; }
      case 'orderShow': return { ...v, text: R.all[i] ? `All five! ${R.got[i]} points` : `${R.got[i] / PUT} in the right place`, good: R.got[i] >= 200 };
      case 'higherIntro': return intro(`Higher or Lower: ${MISSES} misses and you lose the round`);
      case 'higherAsk': { const Q = H.list[H.r], l = LISTS[Q.l], t = S.play === 'team' ? S.tans : null, w = { ...v, screen: 'higher', q: l.q, up: l.up, down: l.down, a: l.items[Q.row[H.at]][0], b: l.items[Q.row[H.at + 1]][0], mine: this.bot ? S.tans[who] : H.ans[i] === null ? null : +H.ans[i] }; if (t && S.split) return { ...w, key: v.key + 'split' + t, theirs: t[1 - who], other: mate.name }; return { ...w, wait: w.mine !== null && mate && S.play === 'team' ? mate.name : '' }; }
      case 'higherShow': return { ...v, text: H.ok[i] ? `Right! ${HIGH} points` : H.miss[i] >= MISSES ? 'Wrong. That was your last one' : 'Wrong. One more and the round is gone', good: H.ok[i] };
      case 'higherRound': return { ...v, text: H.won === i ? `You take the round! ${ROUNDWIN} points` : `${o.name} takes the round`, good: H.won === i };
      default: return this.whereView(i, v, who, mate) || this.spinView(i, v, who, mate) || this.miniView(i, v, who) || this.arcadeView(i, v, who) || this.uhohView(i, v, who) || this.diceView(i, v, who) || this.huntView(i, v, who) || this.partnerView(i, v, who) || this.bowlView(i, v, who) || this.towerView(i, v, who) || this.zoomView(i, v, who) || this.boneView(i, v, who) || this.streetView(i, v, who); } },

  // ---- what Jax does. at: after how long, and what
  morePlan(at, pick) { const S = this.S, B = S.bomb; switch (S.phase) {
    case 'bombHold': if (B.hold === 1) at(this.between(SLOW[S.level]), { k: 'answer', o: pick(this.knows(S.q, .06)) }); break;
    // he knows more or less where things go, and sometimes two of them change places
    case 'orderPlay': { const p = this.solved(), slips = [2.6, 1.5, .6][S.level]; for (let k = 0; k < 5; k++) if (this.rand() < slips / 5) { const a = Math.floor(this.rand() * 4); [p[a], p[a + 1]] = [p[a + 1], p[a]]; } at(this.between([12000, 26000]), { k: 'order', p }); break; }
    case 'higherAsk': { const up = this.isUp(); at(this.between([2200, 6500]), { k: 'hl', up: this.rand() < [.64, .76, .88][S.level] ? up : !up }); break; }
    default: this.whereJax(at); this.spinJax(at, pick); this.miniJax(at); this.arcadeJax(at); this.uhohJax(at); this.diceJax(at); this.bowlJax(at); this.towerJax(at); this.zoomJax(at); this.streetJax(at, pick); } },
};
