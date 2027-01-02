// Where the Heck Are We? A photo from somewhere in the USA, and a map on your phone. Added to the Show through more.js. Nothing here draws.
import { PLACES, STATES, SHAPES, MAPS } from './places.js';
export const STOPS = 5, NEAR = 400, INSTATE = 100, LATE = .7, LOOK = 36000, HINTAT = 18000;
const rad = Math.PI / 180;
// from the globe to the flat map, and back again. Alaska and Hawaii sit in their own corner
export const flat = (lat, lon, st) => { const [n, c, r0, cx, cy, k, tx, ty, rot] = MAPS[st] || MAPS.US; let l = lon + rot; if (l > 180) l -= 360; if (l < -180) l += 360; const q = Math.sqrt(Math.max(0, c - 2 * n * Math.sin(lat * rad))) / n; return [tx + k * (q * Math.sin(n * l * rad) - cx), ty - k * (r0 - q * Math.cos(n * l * rad) - cy)]; };
const corner = (x, y) => { const a = (x - 487.5) / 1300, b = (y - 305) / 1300; return b > .12 && a > -.425 && a < -.214 ? 'AK' : b > .166 && a >= -.214 && a < -.115 ? 'HI' : 'US'; };
export const globe = (x, y) => { const [n, c, r0, cx, cy, k, tx, ty, rot] = MAPS[corner(x, y)], a = (x - tx) / k + cx, b = r0 - ((ty - y) / k + cy), s = Math.max(-1, Math.min(1, (c - (a * a + b * b) * n * n) / (2 * n))); let lon = Math.atan2(a, b) / n / rad - rot; if (lon < -180) lon += 360; return [Math.asin(s) / rad, lon]; };
export const miles = ([a, b], [c, d]) => { const h = Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2; return 7917.5 * Math.asin(Math.sqrt(Math.min(1, h))); };
let rings = null; const shapes = () => rings ||= Object.entries(SHAPES).map(([s, d]) => [s, d.split('M').slice(1).map(r => r.replace('Z', '').split('L').map(p => p.split(',').map(Number)))]);
// a tap in the water just off the coast still counts for that state
export const stateAt = (x, y) => exact(x, y) || [0, 1, 2, 3, 4, 5, 6, 7].map(k => exact(x + Math.cos(k * .785) * 4, y + Math.sin(k * .785) * 4)).find(Boolean) || null;
const exact = (x, y) => { for (const [s, R] of shapes()) { let on = false; for (const r of R) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; if (on) return s; } return null; };
const pid = k => 'place/' + PLACES[k][0] + PLACES[k][1];
export const Where = {
  // five places, from easy to hard, never two from one state. The ones not seen before come first
  places() { const age = [...this.used], new_ = k => !this.used.has(pid(k)), out = [], st = new Set; for (const lv of [1, 1, 2, 2, 3]) { const L = this.shuffle(PLACES.map((_, k) => k)).filter(k => PLACES[k][4] === lv && !out.includes(k) && !st.has(PLACES[k][1])), f = L.filter(new_), k = f.length ? f[0] : L.sort((a, b) => age.indexOf(pid(a)) - age.indexOf(pid(b)))[0]; out.push(k); st.add(PLACES[k][1]); } return out; },
  to_map() { this.S.map = { list: this.places(), k: -1, sum: [0, 0] }; this.line('map'); this.go('mapIntro', 13000); },
  end_mapIntro() { this.nextPlace(); },
  nextPlace() { const M = this.S.map; if (++M.k >= this.few(STOPS, 2)) return this.afterBonus(); this.use(pid(M.list[M.k])); Object.assign(M, { pin: [null, null], lock: [false, false], late: [false, false], hint: false, got: [0, 0], far: [null, null], hit: [false, false], by: this.bot ? this.humans[M.k % this.humans.length] : null }); this.quiet(); this.onEvent('pick'); this.go('mapPlay', LOOK); },
  place() { return PLACES[this.S.map.list[this.S.map.k]]; },
  // half way the hint comes up for everybody who has not locked in yet
  hintTick() { const S = this.S; if (S.phase === 'mapPlay' && !S.map.hint && this.now >= S.until - S.len + HINTAT) { S.map.hint = true; this.onEvent('pick'); this.changed(); } },
  on_mapPlay(i, m) { const M = this.S.map; if (!['pin', 'lock'].includes(m.k) || M.lock[i] || this.bot && i === 0 && this.by !== M.by) return; if (Number.isFinite(m.x) && Number.isFinite(m.y)) M.pin[i] = [Math.max(0, Math.min(975, m.x)), Math.max(0, Math.min(610, m.y))]; if (m.k === 'pin' || !M.pin[i]) return; M.lock[i] = true; M.late[i] = M.hint; this.onEvent('lock'); if (M.lock.every(Boolean)) this.end(); else this.changed(); },
  end_mapPlay() { const M = this.S.map, [, st, lat, lon] = this.place(); [0, 1].forEach(i => { const p = M.pin[i]; if (!p) return; if (!M.lock[i]) M.late[i] = M.hint; const d = M.far[i] = Math.round(miles(globe(...p), [lat, lon])); M.hit[i] = stateAt(...p) === st || d <= 25; M.got[i] = Math.round((NEAR * Math.exp(-Math.max(0, d - 20) / 400) + (M.hit[i] ? INSTATE : 0)) * (M.late[i] ? LATE : 1) / 10) * 10; M.sum[i] += M.got[i]; this.score(i, M.got[i]); });
    const [a, b] = M.far, near = a === null ? 1 : b === null ? 0 : a <= b ? 0 : 1; this.onEvent(M.hit[0] || M.hit[1] ? 'right' : 'wrong'); if (M.far[near] !== null && M.far[near] <= 60) this.line('mapgood', { a: near }); else if (M.far[1 - near] > 900) this.line('mapbad', { a: 1 - near }); else this.quiet(); this.go('mapShow', 10000); },
  end_mapShow() { this.nextPlace(); },
  whereView(i, v, who, mate) { const S = this.S, M = S.map; switch (S.phase) {
    case 'mapIntro': return { ...v, screen: 'skip', did: S.folks[who].skip === S.n, text: 'Look at the TV, and tap the map' };
    case 'mapPlay': return this.bot && M.by !== who ? { ...v, text: `${mate.name} has the map. You may help` } : { ...v, screen: 'map', pin: M.pin[i], shut: M.lock[i], hint: M.hint ? this.place()[5] : '' };
    case 'mapShow': return { ...v, text: M.far[i] === null ? 'You did not tap the map' : `${M.far[i].toLocaleString('en-US')} miles off${M.hit[i] ? ', right state' : ''}: ${M.got[i]} points`, good: M.got[i] >= 200 }; } return null; },
  // Jax smells his way there: some nights he is close, and some nights he is in the wrong time zone
  whereJax(at) { const S = this.S; if (S.phase !== 'mapPlay') return; const P = this.place(), [x, y] = flat(P[2], P[3], P[1]), L = S.level, off = [[180, 950], [60, 620], [10, 330]][L], d = (off[0] + (off[1] - off[0]) * this.rand() ** 1.6) * (.7 + P[4] * .15) / (P[1] === 'AK' ? 8 : 2.9), t = this.rand() * 6.283, pin = { k: 'lock', x: x + Math.cos(t) * d, y: y + Math.sin(t) * d * .7 }; at(this.between([[17000, 31000], [12000, 27000], [7000, 17000]][L]), pin); },
};
export { PLACES, STATES, SHAPES };
