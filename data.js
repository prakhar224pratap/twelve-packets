// Every packet on the invoice. seeds, height, sprouting and most flowering times come from the seller's own page for that packet.
// est: the seller gives no days to flower, so this is an estimate. sow: months that suit the north Indian plains.
const cool = [10, 11, 12, 1, 2];
export const FLOWERS = [
  { id: "gypsophila", name: "Baby’s breath", tab: "Gypsophila", packet: "Gypsophila White", latin: "Gypsophila elegans", seeds: 200, cm: [45, 60], sprout: [7, 14], bloom: [75, 90], sow: cool, how: "Sow where it will stay",
    say: "A cloud of small white flowers on stems as fine as thread. Lovely between bigger, brighter plants.", fx: [.47, .5, .5] },
  { id: "alyssum", name: "Sweet alyssum", tab: "Alyssum", packet: "Alyssum Royal Carpet Blue", latin: "Lobularia maritima", seeds: 200, cm: [10, 25], sprout: [7, 14], bloom: [60, 90], sow: [9, 10, 11, 12, 1, 2], how: "Sow direct or move seedlings, 15 cm apart",
    say: "A low violet carpet that smells of honey. Plant it along the edge, where you will walk past it.", fx: [.35, .5, .5] },
  { id: "lupin", name: "Lupin", tab: "Lupin", packet: "Lupin Hartwegii Giant Flowered Tall Mix", latin: "Lupinus hartwegii", seeds: 50, cm: [30, 120], sprout: [7, 21], bloom: [105, 130], est: 1, sow: cool, how: "Start in pots, then plant 30 cm apart",
    say: "Tall towers of pea flowers that open from the bottom up. The seeds are poisonous if eaten, so keep them away from children and pets.", fx: [.5, .4, .55] },
  { id: "oregano", name: "Oregano", tab: "Oregano", packet: "Oregano", latin: "Origanum vulgare", seeds: 200, cm: [40, 60], sprout: [7, 14], bloom: [90, 120], sow: cool, herb: 1, how: "Sow half a centimetre deep, in a pot",
    say: "The one you can cook with. Pick leaves after three or four months, then let some flower for the bees.", fx: [.5, .5, .55] },
  { id: "cosmos-sensation", name: "Garden cosmos", tab: "Sensation", packet: "Cosmos Sensation Mixed", latin: "Cosmos bipinnatus", seeds: 100, cm: [0, 180], sprout: [7, 14], bloom: [45, 60], sow: [2, 3, 8, 9, 10], warm: 1, how: "Sow direct or move seedlings",
    say: "Wide pink, white and magenta flowers on feathery stems that move in the lightest wind.", fx: [.5, .5, .5] },
  { id: "phlox", name: "Phlox", tab: "Phlox", packet: "Phlox Mixed Color", latin: "Phlox drummondii", seeds: 200, cm: [25, 30], sprout: [7, 14], bloom: [75, 100], est: 1, sow: cool, how: "Sow a quarter centimetre deep",
    say: "Short, round and packed with colour: white, pink, red, purple and blue from one packet.", fx: [.55, .55, .5] },
  { id: "clarkia", name: "Mountain garland", tab: "Clarkia", packet: "Clarkia Elegans Double Mix", latin: "Clarkia unguiculata", seeds: 200, cm: [45, 90], sprout: [7, 14], bloom: [80, 105], est: 1, sow: [9, 10, 11, 12, 1], how: "Sow direct or move seedlings",
    say: "Ruffled double flowers strung along a slim stem, in pink, purple, salmon and white.", fx: [.48, .4, .5] },
  { id: "amaranthus", name: "Love-lies-bleeding", tab: "Amaranthus", packet: "Amaranthus Caudatus", latin: "Amaranthus caudatus", seeds: 200, cm: [90, 240], sprout: [7, 14], bloom: [60, 90], sow: [3, 4, 5, 6, 7], warm: 1, how: "Sow direct or move seedlings, in a big pot",
    say: "Long crimson ropes that hang almost to the ground. This one can grow taller than you.", fx: [.52, .42, .5] },
  { id: "mesembryanthemum", name: "Livingstone daisy", tab: "Ice plant", packet: "Mesembryanthemum Mix", latin: "Cleretum bellidiforme", seeds: 400, cm: [0, 50], sprout: [7, 14], bloom: [90, 100], sow: cool, how: "Press in a quarter centimetre deep",
    say: "Shining petals that open in the sun and close when it goes. Give it the brightest spot you have.", fx: [.5, .4, .4] },
  { id: "antirrhinum", name: "Snapdragon", tab: "Snapdragon", packet: "Antirrhinum Semi Tall Mix", latin: "Antirrhinum majus", seeds: 400, cm: [30, 60], sprout: [10, 21], bloom: [95, 120], est: 1, sow: cool, how: "Start in a tray, then move the seedlings",
    say: "Squeeze a flower gently and its mouth opens. A favourite with bees, butterflies and children.", fx: [.5, .5, .42] },
  { id: "cosmos-bright", name: "Sulphur cosmos", tab: "Bright Lights", packet: "Cosmos Brightlight Mix", latin: "Cosmos sulphureus", seeds: 100, cm: [0, 180], sprout: [7, 14], bloom: [45, 60], sow: [3, 4, 5, 6, 7, 8], warm: 1, how: "Sow direct or move seedlings",
    say: "Yellow, orange and scarlet, and quick: the first flowers can come six weeks after sowing.", fx: [.6, .45, .5] },
  { id: "poppy", name: "California poppy", tab: "Poppy", packet: "California Poppy Yellow", latin: "Eschscholzia californica", seeds: 200, cm: [15, 45], sprout: [7, 21], bloom: [60, 90], sow: cool, how: "Sow where it will stay, 20 cm apart",
    say: "Silky yellow cups that need sun and very little water. It dislikes being moved.", fx: [.63, .55, .5] },
];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 864e5;
export const today = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
export const addDays = (d, n) => new Date(d.getTime() + n * DAY);
export const daysBetween = (a, b) => Math.round((b - a) / DAY);
export function nextSow(f, from = today()) {
  if (f.sow.includes(from.getMonth() + 1)) return from;
  for (let i = 1; i < 13; i++) { const d = new Date(from.getFullYear(), from.getMonth() + i, 1, 12); if (f.sow.includes(d.getMonth() + 1)) return d; }
}
// when a plant sown on that day sprouts, flowers and finishes. Winter flowers give up when the heat arrives, about the end of April.
export function life(f, sown) {
  const sprout = addDays(sown, (f.sprout[0] + f.sprout[1]) / 2), first = addDays(sown, (f.bloom[0] + f.bloom[1]) / 2);
  let end = addDays(first, f.warm ? 80 : 75);
  if (f.herb) end = addDays(first, 400);
  else if (!f.warm) { let heat = new Date(sown.getFullYear(), 3, 30, 12); if (heat < sown) heat.setFullYear(heat.getFullYear() + 1); if (end > heat) end = heat; if (end < addDays(first, 20)) end = addDays(first, 20); }
  return { sprout, first, end };
}
