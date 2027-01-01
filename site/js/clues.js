// The dial and the color wall: what is on them, and ready-made clues for when one person plays alone.
// [left end, right end, [clue, where it belongs from 0 to 100] ...]
export const SCALES = [
  ['Cold', 'Hot', [['Ice cream', 8], ['A cave', 28], ['Tap water', 45], ['A fever', 70], ['Lava', 98]]],
  ['Bad movie snack', 'Great movie snack', [['Soup', 5], ['A whole fish', 2], ['Carrot sticks', 27], ['Nachos', 82], ['Popcorn', 98]]],
  ['Useless', 'Useful', [['A wet match', 4], ['A single sock', 14], ['A paper hat', 24], ['A spoon', 78], ['Running water', 98]]],
  ['Quiet', 'Loud', [['A snail', 2], ['A library', 12], ['A dishwasher', 47], ['A barking dog', 73], ['A rocket launch', 99]]],
  ['Boring hobby', 'Exciting hobby', [['Counting gravel', 3], ['Stamp collecting', 22], ['Gardening', 44], ['Surfing', 84], ['Wing suit flying', 99]]],
  ['Easy to carry', 'Hard to carry', [['A feather', 2], ['A backpack', 26], ['A cat that says no', 64], ['A mattress', 84], ['A piano', 98]]],
  ['Smells awful', 'Smells great', [['A skunk', 2], ['Gym socks', 9], ['Gasoline', 40], ['Cut grass', 78], ['Fresh bread', 97]]],
  ['Bad pet', 'Good pet', [['A shark', 4], ['A wasp', 2], ['A goat', 45], ['A hamster', 69], ['A golden retriever', 97]]],
  ['Short', 'Long', [['A sneeze', 2], ['A commercial', 16], ['A haircut', 36], ['A road trip', 74], ['The Ice Age', 99]]],
  ['Not scary', 'Scary', [['A kitten', 2], ['A haunted hayride', 46], ['A spider on your pillow', 81], ['The dentist', 58], ['Footsteps in the attic', 92]]],
  ['Cheap', 'Expensive', [['A napkin', 2], ['A burger', 17], ['Concert tickets', 52], ['A new car', 81], ['A private island', 99]]],
  ['Round', 'Pointy', [['A bowling ball', 1], ['An egg', 13], ['A pizza slice', 64], ['A pencil', 86], ['A cactus', 95]]],
  ['Breakfast food', 'Dinner food', [['Pancakes', 4], ['Yogurt', 14], ['A sandwich', 52], ['Cold pizza', 41], ['Lasagna', 95]]],
  ['Bad superpower', 'Great superpower', [['Talking to gravel', 3], ['Glowing knees', 12], ['Never needing a coat', 45], ['Reading minds', 82], ['Flying', 97]]],
  ['Slow', 'Fast', [['A glacier', 1], ['Ketchup from a new bottle', 12], ['A bicycle', 42], ['A cheetah', 77], ['Lightning', 99]]],
  ['Dry', 'Wet', [['The desert', 2], ['A cracker', 7], ['A used towel', 52], ['A sponge', 65], ['The ocean', 99]]],
  ['Bad gift', 'Great gift', [['One shoe', 3], ['A bathroom scale', 11], ['A candle', 50], ['Tickets to a game', 84], ['A puppy', 93]]],
  ['Small', 'Big', [['An ant', 3], ['A toaster', 27], ['A cow', 50], ['A school bus', 68], ['The moon', 99]]],
  ['Soft', 'Hard', [['A cloud', 1], ['A marshmallow', 7], ['A banana', 30], ['A wooden chair', 73], ['A diamond', 99]]],
  ['Bad job for a dog', 'Good job for a dog', [['Dentist', 6], ['Taxi driver', 16], ['Mail sorter', 32], ['Lifeguard', 74], ['Sheep manager', 97]]],
  ['Casual', 'Fancy', [['Flip flops', 5], ['A food truck', 18], ['A birthday dinner', 50], ['A wedding', 82], ['A royal ball', 99]]],
  ['Bad first date', 'Great first date', [['A tax office', 3], ['Your ex’s wedding', 1], ['Bowling', 62], ['A food market', 79], ['A picnic at sunset', 93]]],
  ['Old', 'New', [['Dinosaurs', 2], ['A castle', 15], ['A VHS tape', 42], ['A phone from last year', 80], ['Tomorrow’s news', 99]]],
  ['Not a sandwich', 'A sandwich', [['Soup', 2], ['A taco', 36], ['A hot dog', 54], ['A burger', 76], ['A BLT', 99]]],
  ['Sad song topic', 'Happy song topic', [['A lost dog', 3], ['Rain', 30], ['Trucks', 55], ['Summer', 84], ['Dancing', 94]]],
  ['Bad thing to sit on', 'Good thing to sit on', [['A cactus', 1], ['A warm stove', 2], ['A tree stump', 46], ['A bus seat', 57], ['A beanbag', 89]]],
  ['Light', 'Heavy', [['A balloon', 1], ['A laptop', 29], ['A bag of dog food', 57], ['A fridge', 83], ['A blue whale', 99]]],
  ['Never on a Sunday', 'Perfect for a Sunday', [['An alarm at five', 2], ['A job interview', 7], ['Groceries', 48], ['Football', 86], ['A nap', 98]]],
  ['Hard to spell', 'Easy to spell', [['Worcestershire', 2], ['Rhythm', 20], ['Necessary', 32], ['Banana', 74], ['Cat', 99]]],
  ['Ordinary', 'Strange', [['A Tuesday', 3], ['A garage sale', 24], ['A three-legged race', 52], ['A cat on a leash', 66], ['A dog hosting a game show', 99]]],
];
// the wall: 18 across, 10 down. The last column has no color, from white to black
export const WIDE = 18, HIGH = 10;
export const rgb = (c, r) => { const L = .93 - r * .083, S = c === WIDE - 1 ? 0 : .88, h = c / (WIDE - 1) * 360, l = c === WIDE - 1 ? 1 - r / 9 * .96 : L, a = S * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
export const color = (c, r) => `rgb(${rgb(c, r)})`;
// [color, first clue, second clue]
const H = [['ffe135', 'Banana', 'Ripe, but not too ripe'], ['ff2400', 'Fire truck', 'Lights on'], ['8b0000', 'Red wine', 'A full glass'], ['ffc0cb', 'Piglet', 'Freshly washed'], ['ff8c00', 'Traffic cone', 'In the sun'], ['228b22', 'Lawn', 'Somebody cares about it'], ['003300', 'Pine forest', 'At night'], ['87ceeb', 'Summer sky', 'Not one cloud'], ['000080', 'Navy uniform', 'Ironed'], ['800080', 'Grape soda', 'The cheap kind'], ['e6e6fa', 'Lavender', 'Very faded'], ['ff69b4', 'Bubble gum', 'Already chewed'], ['40e0d0', 'Swimming pool', 'On a postcard'], ['8b4513', 'Chocolate bar', 'Milk'], ['3b1f0b', 'Coffee', 'Black'], ['f5deb3', 'Sandy beach', 'Dry'], ['32cd32', 'Lime', 'The outside'], ['7fff00', 'Tennis ball', 'Brand new'], ['ffffff', 'Snow', 'Nobody walked on it'], ['0a0a0a', 'Judge', 'With the lights off'], ['808080', 'Elephant', 'Dusty'], ['c0c0c0', 'Spoon', 'Polished'], ['ffd700', 'School bus', 'Just painted'], ['ff7f50', 'Salmon', 'On a plate'], ['dc143c', 'Strawberry', 'In July'], ['4b0082', 'Eggplant', 'The shiny part'], ['1e90ff', 'Blue jay', 'Just the wing'], ['006994', 'Ocean', 'Too deep to stand'], ['98fb98', 'Mint ice cream', 'No chips'], ['f08080', 'Flamingo', 'Ate enough shrimp'], ['e25822', 'Campfire', 'The middle part'], ['fff8b0', 'Butter', 'Soft'], ['556b2f', 'Pickle', 'From the big jar'], ['b0e0e6', 'Ice cube', 'In a cartoon'], ['ff00aa', 'Highlighter', 'Not the yellow one'], ['a0522d', 'Basketball', 'Used for years'], ['d2001f', 'Ketchup', 'On a white shirt'], ['00a550', 'Frog', 'A friendly one'], ['ffb347', 'Cheddar', 'A thick slice'], ['6495ed', 'Jeans', 'Washed a hundred times']];
const near = h => { const t = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); let best = [0, 0], d = 1e9; for (let c = 0; c < WIDE; c++) for (let r = 0; r < HIGH; r++) { const v = rgb(c, r), m = (v[0] + t[0]) / 2, e = (2 + m / 256) * (v[0] - t[0]) ** 2 + 4 * (v[1] - t[1]) ** 2 + (3 - m / 256) * (v[2] - t[2]) ** 2; if (e < d) { d = e; best = [c, r]; } } return best; };
export const HUES = H.map(([h, a, b]) => ({ at: near(h), a, b }));
