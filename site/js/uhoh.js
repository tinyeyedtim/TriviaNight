// Uh-Oh!: the card game with colors, numbers and mean cards. Added to the Show in game.js. Nothing here draws.
// A card is a color and a sign: r5, gs (skip), bv (turn around), y+ (two more), w (any color), w4 (any color and four more)
export const HAND = 7, UHWIN = 250, UHTURN = 22000, UHTIME = 480000, CATCH = 900;
const COLORS = ['r', 'y', 'g', 'b'];
export const deck = () => { const D = []; for (const c of COLORS) { D.push(c + '0'); for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 's', 'v', '+']) D.push(c + v, c + v); } for (let i = 0; i < 4; i++) D.push('w', 'w4'); return D; };
export const worth = c => c[0] === 'w' ? 50 : /\d/.test(c[1]) ? +c[1] : 20;
// may this card go on the pile? The +4 only when you have nothing in the color that is on top
export const fits = (c, top, color, hand) => c === 'w' || (c === 'w4' ? !hand.some(h => h[0] === color) : c[0] === color || top[0] !== 'w' && c[1] === top[1]);
const order = c => 'rygbw'.indexOf(c[0]) * 20 + (/\d/.test(c[1]) ? +c[1] : 10 + ' sv+4'.indexOf(c[1] || ' '));
export const UhOh = {
  // both sides have the same number of hands. When one side has more people, those two share a hand and take turns
  chairs() { const S = this.S, H = this.humans, crew = [0, 1].map(s => S.play === 'versus' ? [s] : this.crewOf(s)), dogs = this.bot ? S.duo ? ['jax', 'judge'] : ['jax'] : null, side = [S.play === 'versus' ? [H[0]] : crew[0], dogs || (S.play === 'versus' ? [H[1]] : crew[1])], two = side.every(L => L.length > 1), seats = []; for (let k = 0; k < (two ? 2 : 1); k++) for (const s of [0, 1]) seats.push({ side: s, who: two ? [side[s][k]] : side[s], dog: !!dogs && s === 1, n: 0 });
    return seats; },
  to_uhoh() { const S = this.S, seats = this.chairs().map(q => ({ ...q, hand: [] })), D = this.shuffle(deck()); for (let k = 0; k < HAND; k++) for (const q of seats) q.hand.push(D.pop()); const first = D.findLastIndex(c => c[0] !== 'w' && /\d/.test(c[1])), top = D.splice(first, 1)[0]; seats.forEach(q => q.hand.sort((a, b) => order(a) - order(b)));
    const a = this.behind(); S.uhoh = { seats, deck: D, pile: [top], color: top[0], at: seats.findIndex(q => q.side === a), dir: 1, drew: null, last: null, won: null, got: [0, 0] }; this.line('uhoh'); this.go('uhohIntro', 14000); },
  end_uhohIntro() { this.S.clock = this.now + UHTIME; this.quiet(); this.onEvent('pick'); this.uhTurn(); },
  uhSeat() { const U = this.S.uhoh; return U.seats[U.at]; },
  // who of a shared hand has the phone this time
  uhWho(q) { return q.who[q.n % q.who.length]; },
  uhName(q) { const w = this.uhWho(q); return w === 'jax' ? 'Jax' : w === 'judge' ? 'Judge' : this.S.folks[w].name; },
  uhTurn() { const U = this.S.uhoh; U.drew = null; if (this.now >= this.S.clock) return this.uhOver(null); this.go('uhohTurn', UHTURN); },
  uhNext(n = 1) { const U = this.S.uhoh, L = U.seats.length; return (U.at + U.dir * n + L * 4) % L; },
  uhDraw(q, n) { const U = this.S.uhoh, got = []; for (let k = 0; k < n; k++) { if (!U.deck.length) { const top = U.pile.pop(); U.deck = this.shuffle(U.pile); U.pile = [top]; } if (!U.deck.length) break; got.push(U.deck.pop()); } q.hand.push(...got); q.hand.sort((a, b) => order(a) - order(b)); return got; },
  uhCan(q, c) { const U = this.S.uhoh; return (!U.drew || U.drew === c) && fits(c, U.pile.at(-1), U.color, q.hand); },
  on_uhohTurn(i, m) { const S = this.S, U = S.uhoh, q = this.uhSeat(); if (q.side !== i || !q.dog && this.by !== this.uhWho(q)) return;
    if (m.k === 'draw' && !U.drew) { const [c] = this.uhDraw(q, 1); this.onEvent('pick'); if (c && fits(c, U.pile.at(-1), U.color, q.hand)) { U.drew = c; const left = Math.max(9000, S.until - this.now); return this.go('uhohTurn', left); } return this.uhPass(1); }
    if (m.k === 'keep' && U.drew) return this.uhPass(1);
    if (m.k !== 'card' || typeof m.c !== 'string' || !q.hand.includes(m.c) || !this.uhCan(q, m.c)) return; if (m.c[0] === 'w' && !COLORS.includes(m.to)) return;
    q.hand.splice(q.hand.indexOf(m.c), 1); U.pile.push(m.c); U.color = m.c[0] === 'w' ? m.to : m.c[0]; const v = m.c === 'w4' ? '4' : m.c[1], two = U.seats.length === 2; U.hit = null; U.step = 1;
    if (v === 'v') { U.dir = -U.dir; if (two) U.step = 2; } if (v === 's') U.step = 2; if (v === '+' || v === '4') { const n = v === '+' ? 2 : 4, to = this.uhNext(); this.uhDraw(U.seats[to], n); U.hit = { to, n }; U.step = 2; }
    U.last = { at: U.at, c: m.c, n: 0, id: (U.last?.id || 0) + 1 }; this.onEvent(U.hit ? 'boom' : v === 's' || v === 'v' ? 'pass' : 'lock'); if (!q.hand.length) return this.uhOver(q.side); if (U.hit) this.line('uhohmean', { a: this.uhName(q), b: this.uhName(U.seats[U.hit.to]) }); else this.quiet(); if (q.hand.length === 1) return this.go('uhohLast', 3600, {}); this.go('uhohShow', U.hit ? 2600 : 1300); },
  uhPass(n) { const U = this.S.uhoh; U.last = { at: U.at, c: null, n, id: (U.last?.id || 0) + 1 }; U.hit = null; U.step = 1; this.quiet(); this.go('uhohShow', 1200); },
  // the clock ran out: one card, and the turn is over
  end_uhohTurn() { const U = this.S.uhoh; if (!U.drew) this.uhDraw(this.uhSeat(), 1); this.onEvent('nobody'); this.uhPass(1); },
  end_uhohShow() { const U = this.S.uhoh, L = U.seats.length; this.uhSeat().n++; U.at = (U.at + U.dir * U.step + L * 4) % L; this.uhTurn(); },
  // one card left: say it before the other side does
  on_uhohLast(i, m) { const U = this.S.uhoh, q = this.uhSeat(); if (m.k !== 'uhoh' || U.said) return; const own = i === q.side; if (!own && this.now - (this.S.until - this.S.len) < CATCH) return; U.said = own ? 'safe' : 'caught'; if (own) { this.onEvent('lock'); this.quiet(); } else { this.uhDraw(q, 2); this.onEvent('wrong', q.side); this.line('uhohcaught', { a: this.uhName(q) }); } this.go('uhohSaid', own ? 1400 : 2800); },
  end_uhohLast() { this.S.uhoh.said = null; this.end_uhohShow(); },
  end_uhohSaid() { this.S.uhoh.said = null; this.end_uhohShow(); },
  // out of cards: you get what the others still hold. Time up: the side with less in its hands, per hand
  uhOver(w) { const S = this.S, U = S.uhoh, sum = s => U.seats.filter(q => q.side === s).reduce((n, q) => n + q.hand.reduce((a, c) => a + worth(c), 0), 0), L = [sum(0), sum(1)]; S.clock = 0; U.late = w === null; if (w === null) w = L[0] === L[1] ? null : L[0] < L[1] ? 0 : 1; U.won = w; U.left = L; if (w !== null) { U.got[w] = UHWIN + L[1 - w] - (U.late ? L[w] : 0); this.score(w, U.got[w]); this.line('uhohwon', { a: w }); } this.onEvent(w === null ? 'nobody' : 'cash'); this.go('uhohEnd', 9000); },
  end_uhohEnd() { this.afterBonus(); },
  // a phone sees its own hand, how many cards the others have, and nothing else
  uhohView(i, v, who) { const S = this.S, U = S.uhoh, p = S.phase; if (p === 'uhohIntro') return { ...v, screen: 'skip', did: S.folks[who].skip === S.n, text: 'Uh-Oh! Get rid of your cards, and say it when you have one left' }; if (!p.startsWith('uhoh')) return null; if (p === 'uhohEnd') return { ...v, text: U.won === null ? 'A draw' : U.won === i ? `You win! ${U.got[i]} points` : `${S.players[1 - i].name} ${this.manyOf(1 - i) ? 'win' : 'wins'} the cards`, good: U.won === i };
    const mine = U.seats.find(q => q.who.includes(who)), q = this.uhSeat(), on = p === 'uhohTurn' && q === mine && this.uhWho(q) === who, last = p === 'uhohLast', name = this.uhName(q), h = U.hit && U.seats[U.hit.to] === mine ? U.hit.n : 0;
    return { ...v, screen: 'cards', mini: 1, on, hand: mine.hand, can: on ? mine.hand.map(c => this.uhCan(mine, c)) : null, top: U.pile.at(-1), color: U.color, drew: on ? U.drew : null, call: last ? q.side === i ? 'say' : 'catch' : '', wait: CATCH, said: on ? U.drew ? 'You can play the one you drew' : 'Your turn' : h ? `${h} more cards for you` : last ? q.side === i ? q === mine ? 'One card left!' : `${name} has one card left!` : `${name} has one card left!` : p === 'uhohSaid' ? U.said === 'safe' ? `${name} said it in time` : `Caught! ${name} takes two` : p === 'uhohTurn' ? q === mine ? `${name} plays from your hand` : `${name} is thinking` : `${name} ${U.last?.c ? 'played' : 'took a card'}` }; },
  uhohJax(at) { const S = this.S, U = S.uhoh, L = S.level; if (S.phase === 'uhohLast') { const q = this.uhSeat(); if (q.dog) { if (this.rand() < [.72, .88, .97][L]) at(this.between([[1300, 2600], [900, 2000], [500, 1400]][L]), { k: 'uhoh' }); } else if (this.rand() < [.45, .7, .9][L]) at(this.between([[2200, 3400], [1600, 2900], [1150, 2100]][L]), { k: 'uhoh' }); return; } if (S.phase !== 'uhohTurn') return; const q = this.uhSeat(); if (!q.dog) return; const C = [...new Set(q.hand)].filter(c => this.uhCan(q, c)), wait = this.between([1500, 3400]), most = q.hand.filter(c => c[0] !== 'w').reduce((m, c) => { m[c[0]] = (m[c[0]] || 0) + 1; return m; }, {}), best = COLORS.slice().sort((a, b) => (most[b] || 0) - (most[a] || 0))[0], to = this.rand() < [.5, .85, 1][L] ? best : this.one(COLORS);
    if (!C.length) return at(wait, { k: U.drew ? 'keep' : 'draw' }); const low = U.seats[this.uhNext()].hand.length, mean = c => /[sv+4]/.test(c.slice(1)), rate = c => (c[0] === 'w' ? low < 3 ? 30 : -25 : worth(c)) + (mean(c) ? low < 4 ? 40 : 2 : 0) + (most[c[0]] || 0) * 3, c = this.rand() < [.25, .7, 1][L] ? C.sort((a, b) => rate(b) - rate(a))[0] : this.one(C); at(wait, { k: 'card', c, to }); },
};
