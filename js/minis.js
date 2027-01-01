// The mini games without a ball: Brain Waves, Name That Color, Sink the Boats, Who Is That Goof? Added to the Show through more.js. Nothing here draws.
import { SCALES, HUES, WIDE, HIGH } from './clues.js'; import { GOOFS, ASK } from './goofs.js';
export const WAVES = 4, CLOSE = [[4, 500], [10, 300], [18, 150]], RINGS = [500, 350, 200, 100], GIVER = .8;
export const SEA = 7, FLEET = [4, 3, 2], HIT = 50, SUNK = 100, AFLOAT = 500, GOOFWIN = 1000;
const clean = t => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 32), band = d => CLOSE.find(([m]) => d <= m)?.[1] || 0;
export const cellsOf = ([c, r, v], k) => Array.from({ length: FLEET[k] }, (_, i) => v ? [c, r + i] : [c + i, r]), at = (c, r) => r * SEA + c;
export const fleetOk = B => Array.isArray(B) && B.length === 3 && B.every(b => Array.isArray(b) && Number.isInteger(b[0]) && Number.isInteger(b[1])) && (() => { const L = B.flatMap((b, k) => cellsOf(b, k)); return L.every(([c, r]) => c >= 0 && r >= 0 && c < SEA && r < SEA) && new Set(L.map(p => at(...p))).size === L.length; })();
export const Minis = {
  around(s = .5) { return (this.rand() + this.rand() + this.rand() - 1.5) / 1.5 * s; },
  // who gives a clue, and who has to get it. In a team that plays alone against two, the other side guesses
  givers(n) { const S = this.S; if (S.play === 'solo') return Array(n).fill(null); if (S.play === 'team') return Array.from({ length: n }, (_, k) => k % 2); const a = this.behind(); return Array.from({ length: n }, (_, k) => { const L = this.crewOf(k % 2 ? 1 - a : a); return L[(k >> 1) % L.length]; }); },
  seekers(g) { const S = this.S; if (g === null) return this.humans; if (S.play === 'versus') return [1 - g]; const m = this.humans.filter(h => h !== g && this.side(h) === this.side(g)); return m.length ? m : this.humans.filter(h => h !== g); },
  // both get something for a good guess: the guesser a little more. Two on one team: the team gets it all
  share(g, v) { const S = this.S, got = [0, 0]; if (g === null || S.play === 'team') got[0] = v; else { const a = this.side(g), b = this.side(this.seekers(g)[0]); if (a === b) got[a] = v; else { got[b] = v; got[a] = Math.round(v * GIVER / 10) * 10; } } return got; },
  nameOf(h) { return h === null ? this.S.duo ? 'Judge' : 'Judge' : this.S.folks[h].name; },

  // ---- Brain Waves: a secret spot on a dial, one clue, and somebody turns the dial
  unseen(n, tag, L) { const all = this.shuffle(L.map((_, k) => k)), f = all.filter(k => !this.used.has(tag + k)), out = [...f, ...all.filter(k => !f.includes(k))].slice(0, n); out.forEach(k => this.use(tag + k)); return out; },
  to_wave() { const n = WAVES + 1; this.S.wave = { list: this.unseen(n * 2, 'wave/', SCALES), k: -1, givers: this.givers(WAVES) }; this.line('wave'); this.go('waveIntro', 14000); },
  end_waveIntro() { this.nextWave(); },
  nextWave() { const W = this.S.wave; if (++W.k >= WAVES) return this.afterBonus(); Object.assign(W, { g: W.givers[W.k], s: W.list[W.k], at: 6 + Math.round(this.rand() * 88), clue: '', dial: 50, jax: null, swapped: false, got: [0, 0], off: null }); this.quiet(); this.onEvent('pick'); if (W.g !== null) return this.go('waveClue', 45000); const [t, p] = this.one(SCALES[W.s][2]); W.clue = t; W.at = p; this.go('waveGuess', 30000); },
  on_waveClue(i, m) { const W = this.S.wave; if (this.by !== W.g) return; if (m.k === 'swap' && !W.swapped) { W.swapped = true; W.s = W.list[WAVES + 1 + W.k]; W.at = 6 + Math.round(this.rand() * 88); this.onEvent('click'); return this.go('waveClue', 45000); } if (m.k !== 'clue' || !clean(m.t)) return; W.clue = clean(m.t); this.onEvent('light'); this.go('waveGuess', 35000); },
  end_waveClue() { this.onEvent('nobody'); this.go('waveShow', 5000); },
  on_waveGuess(i, m) { const W = this.S.wave; if (i === 1 && this.bot || !this.seekers(W.g).includes(this.by)) return; if (Number.isFinite(m.p)) W.dial = Math.max(0, Math.min(100, m.p)); if (m.k === 'dial') return this.onEvent('dial'); if (m.k === 'lock') this.end(); },
  end_waveGuess() { const W = this.S.wave, d = W.off = Math.round(Math.abs(W.dial - W.at)); W.got = this.share(W.g, band(d)); if (this.bot) { W.jax = Math.max(0, Math.min(100, W.at + this.around([60, 42, 26][this.S.level]))); W.got[1] = band(Math.abs(W.jax - W.at)); } W.got.forEach((v, i) => this.score(i, v)); this.onEvent(W.got[0] || W.got[1] ? band(d) === 500 ? 'cash' : 'right' : 'wrong'); if (band(d) === 500) this.line('wavehit', { a: this.nameOf(this.seekers(W.g)[0]) }); else if (d > 30) this.line('wavemiss', { a: this.nameOf(this.seekers(W.g)[0]), t: `"${W.clue}"` }); else this.quiet(); this.go('waveShow', 8000); },
  end_waveShow() { this.nextWave(); },

  // ---- Name That Color: a secret color, two small clues, two taps on the wall. The best tap counts
  to_hue() { const n = WAVES; this.S.hue = { k: -1, givers: this.givers(n), list: this.unseen(n, 'hue/', HUES) }; this.line('hue'); this.go('hueIntro', 14000); },
  end_hueIntro() { this.nextHue(); },
  nextHue() { const H = this.S.hue; if (++H.k >= WAVES) return this.afterBonus(); Object.assign(H, { g: H.givers[H.k], at: this.anyHue(), clue: ['', ''], taps: [null, null], now: 0, jax: null, swapped: false, got: [0, 0] }); this.quiet(); this.onEvent('pick'); if (H.g === null) { const q = HUES[H.list[H.k]]; H.at = q.at; H.clue = [q.a, '']; H.next = q.b; return this.go('hueGuess', 25000); } this.go('hueClue', 45000); },
  anyHue() { return [Math.floor(this.rand() * WIDE), 1 + Math.floor(this.rand() * (HIGH - 1))]; },
  on_hueClue(i, m) { const H = this.S.hue; if (this.by !== H.g) return; if (m.k === 'swap' && !H.swapped && !H.now) { H.swapped = true; H.at = this.anyHue(); this.onEvent('click'); return this.go('hueClue', 45000); } if (m.k !== 'clue' || !clean(m.t)) return; H.clue[H.now] = clean(m.t); this.onEvent('light'); this.go('hueGuess', 25000); },
  end_hueClue() { if (this.S.hue.now) return this.hueDone(); this.onEvent('nobody'); this.go('hueShow', 5000); },
  on_hueGuess(i, m) { const H = this.S.hue; if (i === 1 && this.bot || !this.seekers(H.g).includes(this.by)) return; if (Number.isInteger(m.c) && Number.isInteger(m.r) && m.c >= 0 && m.r >= 0 && m.c < WIDE && m.r < HIGH) H.taps[H.now] = [m.c, m.r]; if (m.k === 'tap') return this.onEvent('dial'); if (m.k === 'lock' && H.taps[H.now]) this.end(); },
  end_hueGuess() { const H = this.S.hue; this.onEvent('lock'); if (H.now) return this.hueDone(); H.now = 1; if (H.g !== null) return this.go('hueClue', 35000); H.clue[1] = H.next; this.go('hueGuess', 20000); },
  ring(p) { const [c, r] = this.S.hue.at; return p ? RINGS[Math.max(Math.abs(p[0] - c), Math.abs(p[1] - r))] || 0 : 0; },
  hueDone() { const H = this.S.hue, v = Math.max(this.ring(H.taps[0]), this.ring(H.taps[1])), who = this.nameOf(this.seekers(H.g)[0]); H.got = this.share(H.g, v); if (this.bot) { const s = [7.5, 4.6, 2.9][this.S.level], f = (x, n) => Math.max(0, Math.min(n - 1, Math.round(x + this.around(s)))); H.jax = [f(H.at[0], WIDE), f(H.at[1], HIGH)]; H.got[1] = this.ring(H.jax); } H.got.forEach((n, i) => this.score(i, n)); this.onEvent(v ? v === 500 ? 'cash' : 'right' : 'wrong'); if (v === 500) this.line('huehit', { a: who }); else if (!v) this.line('huemiss', { a: who }); else this.quiet(); this.go('hueShow', 8000); },
  end_hueShow() { this.nextHue(); },

  // ---- Sink the Boats: everybody hides three, then you take turns. A hit shoots again
  anyFleet() { for (;;) { const B = FLEET.map(n => { const v = this.rand() < .5 ? 1 : 0; return [Math.floor(this.rand() * (v ? SEA : SEA - n + 1)), Math.floor(this.rand() * (v ? SEA - n + 1 : SEA)), v]; }); if (fleetOk(B)) return B; } },
  to_ships() { this.S.ships = { boats: [this.anyFleet(), this.anyFleet()], set: [false, !!this.bot], shots: [[], []], who: 0, last: null, got: [0, 0], won: null }; this.line('ships'); this.go('shipsIntro', 14000); },
  end_shipsIntro() { this.go('shipsPlace', 60000); },
  on_shipsPlace(i, m) { const B = this.S.ships; if (m.k !== 'fleet' || B.set[i] || !fleetOk(m.b)) return; B.boats[i] = m.b.map(b => [b[0], b[1], b[2] ? 1 : 0]); if (!m.ok) return; B.set[i] = true; this.onEvent('lock'); if (B.set.every(Boolean)) this.end(); else this.changed(); },
  end_shipsPlace() { this.S.clock = this.now + 330000; this.S.ships.who = this.behind(); this.quiet(); this.go('shipsTurn', 16000); },
  // shots[i]: where side i has shot. 0 to 48, and what is there
  boatAt(i, n) { return this.S.ships.boats[i].findIndex((b, k) => cellsOf(b, k).some(p => at(...p) === n)); },
  sunk(i) { const B = this.S.ships; return B.boats[i].map((b, k) => cellsOf(b, k).every(p => B.shots[1 - i].includes(at(...p)))); },
  on_shipsTurn(i, m) { const S = this.S, B = S.ships; if (i !== B.who || m.k !== 'fire' || !Number.isInteger(m.n) || m.n < 0 || m.n >= SEA * SEA || B.shots[i].includes(m.n)) return; B.shots[i].push(m.n); const k = this.boatAt(1 - i, m.n), down = k >= 0 && this.sunk(1 - i)[k]; B.last = { i, n: m.n, hit: k >= 0, down }; if (k >= 0) { const v = HIT + (down ? SUNK : 0); B.got[i] += v; this.score(i, v); } this.onEvent(down ? 'boom' : k >= 0 ? 'hit' : 'splash'); if (down) this.line('shipdown', { a: i }); else this.quiet(); this.go('shipsShot', down ? 3200 : 1700); },
  end_shipsTurn() { const B = this.S.ships; B.who = 1 - B.who; this.onEvent('nobody'); if (this.now >= this.S.clock) return this.shipsOver(); this.go('shipsTurn', 16000); },
  end_shipsShot() { const B = this.S.ships; if (this.sunk(1 - B.last.i).every(Boolean) || this.now >= this.S.clock) return this.shipsOver(); if (!B.last.hit) B.who = 1 - B.who; this.go('shipsTurn', 16000); },
  shipsOver() { const B = this.S.ships, [a, b] = [0, 1].map(i => B.shots[i].filter(n => this.boatAt(1 - i, n) >= 0).length); this.S.clock = 0; B.won = a === b ? null : a > b ? 0 : 1; if (B.won !== null) { B.got[B.won] += AFLOAT; this.score(B.won, AFLOAT); this.line('shipswon', { a: B.won }); } this.onEvent(B.won === null ? 'nobody' : 'cash'); this.go('shipsEnd', 9000); },
  end_shipsEnd() { this.afterBonus(); },

  // ---- Who Is That Goof? Both sides have a secret goof. Ask, flip, and name the other one first
  to_goof() { const [a, b] = this.shuffle(GOOFS.map((_, k) => k)); this.S.goof = { mine: [a, b], off: [[], []], asked: [[], []], who: this.behind(), last: null, won: null }; this.line('goof'); this.go('goofIntro', 15000); },
  end_goofIntro() { this.quiet(); this.S.clock = this.now + 360000; this.go('goofTurn', 32000); },
  left_(i) { return GOOFS.map((_, k) => k).filter(k => !this.S.goof.off[i].includes(k)); },
  on_goofTurn(i, m) { const G = this.S.goof; if (i !== G.who) return; if (m.k === 'ask' && ASK[m.q] && !G.asked[i].includes(m.q)) { const yes = ASK[m.q][2](GOOFS[G.mine[1 - i]]), gone = this.left_(i).filter(k => ASK[m.q][2](GOOFS[k]) !== yes); G.asked[i].push(m.q); G.off[i].push(...gone); G.last = { i, q: m.q, yes, gone: gone.length }; this.onEvent(gone.length ? 'flip' : 'nobody', gone.length); this.quiet(); return this.go('goofSay', 4200); }
    if (m.k === 'name' && GOOFS[m.g] && !G.off[i].includes(m.g)) { const ok = m.g === G.mine[1 - i]; G.last = { i, g: m.g, yes: ok }; if (ok) { G.won = i; return this.goofOver(); } G.off[i].push(m.g); this.onEvent('wrong', i); this.line('goofmiss', { a: i, t: GOOFS[m.g].name }); this.go('goofSay', 4200); } },
  end_goofTurn() { const G = this.S.goof; G.who = 1 - G.who; G.last = null; this.onEvent('nobody'); if (this.now >= this.S.clock) return this.goofOver(); this.go('goofTurn', 32000); },
  end_goofSay() { const G = this.S.goof; G.who = 1 - G.who; if (this.now >= this.S.clock) return this.goofOver(); this.go('goofTurn', 32000); },
  // time up: the side with the fewest goofs left
  goofOver() { const G = this.S.goof; this.S.clock = 0; if (G.won === null) { const [a, b] = [0, 1].map(i => this.left_(i).length); G.won = a === b ? null : a < b ? 0 : 1; G.late = true; } if (G.won !== null) { this.score(G.won, GOOFWIN); this.line('goofwon', { a: G.won }); } this.onEvent(G.won === null ? 'nobody' : 'cash'); this.go('goofEnd', 9000); },
  end_goofEnd() { this.afterBonus(); },

  // ---- what a phone may see
  miniView(i, v, who) { const S = this.S, W = S.wave, H = S.hue, B = S.ships, G = S.goof, o = S.players[1 - i], g = S.phase.startsWith('wave') ? W : H, intro = text => ({ ...v, screen: 'skip', did: S.folks[who].skip === S.n, text }), seek = () => this.seekers(g.g), got = n => ({ ...v, text: n ? `${n} points` : 'No points', good: n > 0 }), watch = text => ({ ...v, text });
    switch (S.phase) {
      case 'waveIntro': return intro('Brain Waves: one clue, one dial'); case 'hueIntro': return intro('Name That Color: two clues, two taps'); case 'shipsIntro': return intro('Sink the Boats: hide yours, find theirs'); case 'goofIntro': return intro('Who Is That Goof? Ask, and name it first');
      case 'waveClue': return who === W.g ? { ...v, screen: 'waveclue', mini: 1, l: SCALES[W.s][0], r: SCALES[W.s][1], at: W.at, swap: !W.swapped } : watch(`${this.nameOf(W.g)} is thinking of a clue`);
      case 'waveGuess': return seek().includes(who) ? { ...v, screen: 'wave', mini: 1, l: SCALES[W.s][0], r: SCALES[W.s][1], clue: W.clue, dial: W.dial, two: seek().length > 1 } : watch(who === W.g ? 'Say nothing. Move nothing' : 'Look at the TV');
      case 'waveShow': return W.clue ? got(W.got[i]) : watch('No clue, no points');
      case 'hueClue': return who === H.g ? { ...v, screen: 'hueclue', mini: 1, at: H.at, now: H.now, first: H.clue[0], tap: H.taps[0], swap: !H.swapped && !H.now } : watch(`${this.nameOf(H.g)} is thinking of a clue`);
      case 'hueGuess': return seek().includes(who) ? { ...v, screen: 'hue', mini: 1, clue: H.clue[H.now], before: H.now ? H.clue[0] : '', tap: H.taps[H.now], old: H.now ? H.taps[0] : null, two: seek().length > 1 } : watch(who === H.g ? 'Say nothing. Look at nothing' : 'Look at the TV');
      case 'hueShow': return H.clue[0] ? got(H.got[i]) : watch('No clue, no points');
      case 'shipsPlace': return B.set[i] ? watch(`Waiting for ${o.name}`) : { ...v, screen: 'fleet', mini: 1, boats: B.boats[i] };
      case 'shipsTurn': case 'shipsShot': { const L = k => B.shots[k].map(n => [n, this.boatAt(1 - k, n) >= 0 ? 1 : 0]); return { ...v, screen: 'sea', mini: 1, on: S.phase === 'shipsTurn' && B.who === i, mine: B.boats[i], in: L(1 - i), out: L(i), down: this.sunk(1 - i).map((d, k) => d ? B.boats[1 - i][k] : null), said: S.phase === 'shipsShot' ? (B.last.i === i ? B.last.down ? 'You sank it!' : B.last.hit ? 'A hit! Go again' : 'Nothing there' : B.last.down ? 'They sank one' : B.last.hit ? 'They hit you' : 'They missed') : B.who === i ? 'Your shot: tap the water' : `${o.name} is aiming` }; }
      case 'shipsEnd': return { ...v, text: B.won === null ? 'A draw' : B.won === i ? `You win the sea! ${B.got[i]} points` : `${o.name} wins the sea`, good: B.won === i };
      case 'goofTurn': case 'goofSay': return { ...v, screen: 'goof', mini: 1, on: S.phase === 'goofTurn' && G.who === i, mine: G.mine[i], off: G.off[i], asked: G.asked[i], other: o.name, said: S.phase === 'goofSay' ? G.last.i === i ? G.last.q === undefined ? 'Not that one!' : `${G.last.yes ? 'YES' : 'NO'}. ${G.last.gone ? G.last.gone + ' gone' : 'That did not help'}` : 'Look at the TV' : '' };
      case 'goofEnd': return { ...v, text: G.won === i ? `You named the goof! ${GOOFWIN} points` : G.won === null ? 'A draw' : `${o.name} got there first`, good: G.won === i };
    } return null; },

  // ---- what Jax does
  miniJax(at_) { const S = this.S, L = S.level, B = S.ships, G = S.goof; switch (S.phase) {
    case 'shipsTurn': { if (B.who !== 1) break; const shot = B.shots[1], open = Array.from({ length: SEA * SEA }, (_, n) => n).filter(n => !shot.includes(n)), down = this.sunk(0), hot = shot.filter(n => { const k = this.boatAt(0, n); return k >= 0 && !down[k]; }), next = n => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => [n % SEA + x, Math.floor(n / SEA) + y]).filter(([c, r]) => c >= 0 && c < SEA && r >= 0 && r < SEA).map(p => at(...p)).filter(x => open.includes(x)); let pool = open.filter(n => (n % SEA + Math.floor(n / SEA)) % 2 === 0); if (!pool.length || this.rand() > [.3, .7, 1][L]) pool = open; if (hot.length && this.rand() < [.6, .88, 1][L]) { const line = hot.length > 1 ? Math.abs(hot[0] - hot[1]) >= SEA ? SEA : 1 : 0, all = hot.flatMap(next), good = line ? all.filter(x => hot.some(h => Math.abs(h - x) === line)) : all; if (good.length || all.length) pool = good.length ? good : all; } at_(this.between([1800, 4200]), { k: 'fire', n: this.one(pool) }); break; }
    case 'goofTurn': { if (G.who !== 1) break; const left = this.left_(1), Q = ASK.map((_, q) => q).filter(q => !G.asked[1].includes(q)).map(q => [q, Math.abs(left.filter(k => ASK[q][2](GOOFS[k])).length - left.length / 2)]).filter(([, d]) => d < left.length / 2).sort((a, b) => a[1] - b[1]); if (left.length <= [1, 2, 2][L] || !Q.length) return at_(this.between([2500, 5000]), { k: 'name', g: this.one(left) }); at_(this.between([2500, 6000]), { k: 'ask', q: Q[Math.floor(this.rand() ** 1.5 * Math.min(Q.length, [9, 5, 2][L]))][0] }); break; } } },
};
