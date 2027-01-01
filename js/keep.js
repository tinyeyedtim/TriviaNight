// Keeping the record: the TV has a list, every phone has the part with its own person. When a phone joins they compare, and both end up with everything.
import { merge, about, stand } from './record.js';
const sum = L => { let h = 7; for (const e of L) for (const c of e.i) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return L.length + '-' + h; };
export function keeper(get, set) { let L = merge([], get('log')); const save = M => { const more = M.length !== L.length || M.at(-1)?.i !== L.at(-1)?.i; L = M; set('log', L); return more; };
  return {
    get all() { return L; },
    add(e) { const line = { ...e, i: Date.now().toString(36).slice(-7) + Math.random().toString(36).slice(2, 8).padEnd(6, '0'), t: Math.round(Date.now() / 1000) }; save(merge(L, [line])); return line; },
    take(M, name) { if (!Array.isArray(M)) return false; return save(merge(L, about(M.filter(e => e && Array.isArray(e.a) && Array.isArray(e.b)), name))); },
    mine: name => about(L, name), sum: name => sum(about(L, name)) }; }
// what the board shows: the two sides as they are picked right now
export function rivalry(S, L, sides) { const F = S.folks.filter(Boolean), names = p => p.map(f => f.name); let a, b, bot = 0; if (!F.length) return null; if (sides) { const has = n => F.find(f => f.name === n); bot = sides[1][0] === '~dogs' ? 2 : sides[1][0] === '~jax' ? 1 : 0; a = sides[0].map(has).filter(Boolean); b = bot ? [] : sides[1].map(has).filter(Boolean); } else if (F.length > 2) [a, b] = [0, 1].map(t => F.filter(p => p.team === t)); else if (F.length === 2 && S.mode !== 'team') [a, b] = [[F[0]], [F[1]]]; else { a = F; b = []; bot = S.duo ? 2 : 1; }
  const A = names(a), B = bot ? [bot > 1 ? '~dogs' : '~jax'] : names(b), s = stand(L, A, B), look = p => ({ looks: p.map(f => f.look) }), dogs = n => { const q = ['~jax', '~dogs'].map(d => stand(L, n, [d])); return [0, 1].map(i => q[0].all[i] + q[1].all[i]); };
  const others = [...F.map(f => ({ name: f.name, s: dogs([f.name]) })), ...(F.length === 2 ? [{ name: 'together', s: dogs(names(F)) }] : [])].filter(o => o.s[0] + o.s[1]);
  return { names: [A.join(' + ') || 'nobody', bot ? bot > 1 ? 'Jax + Judge' : 'Jax' : B.join(' + ') || 'nobody'], faces: [a.length ? look(a) : { bot: 1 }, bot ? { bot } : b.length ? look(b) : { bot: 1 }], s, others }; }
