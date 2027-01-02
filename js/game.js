// The show itself: rules, clock and points. Nothing here draws, so it can be tested without a screen.
import { TOPICS, NUMBERS } from './questions.js';
import { LINES, TALK } from './lines.js';
import { CARDS } from './cards.js';
import { Bonus, BONUS, MINIS, TRIVIA } from './bonus.js';
import { Jax, DRAWINGS } from './jax.js';
import { More } from './more.js';
import { Own } from './own.js';
// what you can play: the whole show, or one game by itself
export const GAMES = { show: 'The full show', own: 'Your own show', board: 'The Board', doodle: 'Doodle Duel', death: 'Sudden Death', street: 'Black Dog Board Game', ...BONUS };
// these do not use channels, so by themselves they start right away
export const NO_CHANNELS = ['emoji', 'order', 'higher', 'map', ...MINIS];
// channels about one story or one star have a much harder Board. The broad ones (sports, movies, history) keep the normal one
export const STORY = ['friends', 'potter', 'thrones', 'starwars', 'rings', 'hobbit', 'scandal', 'disney', 'marvel', 'dc', 'sopranos', 'anarchy', 'wicked', 'tvshows', 'satc', 'onlymurders', 'ariana', 'cudi', 'pokemon'];
export const VALUES = [200, 400, 800], ROUND = 330000, DEATH = 300000;
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(a|an|the|some|my|its|it s|is it)\b/g, ' ').replace(/\s+/g, ' ').trim();
export function apart(a, b) { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
// 2 right, 1 close, 0 no. Small spelling mistakes and an s at the end are fine
export function judgeGuess(guess, word) { const g = plain(guess); if (!g) return 0; let best = 0; for (const w0 of word.split('|')) { const w = plain(w0), j = s => s.replace(/ /g, '').replace(/s$/, ''), a = j(g), b = j(w), slack = b.length > 7 ? 2 : b.length > 4 ? 1 : 0; if (apart(a, b) <= slack || w.length > 2 && (` ${g} `).includes(` ${w} `)) return 2; if (apart(a, b) <= slack + 1 && b.length > 4 || w.includes(' ') && w.split(' ').some(p => p.length > 3 && g.split(' ').includes(p))) best = 1; } return best; }
// kinds of lines where Jax still speaks when he is also a player, and lines that only fit two people against each other
const BANKER = ['offer', 'bigcase', 'smallcase', 'call', 'deal', 'nodeal', 'keptbad', 'soldbad', 'soldgood', 'keptgood', 'setup', 'guide'], VERSUS = /three hundred|artist gets more|each other.s phones|Whoever loses, please|not playing|bring that up|watching your face|has thoughts/;
export const readTime = q => 1100 + q.length * 38;

export class Show {
  constructor({ rand = Math.random, used = [], numbers = [], said = {}, plan = [], onChange = () => { }, onEvent = () => { } } = {}) { this.rand = rand; this.used = new Set(used); this.onChange = onChange; this.onEvent = onEvent; this.now = 0; this.said = said; /* folks: the people with a phone. players: the two sides. Against each other they are the same thing */ const folks = [null, null, null, null]; this.S = { n: 0, phase: 'lobby', until: 0, len: 0, folks, players: folks, mode: 'versus', play: 'versus', duo: false, level: 1, music: 2, topics: [], plan, spoilers: true, nums: numbers.slice(), away: [] }; this.line('lobby'); }
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  one(a) { return a[Math.floor(this.rand() * a.length)]; }
  name(i) { return typeof i === 'string' ? i : this.S.players[i]?.name ?? ''; }
  // Judge or Jax says something, or just looks on. Never the same line twice in a show, and lines from earlier shows come last
  quiet() { this.S.say = { who: 'judge', mood: 'flat', id: (this.S.say?.id || 0) + 1, text: '' }; }
  // with Jax in the game he talks about himself, and only Judge about the rest
  line(kind, o = {}) { const S = this.S, bot = this.bot && S.phase !== 'lobby'; if (bot && o.a === 1 && LINES['jax' + kind] && this.rand() < .7) kind = S.duo && LINES['duo' + kind] && this.rand() < .6 ? 'duo' + kind : 'jax' + kind; const own = !bot || /^(jax|duo)/.test(kind) || BANKER.includes(kind), now = S.lines ||= [], old = this.said[kind] ||= [], left = LINES[kind].filter(l => !now.includes(l[2]) && (own || l[0] === 'judge') && !((bot || S.play === 'teams') && VERSUS.test(l[2])) && !(S.play === 'solo' && /with a finger|Both of you|Neither of you|You two/.test(l[2]))); if (!left.length || this.rand() > (TALK[kind] ?? 1)) return this.quiet(); const fresh = left.filter(l => !old.includes(l[2])), [who, mood, t] = fresh.length ? this.one(fresh) : left.sort((a, b) => old.indexOf(a[2]) - old.indexOf(b[2]))[0]; this.said[kind] = [...old.filter(x => x !== t), t]; now.push(t);
    S.say = { who, mood, id: (S.say?.id || 0) + 1, text: t.replace(/\{(\w)\}/g, (_, k) => k === 'a' ? this.name(o.a) : k === 'b' ? this.name(o.b ?? (typeof o.a === 'string' ? '' : 1 - o.a)) : o[k]).replace(/^"?[a-z]/, c => c.toUpperCase()) }; }
  go(phase, ms, more = {}) { const S = this.S; Object.assign(S, more); S.phase = phase; S.n++; S.len = ms; S.until = ms ? this.now + ms : 0; this.plan(); this.onChange(S); }
  changed() { this.onChange(this.S); }
  tick(now) { const S = this.S; this.now = now; if (this.held) return; if (S.race && S.phase === 'boardBuzz' && now >= S.race.at) this.buzzIn(); if (this.bot) { this.botTick(); this.jaxDraws(); } this.fast(); this.fuse(); this.hintTick(); this.flips(); this.huntTick(); this.boneTick(); if (S.until && now >= S.until) this.end(); }
  // ---- stop and go on
  get held() { return !!(this.S.paused || this.S.away.length); }
  hold(change) { const was = this.held; change(); if (!was && this.held) this.heldAt = this.now; if (was && !this.held) { const d = this.now - this.heldAt; if (this.S.until) this.S.until += d; if (this.S.clock) this.S.clock += d; if (this.S.botAt) this.S.botAt += d; } this.changed(); }
  save() { const S = this.S, at = this.held ? this.heldAt : this.now; return JSON.stringify({ ...S, away: [], left: S.until ? S.until - at : 0, clockLeft: S.clock ? S.clock - at : 0, botLeft: S.botAt ? Math.max(1, S.botAt - at) : 0 }); }
  load(t, now) { this.now = now; const S = JSON.parse(t); S.until = S.left ? now + Math.max(S.left, 2500) : 0; S.clock = S.clockLeft ? now + S.clockLeft : 0; S.botAt = S.botLeft ? now + S.botLeft : 0; delete S.botLeft; S.folks ||= S.players; S.play ||= 'versus'; S.music ??= 2; if (S.play === 'versus') S.players = S.folks; S.paused = false; S.away = []; S.race = null; S.duo ??= false; delete S.left; delete S.clockLeft; this.S = S; this.changed(); }
  // ---- people
  join(id, name, look) { const P = this.S.folks; let i = P.findIndex(p => p?.id === id); if (i < 0) { i = P.indexOf(null); if (i < 0 || this.S.phase !== 'lobby') return -1; const n = t => P.filter(p => p?.team === t).length; P[i] = { id, score: 0, pie: [], streak: 0, team: n(0) <= n(1) ? 0 : 1 }; } name = String(name || '').trim().slice(0, 12) || 'Player ' + (i + 1); for (let k = 2, n0 = name; P.some((p, j) => p && j !== i && p.name === name); k++) name = n0.slice(0, 10) + ' ' + k; Object.assign(P[i], { name, look: look || P[i].look || {} }); if (this.S.play === 'solo') Object.assign(this.S.players[0], { name: P[i].name, look: P[i].look }); if (this.S.away.includes(i)) this.hold(() => { this.S.away = this.S.away.filter(k => k !== i); }); this.changed(); return i; }
  left(i) { if (!this.S.folks[i]) return; if (this.S.phase === 'lobby') { this.S.folks[i] = null; this.changed(); } else if (!this.S.away.includes(i)) this.hold(() => this.S.away.push(i)); }
  score(i, d) { const P = this.S.players, was = P[0].score - P[1].score; P[i].score += d; const is = P[0].score - P[1].score; return is && Math.sign(is) !== Math.sign(was) && was !== 0; }
  behind() { const [a, b] = this.S.players; return a.score === b.score ? (this.rand() < .5 ? 0 : 1) : a.score < b.score ? 0 : 1; }

  // ---- everything a phone can do. i: which player
  act(i, m) { const S = this.S, P = S.folks[i]; if (!P || !m) return;
    if (m.k === 'pause') return this.hold(() => { S.paused = !S.paused; });
    if (m.k === 'music') { S.music = (S.music + 2) % 3; return this.changed(); }
    if (m.k === 'end') { if (S.phase === 'lobby') return; return this.again(); }
    if (this.held) return;
    if (m.k === 'skip') { if (['open', 'gallery', 'cup'].includes(S.phase) || S.phase.endsWith('Intro')) { P.skip = S.n; if (this.humans.every(h => S.folks[h].skip === S.n)) this.end(); else this.changed(); } return; }
    const f = this['on_' + S.phase]; if (!f) return; this.by = i; this.at = this.crew ? i : this.side(i); f.call(this, this.side(i), m); }
  on_lobby(i, m) { const T = this.S; if (m.k === 'peek') return this.peek(); if (m.k === 'mode' && ['versus', 'team'].includes(m.m)) { T.mode = m.m; this.onEvent('click'); return this.changed(); } if (m.k === 'level' && [0, 1, 2].includes(m.l)) { T.level = m.l; this.onEvent('click'); return this.changed(); }
    if (m.k === 'duo') { T.duo = m.on === true; this.onEvent('click'); return this.changed(); } if (m.k === 'swap') { const p = T.folks[this.by]; p.team = 1 - p.team; this.onEvent('click'); return this.changed(); }
    if (m.k === 'start' && this.humans.length) { if (!this.fair) return this.onEvent('wrong'); { const L = T.folks.filter(Boolean); if (L.length > 2 || T.folks.slice(2).some(Boolean)) T.folks = L.length > 1 ? L : [L[0], null]; else T.folks = T.folks.slice(0, 2); T.players = T.folks; } const new_ = o => ({ score: 0, pie: [], streak: 0, ...o }), H = this.humans; T.folks.forEach(p => { if (p) Object.assign(p, new_({ done: false })); }); T.play = H.length === 1 ? 'solo' : H.length > 2 ? 'teams' : T.mode; if (T.play === 'teams') T.players = [new_({ name: 'Blue Team' }), new_({ name: 'Red Team' })]; if (this.bot) { const f = T.folks[H[0]]; T.players = [new_(T.play === 'solo' ? { name: f.name, look: f.look } : { name: 'Team Human' }), new_({ name: T.duo ? 'Jax + Judge' : 'Jax', bot: true })]; } this.S.lines = []; const game = Object.hasOwn(GAMES, m.game) ? m.game : 'show'; this.S.game = game; this.S.bonus = []; this.S.bonusAt = 0; this.S.own = false; this.S.peek = false; this.S.round = null; this.S.base = null; if (game === 'own') return this.toBuild(m.fill); if (NO_CHANNELS.includes(game)) return this.opening(); if (game === 'show') { this.line('setup'); return this.go('setup', 0); } this.line('guide'); this.go('guide', 0); } }
  // the full show only: one more round before Sudden Death, or not
  // as many bonus rounds as you like, in the order you tap them. 'any' is a surprise, and there can be more than one
  get bonuses() { return [].concat(this.S.bonus || []); }
  on_setup(i, m) { const S = this.S, L = this.bonuses; if (m.k === 'bonusDone') { S.bonus = L; this.onEvent('click'); this.line('guide'); return this.go('guide', 0); } if (m.k !== 'bonus') return;
    if (m.b === null) S.bonus = []; else if (m.b === 'any' || m.b === 'mini') { const own = m.b === 'any' ? TRIVIA : MINIS; if (L.filter(b => b === m.b || own.includes(b)).length >= own.length) return; S.bonus = [...L, m.b]; } else if (Object.hasOwn(BONUS, m.b)) { if (L.includes(m.b)) S.bonus = L.filter(b => b !== m.b); else { const own = MINIS.includes(m.b) ? MINIS : TRIVIA, any = own === MINIS ? 'mini' : 'any', s = L.filter(b => b === any || own.includes(b)).length >= own.length ? L.lastIndexOf(any) : -1; S.bonus = [...L.filter((_, k) => k !== s), m.b]; } } else return; this.onEvent('click'); this.changed(); }
  on_guide(i, m) { const S = this.S, P = this.humans.map(h => S.folks[h]), me = S.folks[this.by];
    if (m.k === 'spoil') { S.spoilers = !S.spoilers; return this.changed(); }
    if (m.k === 'setup' && (S.game === 'show' || S.own)) { S.folks.forEach(p => { if (p) p.done = false; }); this.quiet(); return this.go(S.own ? 'build' : 'setup', 0); }
    if (m.k === 'clear') { S.topics = []; P.forEach(p => { p.done = false; }); return this.changed(); }
    if (m.k === 'done') { me.done = !me.done; if (P.every(p => p.done) && S.topics.length) return this.opening(); return this.changed(); }
    // both players may pick at any time. A channel can come with a list of its categories; no list means all of them
    if (S.topics.length < 6 && m.k === 'any') { const left = Object.keys(TOPICS).filter(t => !S.topics.some(q => q.t === t)); S.topics.push({ t: this.one(left), by: i, cats: [] }); }
    else if (m.k === 'topic' && Object.hasOwn(TOPICS, m.t)) { const at = S.topics.findIndex(q => q.t === m.t); if (m.off) { if (at < 0) return; S.topics.splice(at, 1); } else { const cats = Array.isArray(m.cats) ? [...new Set(m.cats)].filter(c => Object.hasOwn(TOPICS[m.t].cats, c)) : []; if (at >= 0) S.topics[at] = { ...S.topics[at], cats }; else if (S.topics.length < 6) S.topics.push({ t: m.t, by: i, cats }); else return; } }
    else return;
    P.forEach(p => { p.done = false; }); this.onEvent('click'); this.changed(); }
  opening() { { const L = this.bonuses; L.forEach((b, k) => { if (b === 'any') L[k] = this.bonusPick(L); if (b === 'mini') L[k] = this.miniPick(L); }); this.S.bonus = L; this.S.bonusAt = 0; } this.build(); this.S.shown = ['show', 'board'].includes(this.S.game) ? this.S.board.flatMap(c => c.cells) : []; this.line('open', { a: 0 }); this.go('open', 7000); }

  // ---- picking questions: the ones not seen before come first
  ask(id) { const [t, c, k] = id.split('/'), q = TOPICS[t].cats[c][k]; return { id, topic: t, cat: c, level: q[0], q: q[1], right: q[2], opts: q.slice(2, 6) }; }
  list(t, c, level) { return TOPICS[t].cats[c].map((q, k) => [q, `${t}/${c}/${k}`]).filter(([q]) => (!level || q[0] === level) && (this.S.spoilers || q[6] !== 's')).map(q => q[1]); }
  fresh(ids) { const f = ids.filter(q => !this.used.has(q)); return this.one(f.length ? f : ids); }
  use(id) { this.used.delete(id); this.used.add(id); }
  // six columns: one from every channel first, then the other ticked categories, then more from the same channels
  build() { const S = this.S, taken = [], ok = (t, c) => !taken.some(q => q[0] === t && q[1] === c) && this.rows(t).every(l => this.list(t, c, l).length), seen = (t, c) => this.rows(t).filter(l => this.list(t, c, l).every(q => this.used.has(q))).length, T = this.shuffle(S.topics);
    const best = (t, L) => { const c = this.shuffle(L).filter(c => ok(t, c)).sort((a, b) => seen(t, a) - seen(t, b))[0]; if (c && taken.length < 6) taken.push([t, c]); return !!c; }, all = q => Object.keys(TOPICS[q.t].cats), ticked = q => q.cats || [];
    for (const q of T) best(q.t, ticked(q)) || best(q.t, all(q));
    for (let go = true; go && taken.length < 6;) { go = false; for (const q of T) if (best(q.t, ticked(q))) go = true; }
    const open = T.filter(q => !ticked(q).length); for (const L of [open, T]) for (let go = true; go && taken.length < 6;) { go = false; for (const q of L) if (best(q.t, all(q))) go = true; }
    S.board = this.shuffle(taken).map(([t, c]) => ({ topic: t, cat: c, title: c, cells: this.cells(t, c) })); }
  rows(t) { return STORY.includes(t) ? [2, 3, 4] : [1, 2, 3]; }
  // when the 800s are all used up, the next hardest ones help out
  cells(t, c) { const got = []; for (const l of this.rows(t)) { let L = this.list(t, c, l).filter(q => !got.includes(q)); if (got.length === 2 && L.every(q => this.used.has(q))) L = L.concat(this.list(t, c, l === 4 ? 3 : 4).filter(q => !got.includes(q))); got.push(this.fresh(L)); } return got; }

  // ---- 1. The Board
  end() { const f = this['end_' + this.S.phase]; if (f) f.call(this); }
  end_open() { this.S.own ? this.startOwn() : this.startGame(); }
  startGame() { const g = this.S.game; if (g === 'show') this.closeRound('board'); if (g === 'doodle') return this.toDoodle(); if (g === 'death') return this.toDeath(); if (g === 'street') return this.to_street(); if (Object.hasOwn(BONUS, g)) return this.toBonus(g); this.line('board'); this.go('boardIntro', 11000); }
  end_boardIntro() { this.S.clock = this.now + ROUND; this.S.turn = this.behind(); this.toPick(); }
  toPick() { const S = this.S; if (!S.board.some(c => c.cells.some(Boolean)) || this.now >= S.clock) return S.game === 'board' ? this.finish() : this.toDoodle(); this.quiet(); this.go('boardPick', 15000, { q: null, who: null, result: null }); }
  on_boardPick(i, m) { if (m.k === 'pick' && i === this.S.turn && this.S.board[m.c]?.cells[m.r]) this.pick(m.c, m.r); }
  end_boardPick() { const L = []; this.S.board.forEach((c, i) => c.cells.forEach((q, r) => q && L.push([i, r]))); this.pick(...this.one(L)); }
  pick(c, r) { const S = this.S, q = this.ask(S.board[c].cells[r]); S.board[c].cells[r] = null; this.use(q.id); this.onEvent('pick'); this.quiet(); this.go('boardRead', readTime(q.q) + 700, { q: { ...q, opts: this.shuffle(q.opts), col: c, value: VALUES[r] }, tried: [], who: null, result: null, picked: null }); }
  end_boardRead() { this.S.race = null; this.onEvent('light'); this.go('boardBuzz', 8000); }
  // every phone says how long its own light was on. For a fifth of a second the fastest one can still come in, so a slow connection costs nothing
  on_boardBuzz(i, m) { if (m.k !== 'buzz') return; const S = this.S, gone = Math.max(0, this.now - (S.until - S.len)), own = Number.isFinite(m.t), t = own ? Math.max(0, Math.min(gone, m.t)) : gone; if (!own && !S.race) { S.race = { i, by: this.by, t }; return this.buzzIn(); } if (!S.race) S.race = { i, by: this.by, t, at: this.now + 200 }; else if (t < S.race.t) Object.assign(S.race, { i, by: this.by, t }); }
  buzzIn() { const S = this.S, r = S.race; S.race = null; this.onEvent('buzz', r.i); this.go('boardAnswer', 9000, { who: r.i, whoBy: r.by, steal: false }); }
  end_boardBuzz() { if (this.S.race) return this.buzzIn(); this.onEvent('nobody'); this.line('nobody'); this.go('boardReveal', 5000, { result: 'nobody' }); }
  on_boardAnswer(i, m) { const S = this.S; if (i !== S.who || S.play === 'team' && i === 0 && S.whoBy !== null && this.by !== S.whoBy) return; if (m.k === 'pass' && S.steal) return this.missed(null); if (m.k === 'answer' && S.q.opts[m.o] && !S.tried.includes(m.o)) { if (S.q.opts[m.o] === S.q.right) this.gotIt(i, m.o); else this.missed(m.o); } }
  end_boardAnswer() { this.missed(null, true); }
  gotIt(i, o) { const S = this.S, P = S.players[i], v = S.q.value, first = !P.pie.includes(S.q.col); if (first) P.pie.push(S.q.col); P.streak++; S.players[1 - i].streak = 0; const flip = this.score(i, v); this.onEvent('right', i); const h = { a: i, n: P.streak }; this.line(S.steal ? 'steal' : flip ? 'lead' : P.streak >= 3 ? 'streak' : v === 800 ? 'hard' : 'right', h); S.turn = i; this.go('boardReveal', 5200, { result: 'right', picked: o, gain: v, slice: first }); }
  missed(o, late) { const S = this.S, i = S.who, half = S.q.value / 2, passed = o === null && !late; if (!passed && !(S.steal && late)) { this.score(i, -half); S.players[i].streak = 0; } if (o !== null) S.tried.push(o); S.picked = o; if (!passed) this.onEvent('wrong', i);
    if (!S.steal) { this.line(late ? 'silent' : S.q.value === 200 ? 'easy' : 'wrong', { a: i }); this.go('boardAnswer', 9000, { who: 1 - i, whoBy: null, steal: true, lost: half }); }
    else { this.line('nobody'); this.go('boardReveal', 5200, { result: 'nobody' }); } }
  end_boardReveal() { this.toPick(); }

  // ---- 2. Doodle Duel
  toDoodle() { this.closeRound('doodle'); const S = this.S, a = S.play === 'solo' ? 1 : this.bot ? this.one([0, 1]) : this.behind(); S.clock = 0; S.doodle = { order: S.play === 'solo' ? [1, 1, 1, 1] : S.play === 'teams' ? [this.crewOf(a)[0], this.crewOf(1 - a)[0], this.crewOf(a).at(-1), this.crewOf(1 - a).at(-1)] : [a, 1 - a, a, 1 - a], k: 0, art: [], words: [] }; this.line('doodle'); this.go('doodleIntro', 12000); }
  end_doodleIntro() { this.toChoose(); }
  toChoose() { const S = this.S, D = S.doodle; if (D.k >= 4) { this.line('gallery'); return this.go('gallery', 12000); } D.who = D.order[D.k]; D.swapped = false; if (S.play === 'solo') { const old = q => this.used.has('art/' + q.word), L = DRAWINGS.filter(q => !D.words.includes(q.word)), f = L.filter(q => !old(q)), q = this.one(f.length ? f : L); this.use('art/' + q.word); D.pick = [q.word]; D.kinds = ['thing']; D.words.push(q.word); D.full = q.ink; D.seen = -1; } else { D.full = null; this.deal(); } D.ink = []; D.guesses = []; D.word = null; this.line('drawing', this.pair(D.who)); this.go('doodleChoose', D.full ? 4000 : 20000); }
  // the names of who draws and who guesses
  pair(d) { if (this.S.play === 'teams') { const s = this.side(d), m = this.crewOf(s).find(k => k !== d); return { a: this.artist(d).name, b: m === undefined ? this.S.players[1 - s].name : this.artist(m).name }; } return this.bot ? { a: this.artist(d).name, b: this.artist(1 - d).name } : { a: d }; }
  // a card has four things on it: a thing, a situation, an idea, and one from tonight's channels. Cards not seen before come first
  deal() { const S = this.S, D = S.doodle, first = w => w.split('|')[0], had = new Set(D.words.map(first)), used = new Set([...this.used].filter(u => u.startsWith('draw/')).map(u => first(u.slice(5)))), get = L => { const all = L.filter(w => !had.has(first(w))), f = all.filter(w => !used.has(first(w))), w = this.one(f.length ? f : all); had.add(first(w)); return w; }; D.pick = []; D.kinds = []; for (const [k, L] of [...Object.entries(CARDS), ['channel', S.topics.flatMap(q => TOPICS[q.t].draw)]]) { if (!L.length) continue; D.pick.push(get(L)); D.kinds.push(k); } D.words.push(...D.pick); }
  on_doodleChoose(i, m) { const D = this.S.doodle; if (this.at !== D.who || D.full) return; if (m.k === 'swap' && !D.swapped) { D.swapped = true; this.deal(); this.onEvent('click'); return this.go('doodleChoose', 20000); } if (m.k === 'word' && D.pick[m.w]) this.word(m.w); }
  end_doodleChoose() { this.word(0); }
  word(w) { const D = this.S.doodle; D.word = D.pick[w]; this.use('draw/' + D.word); this.onEvent('light'); this.go('doodleDraw', 60000); }
  on_doodleDraw(i, m) { const S = this.S, D = S.doodle;
    if (this.at === D.who) { if (m.k === 'ink' && Array.isArray(m.p) && m.p.length < 600 && D.ink.length < 700) { const k = D.ink.findIndex(s => s.id === m.id); let s = D.ink[k]; if (!s) { s = { id: m.id, c: /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#1d1830', w: Math.max(4, Math.min(60, +m.w || 12)), p: [] }; D.ink.push(s); } for (const v of m.p) if (s.p.length < 6000) s.p.push(Math.max(0, Math.min(1000, Math.round(+v || 0)))); this.onEvent('ink'); } else if (m.k === 'undo') { D.ink.pop(); this.onEvent('ink'); } else if (m.k === 'clear') { D.ink = []; this.onEvent('ink'); } return; }
    if (m.k === 'guess') { const t = String(m.t || '').trim().slice(0, 30); if (!t) return; const r = judgeGuess(t, D.word); D.guesses.push({ t, close: r === 1, by: i }); if (r < 2) { this.onEvent('guess'); return this.changed(); } this.done(true, i); } }
  end_doodleDraw() { this.done(false); }
  done(ok, by) { const S = this.S, D = S.doodle, d = D.who, t = D.word.split('|')[0], secs = Math.max(1, Math.round((S.len - (S.until - this.now)) / 1000)); D.art.push({ who: d, word: t, ink: D.ink, ok }); if (this.bot) { D.fast = secs <= this.mark(); D.gain = ok ? D.fast ? 500 : 250 : 400; D.secs = secs; if (D.full && ok) D.art.at(-1).ink = D.ink = D.full; this.score(ok ? 0 : 1, D.gain); this.onEvent(ok ? 'right' : 'wrong', 0); } else if (S.play === 'teams') { const own = by === this.side(d); D.won = ok ? by : null; D.gain = own ? 500 : 300; if (ok) this.score(by, D.gain); this.onEvent(ok ? 'right' : 'wrong', by); } else if (ok) { this.score(d, 500); this.score(1 - d, 300); this.onEvent('right', d); } else { this.score(1 - d, -300); this.onEvent('wrong', 1 - d); } this.line(ok ? 'guessed' : 'missed', { ...this.pair(d), t: `"${t}"`, n: secs }); D.ok = ok; D.k++; this.go('doodleReveal', 6000); }
  end_doodleReveal() { this.toChoose(); }
  end_gallery() { this.S.game === 'doodle' ? this.finish() : this.nextBonus(); }
  // one game by itself: the most points wins, and a tie goes to the closest number
  finish() { const [a, b] = this.S.players; this.S.clock = 0; if (a.score === b.score) this.toClosest(); else this.slime(a.score < b.score ? 0 : 1); }

  // ---- 3. Sudden Death
  toDeath() { this.closeRound('death'); const S = this.S, [a, b] = S.players; S.players.forEach((p, i) => { p.max = 2 + (p.score > S.players[1 - i].score ? 1 : 0) + (p.pie.length === 6 ? 1 : 0); p.lives = p.max; }); void a; void b; S.dn = 0; this.line('death'); this.go('deathIntro', 12000); }
  end_deathIntro() { this.S.clock = this.now + DEATH; this.toQuestion(); }
  // the next question that has not come up tonight, from the channels and categories that were picked
  nextQ(only) { const S = this.S, here = S.asked ||= [], get = f => S.topics.flatMap(q => f(q).flatMap(c => this.list(q.t, c))), free = L => L.filter(q => !here.includes(q) && !S.shown.includes(q)), all = q => Object.keys(TOPICS[q.t].cats), ids = get(all), mine = free(get(q => q.cats?.length ? q.cats : all(q))), pool = mine.length ? mine : free(ids), some = only ? pool.filter(id => { const [t, c, k] = id.split('/'); return only(TOPICS[t].cats[c][k], id); }) : [], q = this.ask(this.fresh(some.length ? some : pool.length ? pool : ids)); here.push(q.id); this.use(q.id); return q; }
  toQuestion() { const S = this.S; if (this.now >= S.clock) return this.toClosest(); const q = this.nextQ(); S.dn++; S.tans = [null, null]; S.split = false; S.players.forEach(p => { p.ans = null; }); this.quiet(); this.go('deathRead', readTime(q.q), { q: { ...q, opts: this.shuffle(q.opts) }, result: null }); }
  end_deathRead() { this.onEvent('light'); this.go('deathAnswer', Math.max(5, 16 - this.S.dn) * 1000); }
  on_deathAnswer(i, m) { const S = this.S, P = S.players; if (m.k === 'answer' && P[i].ans === null && S.q.opts[m.o]) { if (this.bot && i === 0) { const o = this.agree(m.o); if (o === null) return; P[0].ans = o; } else P[i].ans = m.o; this.onEvent('lock'); if (P.every(p => p.ans !== null) || this.bot && i === 0 && S.phase === 'offerAnswer') this.end(); else this.changed(); } }
  end_deathAnswer() { const S = this.S; if (this.bot && S.players[0].ans === null) S.players[0].ans = this.final(); const ok = S.players.map(p => p.ans !== null && S.q.opts[p.ans] === S.q.right); S.players.forEach((p, i) => { p.ok = ok[i]; if (!ok[i]) p.lives--; }); this.onEvent(ok[0] && ok[1] ? 'right' : 'wrong'); if (ok[0] === ok[1]) this.line(ok[0] ? 'bothright' : 'bothwrong'); else this.line('hurt', { a: ok[0] ? 1 : 0 }); this.go('deathReveal', 5000, { result: 'shown' }); }
  end_deathReveal() { const S = this.S, [a, b] = S.players.map(p => p.lives); if (a <= 0 && b <= 0) this.toClosest(); else if (a <= 0 || b <= 0) this.slime(a <= 0 ? 0 : 1); else this.toQuestion(); }
  toClosest() { const S = this.S; S.clock = 0; let left = NUMBERS.map((_, i) => i).filter(i => !S.nums.includes(i)); if (!left.length) { S.nums = []; left = NUMBERS.map((_, i) => i); } const k = this.one(left); S.nums.push(k); S.tans = [null, null]; S.players.forEach(p => { p.num = null; }); this.line('closest'); this.go('closest', 30000, { num: { q: NUMBERS[k][0], right: NUMBERS[k][1] } }); }
  on_closest(i, m) { const P = this.S.players, v = Number(m.v); if (m.k === 'number' && P[i].num === null && m.v !== '' && Number.isFinite(v)) { if (this.bot && i === 0) { const T = this.S.tans; if (T[this.by] !== null) return; T[this.by] = v; this.mean(); if (this.humans.some(h => T[h] === null)) { P[0].num = null; this.onEvent('lock'); return this.changed(); } } else P[i].num = v; this.onEvent('lock'); if (P.every(p => p.num !== null)) this.end(); else this.changed(); } }
  // a team's number is the middle between their two
  mean() { const L = this.humans.map(h => this.S.tans[h]).filter(v => v !== null); this.S.players[0].num = L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null; }
  end_closest() { const S = this.S; if (this.bot) this.mean(); const d = S.players.map(p => p.num === null ? Infinity : Math.abs(p.num - S.num.right)); S.num.win = d[0] === d[1] ? null : d[0] < d[1] ? 0 : 1; this.onEvent('light'); this.go('closestReveal', 6000); }
  end_closestReveal() { const w = this.S.num.win; this.S.tries = (this.S.tries || 0) + 1; if (w !== null) this.slime(1 - w); else if (this.S.tries < 3) this.toClosest(); else this.slime(this.behind()); }
  slime(i) { const S = this.S; if (S.own && !S.last) return this.toCup(1 - i); this.noteGame(S.own ? 'own' : S.game === 'show' ? 'death' : S.game, 1 - i); if (S.game === 'show') this.noteGame('show', 1 - i); this.line('slimed', { a: i }); this.S.clock = 0; this.S.loser = i; this.onEvent('slime'); this.go('slime', 7500); }
  end_slime() { this.line('winner', { a: 1 - this.S.loser }); this.onEvent('win'); this.go('winner', 0); }
  on_winner(i, m) { if (m.k === 'peek') return this.peek(); if (m.k === 'again') this.again(); if (m.k === 'rebuild' && this.S.own) { const by = this.by; this.again(); this.by = by; this.on_lobby(i, { k: 'start', game: 'own' }); } }
  peek() { this.S.peek = !this.S.peek; this.onEvent('click'); this.changed(); }
  again() { const S = this.S, folks = S.folks.map((p, i) => p && !S.away.includes(i) ? { id: p.id, name: p.name, look: p.look, team: p.team ?? i % 2, score: 0, pie: [], streak: 0 } : null); while (folks.length < 4) folks.push(null); this.S = { n: S.n, phase: 'lobby', until: 0, len: 0, folks, players: folks, mode: S.mode, play: 'versus', duo: S.duo, level: S.level, music: S.music, topics: S.topics, plan: S.plan || [], rival: S.rival, spoilers: S.spoilers, nums: S.nums, away: [], say: S.say }; this.line('lobby'); this.go('lobby', 0); }

  // ---- what one phone may see. Never the right answer, and never the other player's secret
  // who: which phone. i: its side. In a team the two phones share a side, and at tells them apart
  view(who) { const S = this.S, i = this.side(who), at = this.crew ? who : i, me = S.folks[who], mate = this.mateOf(who), p = S.players[i], o = S.players[1 - i], v = { key: S.phase + S.n, name: me.name, look: me.look, me: i, score: p.score, money: S.game === 'street' && !S.sub && !!S.street, team: S.play, music: S.music, other: this.bot ? mate?.name : S.play === 'teams' ? 'the others' : o?.name, held: S.paused ? 'pause' : S.away.length ? S.folks[S.away[0]].name : null, left: S.until ? S.until - (this.held ? this.heldAt : this.now) : 0, len: S.len, screen: 'watch', text: 'Look at the TV' };
    const D = S.doodle, q = S.q, extra = this.ownView(i, v, who) || this.bonusView(i, v, who, mate) || this.moreView(i, v, who, mate); if (extra) return extra;
    switch (S.phase) {
      case 'lobby': return { ...v, key: 'lobby', screen: 'lobby', peek: !!S.peek, n: this.humans.length, fair: this.fair, crews: [0, 1].map(t => S.folks.filter(p => p?.team === t).map(p => p.name)), team_: me.team, duo: S.duo, ready: this.humans.length > 1, mode: S.mode, level: S.level };
      case 'setup': return { ...v, key: 'setup', screen: 'setup', left: 0, bonus: this.bonuses, plots: this.plotsLeft() };
      case 'guide': return { ...v, key: 'guide', screen: 'guide', own: S.own ? S.plan.length : 0, bonus: this.bonuses, topics: S.topics, game: S.game, done: !!me.done, otherDone: S.folks.every((p, k) => !p || k === who || p.done) && this.humans.length > 1, spoilers: S.spoilers };
      case 'open': case 'boardIntro': case 'doodleIntro': case 'deathIntro': case 'gallery': return { ...v, screen: 'skip', did: me.skip === S.n, text: { open: 'The show is starting', boardIntro: 'The Board: wait for the light, then buzz', doodleIntro: 'Doodle Duel: draw it or guess it', deathIntro: `Sudden Death: you have ${p.lives} lives`, gallery: 'Enjoy the art' }[S.phase] };
      case 'boardPick': return i === S.turn ? { ...v, screen: 'pick', board: S.board.map(c => ({ t: c.title, topic: S.topics.length > 1 ? TOPICS[c.topic].name : '', cells: c.cells.map(Boolean) })) } : { ...v, text: `${o.name} is picking a square` };
      case 'boardRead': return { ...v, screen: 'buzz', on: false, value: q.value, cat: q.cat };
      case 'boardBuzz': return { ...v, screen: 'buzz', on: true, value: q.value, cat: q.cat };
      case 'boardAnswer': return i === S.who && !(S.play === 'team' && S.whoBy !== null && S.whoBy !== who) ? { ...v, screen: 'answer', q: q.q, cat: q.cat, opts: q.opts, off: S.tried, steal: S.steal, value: q.value } : { ...v, text: i === S.who ? `${mate.name} has to answer` : S.steal ? `${o.name} can steal it` : `${o.name} buzzed first` };
      case 'doodleChoose': return at === D.who ? { ...v, screen: 'choose', words: D.pick.map(w => w.split('|')[0]), kinds: D.kinds, swap: !D.swapped } : { ...v, text: `${this.artist(D.who).name} is choosing what to draw` };
      case 'doodleDraw': return at === D.who ? { ...v, screen: 'draw', word: D.word.split('|')[0], ink: D.ink } : { ...v, screen: 'guess', other: this.artist(D.who).name, guesses: D.guesses.slice(-4) };
      case 'deathRead': return { ...v, text: 'Read the question on the TV', lives: p.lives };
      case 'deathAnswer': if (this.bot) return { ...this.teamAnswer(v, who, mate), lives: p.lives }; return { ...v, screen: 'answer', q: q.q, cat: q.cat, opts: q.opts, off: [], mine: p.ans, lives: p.lives };
      case 'deathReveal': return { ...v, text: p.ok ? 'Right!' : 'That cost you a life', good: p.ok, lives: p.lives };
      case 'closest': return { ...v, screen: 'number', q: S.num.q, mine: this.bot ? S.tans[who] : p.num, both: S.play === 'team' };
      case 'slime': return { ...v, text: S.loser === i ? 'Here it comes' : 'Enjoy this', slimed: S.loser === i };
      case 'winner': return { ...v, screen: 'over', own: !!S.own, peek: !!S.peek, won: S.loser !== i, slimed: S.loser === i };
      default: return v; } }
  // answering together: first alone, and if you do not agree, with each other's answer in sight
  teamAnswer(v, who, mate) { const S = this.S, q = S.q, L = { ...v, q: q.q, cat: q.cat, opts: q.opts }; return S.split ? { ...L, key: v.key + 'split' + S.tans, screen: 'agree', mine: S.tans[who], theirs: S.tans[1 - who], other: mate?.name } : { ...L, screen: 'answer', off: [], mine: S.tans[who], wait: S.tans[who] !== null && mate ? mate.name : '' }; }
}

for (const part of [Bonus, Jax, More, Own]) Object.defineProperties(Show.prototype, Object.getOwnPropertyDescriptors(part));
Object.assign(Show.prototype, { readTime, judgeGuess });
