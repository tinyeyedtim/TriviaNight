// The music: which song belongs to which part of the show, and how loud. The songs and their makers are in credits.html.
// One song plays at a time, straight from its file, so it takes hardly any memory (that matters on an Xbox).
import { Sound } from './sound.js';
const SONGS = { lobby: ['mopeds'], setup: ['flashy'], build: ['flashy'], cup: ['dance-dance'], guide: ['flashy'], open: ['super-sonic', 'game-day'], board: ['milkshake', 'stylin', 'this-that'], doodle: ['touch-of-funk'], gallery: ['touch-of-funk'], offer: ['mastermath'], plot: ['kaleidoscope'], bomb: ['game-day'], order: ['stylin'], higher: ['milkshake'], map: ['this-that'], spin: ['super-sonic'], wave: ['kaleidoscope'], hue: ['touch-of-funk'], ships: ['mastermath'], goof: ['this-that'], golf: ['mopeds'], curl: ['stylin'], air: ['game-day'], pong: ['super-sonic'], hockey: ['rap-beat'], uhoh: ['stylin'], liar: ['mastermath'], roll: ['touch-of-funk'], hunt: ['milkshake'], bowl: ['rewind'], tower: ['mastermath'], zoom: ['this-that'], bone: ['rewind'], street: ['mopeds', 'flashy'], partner: ['this-that'], death: ['rap-beat'], closest: ['rap-beat'], winner: ['dance-dance'] };
// while somebody reads or thinks the music steps back
const SOFT = ['boardRead', 'boardBuzz', 'boardAnswer', 'offerRead', 'offerAnswer', 'offerCall', 'deathRead', 'deathAnswer', 'closest', 'plotShow', 'bombHold', 'orderPlay', 'higherAsk', 'mapPlay', 'spinAsk', 'spinSolve', 'spinRace'], FULL = ['lobby', 'open', 'winner', 'gallery'];
export const MUSIC = ['off', 'quiet', 'on'];
let el = null, song = '', list = null, turn = Math.floor(Math.random() * 6), goal = 0, fade = 0, last = '', old = [];
const level = (phase, how) => (SOFT.includes(phase) ? .13 : FULL.includes(phase) ? .42 : .28) * (how === 1 ? .45 : 1);
// fades run only while something has to change
const run = () => { fade ||= setInterval(() => { let busy = false; if (el) { const d = goal - el.volume; if (Math.abs(d) > .012) { el.volume = Math.max(0, Math.min(1, el.volume + Math.sign(d) * .012)); busy = true; } else { el.volume = goal; if (!goal) el.pause(); } } old = old.filter(o => { o.volume = Math.max(0, o.volume - .02); if (o.volume > 0) return true; o.pause(); o.removeAttribute('src'); o.load(); return false; }); if (!busy && !old.length) { clearInterval(fade); fade = 0; } }, 40); };
const play = name => { if (el) old.push(el); song = name; const a = el = new Audio(`music/${name}.mp3`); a.volume = 0; a.loop = list.length === 1; a.onended = () => { if (a === el) { play(list[++turn % list.length]); run(); } }; a.play().catch(() => { }); };
export const Music = {
  get now() { return { song, goal, volume: el?.volume ?? 0, playing: !!el && !el.paused && !el.ended, old: old.length, fading: !!fade }; },
  // called all the time, does something only when the part of the show, a pause or a switch changes
  tune(phase, held, how) { const key = phase + held + how + (Sound.ready && !Sound.muted); if (key === last) return; last = key; if (!Sound.ready) return; const L = SONGS[phase.replace(/[A-Z].*/, '')];
    if (!L || held || !how || Sound.muted) { goal = 0; if (!L) { list = null; song = ''; if (el) old.push(el); el = null; } return run(); }
    goal = level(phase, how); if (!list || !L.includes(song)) { list = L; play(L[++turn % L.length]); } else { list = L; if (el.paused) el.play().catch(() => { }); } run(); } };
