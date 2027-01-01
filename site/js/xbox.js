// Only for the Edge browser on an Xbox. It has little graphics memory: when that runs out, pictures go blank and pages crash.
// So there: pictures live in normal memory, nothing moves unless it has to, and a show survives a closed browser.
// Every other browser gets exactly what it had. To see this on a computer: index.html?tv&xbox
export const XBOX = /xbox/i.test(navigator.userAgent) || /[?&]xbox\b/.test(location.search);
export const pen = c => c.getContext('2d', XBOX ? { willReadFrequently: true } : undefined);
const KEEP = 'tbn-xbox-show';
export const Xbox = {
  // the show is also kept outside the tab, for 20 minutes
  keep(show, code) { try { localStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), code, show })); } catch { } },
  back() { try { const k = JSON.parse(localStorage.getItem(KEEP)); if (k && Date.now() - k.at < 1200000 && !sessionStorage.getItem('tbn-show') && JSON.parse(k.show).phase !== 'lobby') { sessionStorage.setItem('tbn-show', k.show); sessionStorage.setItem('tbn-code', k.code); } } catch { } },
  start(follows) { document.body.classList.add('xbox'); if (!follows) this.back(); /* the B button means "page back": stay here */ history.pushState(1, ''); addEventListener('popstate', () => history.pushState(1, '')); },
  // at most 12 times a second, however fast the pen sends
  calm(f) { let t = 0; return () => { t ||= setTimeout(() => { t = 0; f(); }, 80); }; } };
