// The link between the TV and the phones. The TV is in charge. Phones talk straight to it, no server of ours in between.
// ?link=local keeps everything inside one browser, for testing without the internet.
const NAME = c => 'trivia-battle-night-' + c.toLowerCase(), LETTERS = 'BCDFGHJKLMNPRSTVWXZ', local = new URLSearchParams(location.search).get('link') === 'local';
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), v => LETTERS[v % LETTERS.length]).join('');
class Wire { constructor(send, close) { this.send = m => { try { send(m); } catch { } }; this.close = close || (() => { }); this.seen = performance.now(); } }
export class TV {
  constructor(code, { onMessage, onGone, onState, known }) { Object.assign(this, { code, onMessage, onGone, onState, known }); this.all = new Set; this.watch = setInterval(() => { for (const w of this.all) if (performance.now() - w.seen > 6000) this.drop(w); }, 1000); local ? this.near() : this.open(); }
  add(w) { this.all.add(w); return w; }
  drop(w) { if (!this.all.delete(w)) return; try { w.close(); } catch { } this.onGone(w); }
  got(w, d) { if (!d || typeof d !== 'object') return; w.seen = performance.now(); if (!this.all.has(w)) this.add(w); if (d.k === 'ping') return w.send({ k: this.known(w) ? 'pong' : 'who' }); this.onMessage(w, d); }
  open() { this.onState('waiting'); const p = this.peer = new Peer(NAME(this.code)); p.on('open', () => this.onState('ready')); p.on('error', e => { if (e.type === 'unavailable-id') { p.destroy(); this.tries = (this.tries || 0) + 1; if (this.tries < 6) setTimeout(() => this.open(), 1500); else { this.tries = 0; this.code = newCode(); this.onState('code'); this.open(); } } else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { this.onState('offline'); setTimeout(() => { if (p.destroyed) this.open(); }, 4000); } });
    p.on('disconnected', () => setTimeout(() => { try { if (!p.destroyed) p.reconnect(); } catch { } }, 2000)); p.on('connection', c => { const w = new Wire(m => c.open && c.send(m), () => c.close()); c.on('open', () => { w.seen = performance.now(); this.add(w); }); c.on('data', d => this.got(w, d)); c.on('close', () => this.drop(w)); }); }
  near() { const b = this.b = new BroadcastChannel(NAME(this.code)), W = {}; b.onmessage = ({ data: [to, from, d] }) => { if (to !== 'tv') return; this.got(W[from] ||= new Wire(m => b.postMessage([from, 'tv', m]), () => { delete W[from]; }), d); }; this.onState('ready'); }
}
export class Phone {
  constructor(code, { onState, onMessage }) { Object.assign(this, { code, onState, onMessage }); this.dial(); this.beat = setInterval(() => { this.send({ k: 'ping' }); if (this.up && performance.now() - this.heard > 6500) this.redial(); }, 1500); addEventListener('visibilitychange', () => { if (!document.hidden && this.up && performance.now() - this.heard > 3000) this.redial(); }); }
  ready() { this.up = true; this.was = true; this.heard = performance.now(); this.onState('on'); }
  hear(d) { this.heard = performance.now(); if (d.k !== 'pong') this.onMessage(d); }
  dial() { this.onState(this.was ? 'again' : 'joining'); if (local) { const me = Math.random().toString(36).slice(2), b = new BroadcastChannel(NAME(this.code)); b.onmessage = ({ data: [to, , d] }) => to === me && this.hear(d); this.out = m => b.postMessage(['tv', me, m]); this.shut = () => b.close(); return setTimeout(() => this.ready(), 50); }
    const p = new Peer, late = setTimeout(() => this.redial(), 12000); this.shut = () => { clearTimeout(late); p.destroy(); }; p.on('open', () => { const c = p.connect(NAME(this.code), { reliable: true, serialization: 'json' }); c.on('open', () => { clearTimeout(late); this.out = m => c.open && c.send(m); this.ready(); }); c.on('data', d => this.hear(d)); c.on('close', () => this.redial()); }); p.on('error', e => { if (e.type === 'peer-unavailable' && !this.was) { this.stop(); return this.onState('no-room'); } this.redial(); }); }
  redial() { if (this.again || this.over) return; this.up = false; this.out = null; this.onState(this.was ? 'again' : 'joining'); this.again = setTimeout(() => { this.again = null; try { this.shut?.(); } catch { } this.dial(); }, 1200); }
  stop() { this.over = true; clearInterval(this.beat); clearTimeout(this.again); try { this.shut?.(); } catch { } }
  send(m) { try { this.out?.(m); } catch { } }
}
