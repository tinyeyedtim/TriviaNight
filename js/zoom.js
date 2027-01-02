// Zoom Out: a picture that starts much too close, and slowly backs away. Added to the Show through more.js. Nothing here draws.
import { ZOOMS } from './zoom-pics.js';
export const PICTURES = 7, FW = 1000, FH = 620, START = 10, ZTIME = 24000, MAXPTS = 500, MINPTS = 100;
const cap = (v, a, b) => Math.max(a, Math.min(b, v));
// the picture fits in a frame of FW by FH. Where it may start, and which piece of it we keep extra sharp
export function crop(fx, fy, ratio) { const w = Math.min(FW, FH * ratio), h = w / ratio, half = [FW / START / 2 / w, FH / START / 2 / h], x = cap(fx, half[0], 1 - half[0]), y = cap(fy, half[1], 1 - half[1]), cw = Math.min(1, FW / 3.2 / w), ch = Math.min(1, FH / 3.2 / h); return { fx: x, fy: y, w: cw, h: ch, x: cap(x - cw / 2, 0, 1 - cw), y: cap(y - ch / 2, 0, 1 - ch), W: w, H: h }; }
// how close we are after t seconds: 10 at first, 1 at the end
export const near = t => Math.pow(START, 1 - cap((t * 1000 - 700) / (ZTIME - 4000), 0, 1));
export const worth = t => Math.round((MAXPTS - (MAXPTS - MINPTS) * cap((t * 1000 - 700) / (ZTIME - 4000), 0, 1)) / 10) * 10;
const id = k => 'zoom/' + ZOOMS[k][0];
export const Zoom = {
  to_zoom() { this.S.zoom = { list: this.unseen(this.few(PICTURES, 2), 'zoom/', ZOOMS.map(z => ({ n: z[0] }))), k: -1, sum: [0, 0] }; this.line('zoom'); this.go('zoomIntro', 13000); },
  end_zoomIntro() { this.nextZoom(); },
  nextZoom() { const Z = this.S.zoom; if (++Z.k >= Z.list.length) return this.zoomOver(); const q = ZOOMS[Z.list[Z.k]]; Object.assign(Z, { opts: this.shuffle([q[0], ...q[4]]), pick: [null, null], at: [0, 0], got: [0, 0] }); this.quiet(); this.onEvent('pick'); this.go('zoomLook', ZTIME); },
  // on a team, the first one who answers decides
  on_zoomLook(i, m) { const Z = this.S.zoom; if (m.k !== 'zoom' || ![0, 1, 2, 3].includes(m.o) || Z.pick[i] !== null) return; Z.pick[i] = m.o; Z.at[i] = worth(this.since()); this.onEvent('lock'); if (Z.pick.every(p => p !== null)) this.end(); else this.changed(); },
  end_zoomLook() { const Z = this.S.zoom, right = ZOOMS[Z.list[Z.k]][0]; Z.right = Z.opts.indexOf(right); Z.got = [0, 1].map(i => Z.pick[i] === Z.right ? Z.at[i] : 0); Z.got.forEach((v, i) => { this.score(i, v); Z.sum[i] += v; }); const [a, b] = Z.got, top = a >= b ? 0 : 1; this.onEvent(a || b ? 'right' : 'wrong'); if (Z.got[top] >= 380) this.line('zoomfast', { a: top }); else if (!a && !b && Z.pick.some(p => p !== null)) this.line('zoombad', { t: Z.opts[Z.pick.find(p => p !== null)].toLowerCase() }); else this.quiet(); this.go('zoomShow', 5500); },
  end_zoomShow() { this.nextZoom(); },
  zoomOver() { const Z = this.S.zoom, [a, b] = Z.sum; this.onEvent('cash'); if (a !== b) this.line('zoomwon', { a: a > b ? 0 : 1 }); else this.quiet(); this.go('zoomEnd', 7000); },
  end_zoomEnd() { this.afterBonus(); },
  zoomView(i, v, who) { const S = this.S, Z = S.zoom, p = S.phase; switch (p) { case 'zoomIntro': return { ...v, screen: 'skip', did: S.folks[who].skip === S.n, text: 'Zoom Out: what are we looking at?' }; case 'zoomLook': return { ...v, screen: 'zoom', mini: 1, n: Z.k, opts: Z.opts, mine: Z.pick[i], two: this.size(i) > 1 }; case 'zoomShow': return { ...v, text: Z.got[i] ? `${Z.opts[Z.right]}! +${Z.got[i]}` : `It was: ${Z.opts[Z.right]}`, good: Z.pick[i] === null ? undefined : !!Z.got[i] }; case 'zoomEnd': return { ...v, text: `${Z.sum[i]} points for sharp eyes`, good: Z.sum[i] >= Z.sum[1 - i] }; } return null; },
  // Jax needs to see more of it than you do, and he is wrong now and then
  zoomJax(at) { const S = this.S, Z = S.zoom; if (S.phase !== 'zoomLook' || Z.pick[1] !== null) return; const q = ZOOMS[Z.list[Z.k]], lv = S.level, know = this.rand() < [.58, .74, .88][lv]; at(this.between([[12000, 21000], [8000, 16500], [4500, 11000]][lv]), { k: 'zoom', o: Z.opts.indexOf(know ? q[0] : this.one(q[4])) }); } };
void id;
