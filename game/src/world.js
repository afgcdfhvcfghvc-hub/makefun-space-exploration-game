// Sector generation: 6 star systems, 44 worlds, 18 anomalies, 2 starbases,
// placed by a seeded generator so every expedition surveys the same Kestrel Reach.

import { Rng } from './random.js';
import {
  SECTOR,
  SYSTEM_NAMES,
  WORLD_TYPES,
  ANOMALY_TYPES,
  WORLD_NAME_STEMS,
} from './config.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

function starColor(rng) {
  return rng.pick(['#ffd98a', '#fff3c4', '#ffb36b', '#cfe4ff', '#ffe9e0', '#f7d774']);
}

// One planet: a type, a size, a look seed the renderer varies craters and bands with.
function makeWorld(rng, system, index, angle, orbit) {
  const type = WORLD_TYPES[Math.floor(rng.next() * WORLD_TYPES.length)];
  const radius = type === 'gas giant' ? rng.range(52, 72) : rng.range(26, 48);
  return {
    id: `${system.id}-w${index}`,
    kind: 'world',
    type,
    name: WORLD_NAME_STEMS[(system.index * 7 + index * 5) % WORLD_NAME_STEMS.length],
    designation: `${system.name} ${ROMAN[index]}`,
    x: system.x + Math.cos(angle) * orbit,
    y: system.y + Math.sin(angle) * orbit,
    radius,
    systemIndex: system.index,
    lookSeed: rng.int(1, 1_000_000),
    ringed: type === 'gas giant' && rng.chance(0.55),
    revealed: false,
    surveyed: false,
  };
}

// One anomaly: a derelict, a ruin or a comet, drifting between the worlds.
function makeAnomaly(rng, system, index, angle, orbit) {
  const type = ANOMALY_TYPES[index % ANOMALY_TYPES.length];
  const names = {
    derelict: ['The Pale Meridian', 'Hulk of the Ninth Choir', 'The Widow\'s Ledger', 'Drift Hulk Senn'],
    ruin: ['The Sunken Basilica', 'Ruins of the First Landing', 'The Broken Observatory', 'The Drowned Archive'],
    comet: ['Comet Vay', 'Comet of the Long Return', 'Comet Ihra', 'The Pilgrim\'s Tail'],
  };
  return {
    id: `${system.id}-a${index}`,
    kind: 'anomaly',
    type,
    name: rng.pick(names[type]),
    designation: `${system.name} anomaly`,
    x: system.x + Math.cos(angle) * orbit,
    y: system.y + Math.sin(angle) * orbit,
    radius: 20,
    systemIndex: system.index,
    lookSeed: rng.int(1, 1_000_000),
    ringed: false,
    revealed: false,
    surveyed: false,
  };
}

export function generateSector(seed) {
  const rng = new Rng(seed);
  const centre = SECTOR.size / 2;
  const anchors = [{ x: centre, y: centre }];
  for (let i = 0; i < SECTOR.systems - 1; i++) {
    const angle = (i / (SECTOR.systems - 1)) * Math.PI * 2 - Math.PI / 2;
    anchors.push({
      x: centre + Math.cos(angle) * 3050 + rng.range(-260, 260),
      y: centre + Math.sin(angle) * 3050 + rng.range(-260, 260),
    });
  }

  const systems = anchors.map((anchor, index) => {
    const system = {
      id: `sys${index}`,
      index,
      name: SYSTEM_NAMES[index],
      x: anchor.x,
      y: anchor.y,
      starRadius: rng.range(64, 84),
      starColor: starColor(rng),
      worlds: [],
      anomalies: [],
    };
    const worldCount = SECTOR.worldsPerSystem[index];
    for (let i = 0; i < worldCount; i++) {
      const angle = (i / worldCount) * Math.PI * 2 + rng.range(-0.3, 0.3);
      const orbit = 320 + i * 105 + rng.range(-30, 30);
      system.worlds.push(makeWorld(rng, system, i, angle, orbit));
    }
    for (let i = 0; i < SECTOR.anomaliesPerSystem; i++) {
      const angle = rng.range(0, Math.PI * 2);
      const orbit = rng.range(520, 1380);
      system.anomalies.push(makeAnomaly(rng, system, i, angle, orbit));
    }
    return system;
  });

  // Starbases: one at home, one across the sector in the last system surveyed.
  const starbases = [
    { id: 'base-home', name: 'Kestrel Station', x: systems[0].x + 210, y: systems[0].y - 150, systemIndex: 0 },
    { id: 'base-far', name: 'Gravemere Anchorage', x: systems[5].x - 230, y: systems[5].y + 170, systemIndex: 5 },
  ];

  const sites = systems.flatMap((s) => [...s.worlds, ...s.anomalies]);
  return { systems, starbases, sites, size: SECTOR.size };
}

// The system whose star is nearest a point, for the HUD's "current system" line.
export function nearestSystem(sector, x, y) {
  let best = sector.systems[0];
  let bestDist = Infinity;
  for (const system of sector.systems) {
    const d = (system.x - x) ** 2 + (system.y - y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = system;
    }
  }
  return best;
}
