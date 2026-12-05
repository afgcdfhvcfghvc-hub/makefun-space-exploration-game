// Deep Drift Survey — expedition constants.
// One ship, one sector, fixed counts: the numbers in the title are the numbers in the game.

export const SECTOR = {
  systems: 6,
  worldsPerSystem: [8, 7, 8, 7, 7, 7], // 44 worlds in all
  anomaliesPerSystem: 3, // 18 anomalies in all: derelicts, ruins and comets
  starbases: 2,
  surveySites: 62, // 44 worlds + 18 anomalies
  size: 9200, // the sector is a square this many units across
};

export const EXPEDITION = {
  days: 90, // the contract clock: finish the survey before day 90
  secondsPerDay: 3,
  startFuel: 100,
  startHull: 100,
  goalDiscoveries: 25, // discoveries that complete the survey contract
};

export const COSTS = {
  thrustFuelPerSecond: 1.7,
  scanFuel: 2,
  scoopFuelPerSecond: 2.4, // scooping a gas giant is free but slow
  refuelSalvagePerFuel: 0.25, // a starbase sells fuel for salvage
  repairSalvagePerHull: 0.5, // and repairs the hull for salvage
};

export const RANGES = {
  scan: 620, // a scan ping reveals every site inside this radius
  survey: 120, // hold inside this range of a site to survey it
  dock: 150, // starbase services reach this far
  scoop: 170, // a gas giant's upper atmosphere reaches this far
  surveySeconds: 2.6, // a survey channel takes this long, drifting slowly
  surveyMaxSpeed: 26, // and only holds while the ship drifts slower than this
};

export const SYSTEM_NAMES = [
  'Aurelion',
  'Kestrel Prime',
  'Vesper Hollow',
  'The Cindergate',
  'Ondine Reach',
  'Gravemere',
];

export const WORLD_TYPES = [
  'gas giant',
  'ocean',
  'ice',
  'lava',
  'desert',
  'jungle',
  'barren',
  'crystal',
];

export const ANOMALY_TYPES = ['derelict', 'ruin', 'comet'];

// Name parts for the 44 worlds: a prefix for the system, a stem, a survey suffix.
export const WORLD_NAME_STEMS = [
  'Threnody', 'Alabaster', 'Quiet Bell', 'Sorrel', 'Vigil', 'Amberline', 'Copper Psalm',
  'Hollow Reed', 'Sable', 'Tern', 'Widowglass', 'Emberfall', 'Low Chorus', 'Pilgrim',
  'Saltmarsh', 'Umbral', 'Verdance', 'Wintering', 'Yonder', 'Zephyrine', 'Marrow',
  'Cindervale', 'Duskmere', 'Fable', 'Gloaming', 'Harvest', 'Inkwell', 'Juniper',
  'Lantern', 'Mothwing', 'Netherby', 'Opaline', 'Penitent', 'Quarry', 'Rosalind',
  'Sepulchre', 'Tallow', 'Undertow', 'Vesperine', 'Wanderlost', 'Yellowmere',
  'Zenith', 'Anchorite', 'Bellweather',
];
