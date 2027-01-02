// The Rivalry Board: every finished game is one small line. Two lists can always be put together, so the TV and the phones keep each other up to date. Nothing here draws.
import { MINIS, TRIVIA } from './bonus.js';
export const KEEP = 3000; const DOGS = ['~jax', '~dogs'], GAMES = ['show', 'own', 'board', 'doodle', 'death', 'street', ...TRIVIA, ...MINIS];
const key = n => String(n).trim().toLowerCase(), side = L => L.map(key).sort().join('+');
const people = L => Array.isArray(L) && L.length > 0 && L.length < 3 && L.every(n => typeof n === 'string' && n.length > 0 && n.length < 14);
export const good = e => !!e && typeof e === 'object' && typeof e.i === 'string' && /^[a-z0-9]{6,16}$/.test(e.i) && Number.isFinite(e.t) && e.t > 0 && GAMES.includes(e.g) && people(e.a) && people(e.b) && !e.a.some(n => n.startsWith('~')) && (DOGS.includes(e.b[0]) ? e.b.length === 1 : !e.b.some(n => n.startsWith('~'))) && (e.w === 0 || e.w === 1);
const tidy = e => ({ i: e.i, t: Math.round(e.t), g: e.g, a: e.a.slice(), b: e.b.slice(), w: e.w, ...([0, 1, 2].includes(e.l) ? { l: e.l } : {}) });
// old and new together, each line once, oldest first. Anything strange is left out
export function merge(old, more) { const m = new Map; for (const e of [...old, ...(Array.isArray(more) ? more.slice(-KEEP) : [])]) if (good(e) && !m.has(e.i)) m.set(e.i, tidy(e)); return [...m.values()].sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1)).slice(-KEEP); }
// a phone only gets the lines its own person is in
export const about = (L, name) => L.filter(e => [...e.a, ...e.b].some(n => key(n) === key(name)));
const isShow = g => g === 'show' || g === 'own';
// how two sides stand. a and b are lists of names, and it does not matter who sat where
export function stand(L, a, b) { const A = side(a), B = side(b), out = { shows: [0, 0], all: [0, 0], games: {}, quiz: [0, 0], minis: [0, 0], run: null, best: null, n: 0 }; let run = null;
  for (const e of L) { const x = side(e.a), y = side(e.b), flip = x === B && y === A; if (!flip && !(x === A && y === B)) continue; const w = flip ? 1 - e.w : e.w; out.n++;
    if (isShow(e.g)) { out.shows[w]++; run = run?.w === w ? { w, n: run.n + 1 } : { w, n: 1 }; if (!out.best || run.n > out.best.n) out.best = { ...run }; } else { (out.games[e.g] ||= [0, 0])[w]++; out.all[w]++; out[MINIS.includes(e.g) ? 'minis' : 'quiz'][w]++; } }
  out.run = run; return out; }
// silly titles. who: 0, 1 or null when nobody has it
export function titles(s) { const ahead = ([a, b]) => a === b ? null : a > b ? 0 : 1, both = ([a, b]) => `${Math.max(a, b)} to ${Math.min(a, b)}`, own = Object.entries(s.games).filter(([, [a, b]]) => Math.max(a, b) >= 3).sort((p, q) => Math.abs(q[1][0] - q[1][1]) - Math.abs(p[1][0] - p[1][1]))[0];
  return [
    { k: 'hot', name: 'ON A ROLL', who: s.run && s.run.n > 1 ? s.run.w : null, text: s.run && s.run.n > 1 ? `${s.run.n} shows in a row` : 'Win two shows in a row' },
    { k: 'slime', name: 'SLIME SPONGE', who: s.shows[0] === s.shows[1] ? null : s.shows[0] < s.shows[1] ? 0 : 1, text: s.shows[0] === s.shows[1] ? 'Slimed the most in shows' : `Slimed ${Math.max(...s.shows)} times` },
    { k: 'brain', name: 'BIG BRAIN', who: ahead(s.quiz), text: ahead(s.quiz) === null ? 'Most trivia wins' : `Trivia: ${both(s.quiz)}` },
    { k: 'thumb', name: 'GOLDEN THUMBS', who: ahead(s.minis), text: ahead(s.minis) === null ? 'Most mini game wins' : `Mini games: ${both(s.minis)}` },
    { k: 'art', name: 'FRIDGE ARTIST', who: ahead(s.games.doodle || [0, 0]), text: ahead(s.games.doodle || [0, 0]) === null ? 'Most Doodle Duel wins' : `Doodle Duel: ${both(s.games.doodle)}` },
    { k: 'own', name: 'OWNS THE PLACE', who: own ? ahead(own[1]) : null, game: own && ahead(own[1]) !== null ? own[0] : null, text: own && ahead(own[1]) !== null ? both(own[1]) : 'Win one game three times' } ]; }
