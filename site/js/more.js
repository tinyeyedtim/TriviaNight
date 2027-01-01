// More games, added to the Show in game.js. Nothing here draws. Every game has: to_name, its phases, what a phone may see, and what Jax does.
export const BOMBS = 3, BOOM = 500, PASS = 50;
const SLOW = [[3600, 7600], [2500, 5600], [1700, 3700]];
export const More = {
  // ---- Slime Bomb: answer right and it goes to the other side. Nobody knows how long the fuse is. The clock of the show is the fuse
  to_bomb() { const a = this.behind(); this.S.bomb = { k: 0, first: [a, 1 - a, this.one([0, 1])], hold: null, by: null, got: [0, 0], passes: 0 }; this.line('bomb'); this.go('bombIntro', 12000); },
  end_bombIntro() { this.nextBomb(); },
  nextBomb() { const S = this.S, B = S.bomb; if (B.k >= BOMBS) { S.clock = 0; return this.afterBonus(); } B.hold = null; B.passes = 0; this.quiet(); S.clock = this.now + this.between([30000, 56000]); this.toHold(B.first[B.k++]); },
  // in a team the bomb goes to the two people in turns
  toHold(i, same) { const B = this.S.bomb, H = this.humans; if (!same) { B.hold = i; if (this.bot && i === 0) B.by = H.find(h => h !== B.by) ?? H[0]; } const q = this.nextQ((q, id) => q[0] < 3 && q[1].length < 76); this.go('bombHold', 0, { q: { ...q, opts: this.shuffle(q.opts) } }); },
  on_bombHold(i, m) { const S = this.S, B = S.bomb; if (m.k !== 'answer' || i !== B.hold || !S.q.opts[m.o] || this.bot && i === 0 && this.by !== B.by) return; if (S.q.opts[m.o] === S.q.right) { this.score(i, PASS); B.passes++; this.onEvent('pass', 1 - i); return this.toHold(1 - i); } this.onEvent('wrong', i); this.go('bombStuck', 2200); },
  end_bombStuck() { this.toHold(this.S.bomb.hold, true); },
  fuse() { const S = this.S; if (['bombHold', 'bombStuck'].includes(S.phase) && this.now >= S.clock) this.boom(); },
  boom() { const S = this.S, B = S.bomb, w = 1 - B.hold; S.clock = 0; B.got[w]++; this.score(w, BOOM); this.onEvent('boom'); this.line('boom', { a: this.bot && B.hold === 0 ? S.folks[B.by].name : B.hold, b: w }); this.go('bombBoom', 6500); },
  end_bombBoom() { this.nextBomb(); },

  // ---- what a phone may see
  moreView(i, v, who, mate) { const S = this.S, o = S.players[1 - i], B = S.bomb, intro = text => ({ ...v, screen: 'skip', did: S.folks[who].skip === S.n, text });
    const mine = B && B.hold === i && (S.play !== 'team' || B.by === who), name = B && B.hold !== null ? this.bot && B.hold === 0 ? S.folks[B.by].name : S.players[B.hold].name : '';
    switch (S.phase) {
      case 'bombIntro': return intro('Slime Bomb: answer right to throw it over');
      case 'bombHold': return mine ? { ...v, screen: 'answer', q: S.q.q, cat: 'You have the bomb!', opts: S.q.opts, off: [] } : { ...v, text: `${name} has the bomb` };
      case 'bombStuck': return mine ? { ...v, text: 'Wrong! You still have it', good: false } : { ...v, text: `${name} is stuck with it` };
      case 'bombBoom': return mine ? { ...v, text: 'It was you', good: false, slimed: true } : B.hold === i ? { ...v, text: `It got ${name}`, good: false } : { ...v, text: `${BOOM} points for you`, good: true };
      default: return null; } },

  // ---- what Jax does. at: after how long, and what
  morePlan(at, pick) { const S = this.S, B = S.bomb; switch (S.phase) {
    case 'bombHold': if (B.hold === 1) at(this.between(SLOW[S.level]), { k: 'answer', o: pick(this.knows(S.q, .06)) }); break; } },
};
