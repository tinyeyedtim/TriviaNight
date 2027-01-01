// The 24 goofs: half of them remind you of somebody, all of them are made up. And what you can ask about them.
// skull: round long square egg wide   hair: see goof() below   f: what grows on the face   hat, eyes (glasses, shades, patch), m: the mouth, x: extras
const G = (name, o) => ({ name, skull: 'round', skin: '#f0bb8e', hair: 'short', color: 'dark', f: '', hat: '', eyes: '', m: 'smile', nose: 'n1', brow: 0, x: [], fame: false, ...o });
export const GOOFS = [
  G('Elvis Parsley', { fame: true, skull: 'square', hair: 'quiff', f: 'sides', m: 'smirk', nose: 'n2', x: ['collar', 'parsley'] }),
  G('Taylor Drift', { fame: true, skull: 'egg', skin: '#f7d3b0', hair: 'bangs', color: 'blond', m: 'lips', nose: 'n3', x: ['lash'] }),
  G('Arnold Schwarzenburger', { fame: true, skull: 'square', hair: 'flat', color: 'brown', eyes: 'shades', m: 'grim', nose: 'n2', x: ['burger'] }),
  G('Gordon Hamsey', { fame: true, skull: 'long', skin: '#f7d3b0', hair: 'messy', color: 'blond', m: 'shout', nose: 'n4', brow: 1, x: ['chef', 'lines'] }),
  G('Scoop Dogg', { fame: true, skull: 'long', skin: '#8a5636', hair: 'braids', eyes: 'shades', f: 'goatee', m: 'smirk', nose: 'n2', x: ['cone'] }),
  G('Dolly Carton', { fame: true, skull: 'egg', skin: '#f7d3b0', hair: 'huge', color: 'blond', m: 'lips', nose: 'n3', x: ['earrings', 'lash'] }),
  G('Albert Onestone', { fame: true, skull: 'round', hair: 'wild', color: 'gray', f: 'mustache', m: 'smile', nose: 'n5', x: ['lines'] }),
  G('Bob Moss', { fame: true, skull: 'egg', hair: 'afro', color: 'brown', f: 'beard', m: 'smile', nose: 'n2', x: ['brush'] }),
  G('Lady Gargle', { fame: true, skull: 'long', skin: '#f7d3b0', hair: 'bangs', color: 'gray', eyes: 'shades', m: 'lips', nose: 'n4', x: ['bow', 'earrings'] }),
  G('Willie Smelson', { fame: true, skull: 'long', hair: 'braids', color: 'red', f: 'beard', hat: 'bandana', m: 'smile', nose: 'n5', x: ['lines'] }),
  G('Guy Ferrety', { fame: true, skull: 'wide', hair: 'spikes', color: 'blond', f: 'goatee', m: 'shout', nose: 'n1', x: ['earrings'] }),
  G('Abraham Lentil', { fame: true, skull: 'long', hair: 'short', f: 'chin', hat: 'top', m: 'grim', nose: 'n4', x: ['lines'] }),
  G('Grandma Turbo', { skull: 'round', hair: 'bun', color: 'gray', eyes: 'glasses', m: 'shout', nose: 'n1', x: ['lines', 'earrings'] }),
  G('Officer Crumbs', { skull: 'wide', skin: '#d99a68', hair: 'short', f: 'mustache', hat: 'police', m: 'grim', nose: 'n2' }),
  G('Captain Yikes', { skull: 'square', hair: 'long', color: 'red', f: 'beard', hat: 'pirate', eyes: 'patch', m: 'shout', nose: 'n5', x: ['earrings'] }),
  G('Coach Louder', { skull: 'wide', skin: '#ee8f78', hair: 'none', hat: 'cap', m: 'shout', nose: 'n5', brow: 1, x: ['whistle'] }),
  G('Big Tiny', { skull: 'wide', skin: '#a86b42', hair: 'none', m: 'smile', nose: 'n1' }),
  G('Chad Protein', { skull: 'square', hair: 'short', color: 'blond', hat: 'headband', m: 'smile', nose: 'n2' }),
  G('Professor Oops', { skull: 'egg', skin: '#f7d3b0', hair: 'rim', color: 'gray', eyes: 'glasses', m: 'oh', nose: 'n4', x: ['soot'] }),
  G('Brenda', { skull: 'round', skin: '#f7d3b0', hair: 'bob', color: 'red', eyes: 'glasses', m: 'grim', nose: 'n3', x: ['earrings', 'lash'] }),
  G('Just Kevin', { skull: 'egg', hair: 'short', color: 'brown', m: 'oh', nose: 'n1', x: ['freckles'] }),
  G('Madame Maybe', { skull: 'long', skin: '#a86b42', hair: 'long', hat: 'turban', m: 'lips', nose: 'n4', x: ['earrings', 'lash'] }),
  G('Disco Doug', { skull: 'round', skin: '#8a5636', hair: 'afro', eyes: 'shades', f: 'mustache', m: 'smile', nose: 'n2' }),
  G('Farmer Fern', { skull: 'round', hair: 'braids', color: 'red', hat: 'straw', m: 'smile', nose: 'n1', x: ['freckles', 'lash'] }),
];
const LONG = ['bangs', 'braids', 'huge', 'long'];
// [what the button says, the question out loud, the test]
export const ASK = [
  ['Hat or headgear?', 'Is there something on the head?', g => !!g.hat], ['Glasses or shades?', 'Glasses or shades?', g => ['glasses', 'shades'].includes(g.eyes)], ['Facial hair?', 'Any hair on the face?', g => !!g.f], ['Bald?', 'Bald on top?', g => ['none', 'rim'].includes(g.hair)],
  ['Long hair?', 'Long hair?', g => LONG.includes(g.hair)], ['Blond?', 'Blond hair?', g => g.color === 'blond' && g.hair !== 'none'], ['Gray hair?', 'Gray or white hair?', g => g.color === 'gray'], ['Red hair?', 'Red hair?', g => g.color === 'red'], ['Dark hair?', 'Dark or brown hair?', g => ['dark', 'brown'].includes(g.color) && g.hair !== 'none'],
  ['Earrings?', 'Wearing earrings?', g => g.x.includes('earrings')], ['Yelling?', 'Yelling right now?', g => g.m === 'shout'], ['Smiling?', 'Smiling, or close to it?', g => ['smile', 'smirk'].includes(g.m)], ['Lipstick?', 'Wearing lipstick?', g => g.m === 'lips'], ['Sort of famous?', 'Sort of famous?', g => g.fame],
  ['Wrinkles?', 'A few wrinkles?', g => g.x.includes('lines')], ['Big jaw?', 'Built like a fridge?', g => ['square', 'wide'].includes(g.skull)],
];
