// The discovery deck: 24 findings a survey can turn up, weighted by what kind of
// site is being surveyed. A discovery is never just points — fuel caches, beacons
// and hazards change what the ship does next.

export const DECK_SIZE = 24;

const CARDS = [
  { id: 'choir', title: 'Choir of Static', sites: ['ruin', 'derelict'], data: [2, 3], salvage: [0, 1],
    log: 'A signal folded into the background noise resolves into voices, harmonising. The linguists will fight over this for years.' },
  { id: 'bloom', title: 'Amberlight Bloom', sites: ['jungle', 'ocean'], data: [2, 3], salvage: [1, 2],
    log: 'Photosynthetic amber blooms open as our shadow crosses them. Samples taken; the hold smells of honey and rain.' },
  { id: 'grave', title: 'The Cartographer\'s Grave', sites: ['any'], data: [1, 2], salvage: [0, 0], special: 'beacon',
    log: 'A dead surveyor\'s charts, carved into a pressure door. Their life\'s work maps this whole system. Copied with thanks.' },
  { id: 'ice', title: 'Singing Ice', sites: ['ice', 'crystal'], data: [2, 3], salvage: [0, 1],
    log: 'The ice sheet rings like a bell when the lander\'s light warms it. Recordings made at three depths.' },
  { id: 'fossils', title: 'Glassstorm Fossils', sites: ['desert', 'barren'], data: [1, 2], salvage: [2, 4],
    log: 'A storm of molten glass froze a herd of something enormous mid-stride. Teeth and sail-bones, sold to three museums.' },
  { id: 'roses', title: 'A Garden of Iron Roses', sites: ['jungle'], data: [3, 3], salvage: [1, 1],
    log: 'Metallic flowers that open only in vacuum twilight. Botany is rewritten; the garden is left standing.' },
  { id: 'bell', title: 'The Drowned Bell', sites: ['ocean', 'ruin'], data: [2, 3], salvage: [1, 2],
    log: 'A bronze bell the size of a shuttle, tolling slowly at forty metres down. Nothing is attached to it. Nothing needs to be.' },
  { id: 'scripture', title: 'Ember Scripture', sites: ['lava'], data: [2, 3], salvage: [0, 1],
    log: 'Basalt tablets cool out of the flow already inscribed. Geology or handwriting — the survey votes geology, nervously.' },
  { id: 'spores', title: 'Spore Squall', sites: ['jungle', 'ocean'], data: [1, 1], salvage: [0, 0], hull: -12,
    log: 'A spore squall clogs the intakes and etches the hull. Decontamination burns a day of goodwill and twelve plates of plating.' },
  { id: 'manifest', title: 'The Ninth Choir\'s Manifest', sites: ['derelict'], data: [1, 1], salvage: [4, 6],
    log: 'The derelict\'s cargo manifest is intact and so is the cargo: reactor spares, seed stock, and a piano. All claimed as salvage.' },
  { id: 'pilgrims', title: 'Frozen Pilgrims', sites: ['ice'], data: [3, 3], salvage: [0, 1],
    log: 'Figures in old environment suits, seated in a circle under the ice, facing inward. Identified, recorded, left in peace.' },
  { id: 'sunshard', title: 'Sunshard Vein', sites: ['crystal', 'lava'], data: [1, 2], salvage: [3, 5],
    log: 'A vein of sunshard crystal, hot to the touch in the dark. The cutters work in shifts and come back smiling.' },
  { id: 'whalefall', title: 'Whalefall in Orbit', sites: ['gas giant'], data: [1, 2], salvage: [1, 2], fuel: 25,
    log: 'A vast dead creature drifts in the upper atmosphere, rich with volatiles. The scoops drink deep; the log keeps a respectful tone.' },
  { id: 'stones', title: 'The Listening Stones', sites: ['barren', 'ruin'], data: [2, 3], salvage: [0, 0],
    log: 'Standing stones that repeat, faintly, whatever is said near them — including things said a century ago. Transcripts sealed.' },
  { id: 'cache', title: 'A Prospector\'s Cache', sites: ['any'], data: [0, 1], salvage: [2, 3], fuel: 18,
    log: 'A prospector\'s emergency cache, beacon still blinking after forty years. Fuel and rations taken; a thank-you left on the beacon.' },
  { id: 'mirage', title: 'The Patient Mirage', sites: ['desert'], data: [2, 2], salvage: [0, 0], special: 'beacon',
    log: 'The mirage resolves, at closest approach, into a survey array older than the Reach — and it has been watching the whole sector. Its charts are ours now.' },
  { id: 'choir2', title: 'Eggs of the Long Dark', sites: ['comet', 'barren'], data: [2, 3], salvage: [0, 1],
    log: 'Eggs, leathery and warm, nested in the comet\'s tail. We take photographs, one feather of data, and our leave — quickly.' },
  { id: 'reef', title: 'The Arithmetic Reef', sites: ['ocean'], data: [3, 3], salvage: [0, 1],
    log: 'Coral that grows in prime-numbered branches. The mathematicians aboard have stopped sleeping. The reef is charted and protected.' },
  { id: 'storm', title: 'A Polite Storm', sites: ['gas giant', 'desert'], data: [1, 2], salvage: [0, 0], hull: -8,
    log: 'The storm matches our orbit for an hour, precisely, before peeling away. It costs us eight plates of hull and every certainty we had.' },
  { id: 'library', title: 'The Drowned Archive', sites: ['ruin', 'ocean'], data: [3, 4], salvage: [1, 1],
    log: 'A flooded archive of the First Landing, its servers still lit. Four data cores of history come up dripping and priceless.' },
  { id: 'orchard', title: 'Orchard of the Vacuum', sites: ['gas giant', 'jungle'], data: [2, 2], salvage: [2, 3],
    log: 'Fruit trees rooted in a derelict ring, drinking starlight. The fruit is edible, luminous, and already spoken for by the crew.' },
  { id: 'wreck', title: 'The Widow\'s Ledger', sites: ['derelict', 'comet'], data: [1, 2], salvage: [3, 4],
    log: 'Every debt the old freighter owed, carved into its hull by its creditors. The hull itself is the last payment. Salvage claimed.' },
  { id: 'aurora', title: 'A Standing Aurora', sites: ['ice', 'crystal'], data: [2, 3], salvage: [1, 2],
    log: 'An aurora that does not move, fixed over the pole like a held breath. Its spectra read like a signature. Recorded in full.' },
  { id: 'seedvault', title: 'The Seed Vault', sites: ['any'], data: [2, 2], salvage: [2, 2],
    log: 'A vault of seeds from a world that no longer answers. Every packet viable. The Reach will be greener for this day\'s work.' },
];

// Draw one discovery for a site: cards that fit the site's type first, then any
// card. The deck is drawn without replacement — an expedition never logs the
// same find twice until all 24 have been seen, then the deck is reshuffled.
export function drawDiscovery(rng, site, usedIds = new Set()) {
  const fitting = CARDS.filter((c) => c.sites.includes(site.type) || c.sites.includes('any'));
  let pool = fitting.filter((c) => !usedIds.has(c.id));
  if (pool.length === 0) {
    for (const c of fitting) usedIds.delete(c.id);
    pool = fitting;
  }
  const card = pool[Math.floor(rng.next() * pool.length)];
  usedIds.add(card.id);
  const roll = (pair) => (pair ? rng.int(pair[0], pair[1]) : 0);
  return {
    cardId: card.id,
    title: card.title,
    log: card.log,
    data: roll(card.data),
    salvage: roll(card.salvage),
    fuel: card.fuel ?? 0,
    hull: card.hull ?? 0,
    special: card.special ?? null,
  };
}
