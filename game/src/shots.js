// Posed states for the maker's screenshots (?shot=cover|survey|chart).
// Each pose is a real mid-expedition state: the pre-surveyed sites go through
// the same discovery draws and the same log the live game uses, so what the
// screenshots show is what a player would have earned by day 23, 41 or 57.

import { Rng } from './random.js';
import { drawDiscovery } from './discoveries.js';
import { RANGES } from './config.js';

// Reveal every site in the given systems, as a run of scan pings would.
function revealSystems(game, indexes) {
  for (const site of game.sector.sites) {
    if (indexes.includes(site.systemIndex)) site.revealed = true;
  }
}

// Survey the sites nearest their own system's star first, logging real
// discoveries. The clock advances a day or two per survey, as a real
// expedition's would, so the log's day stamps spread across the voyage.
function preSurvey(game, recordDiscovery, count, systemIndexes) {
  const rng = new Rng(`deep-drift-shots-${count}`);
  const used = new Set();
  const distToStar = (s) => {
    const sys = game.sector.systems[s.systemIndex];
    return Math.hypot(s.x - sys.x, s.y - sys.y);
  };
  const candidates = game.sector.sites
    .filter((s) => systemIndexes.includes(s.systemIndex) && !s.surveyed)
    .sort((a, b) => a.systemIndex - b.systemIndex || distToStar(a) - distToStar(b));
  for (const site of candidates.slice(0, count)) {
    site.revealed = true;
    game.day += rng.range(1.1, 2.4);
    recordDiscovery(game, site, drawDiscovery(rng, site, used));
  }
}

function placeShip(game, x, y, vx, vy, angle) {
  game.ship.x = x;
  game.ship.y = y;
  game.ship.vx = vx;
  game.ship.vy = vy;
  game.ship.angle = angle;
}

function exhaustTrail(game, count) {
  const rng = new Rng('deep-drift-trail');
  for (let i = 0; i < count; i++) {
    const back = i * 9;
    game.particles.push({
      x: game.ship.x - Math.cos(game.ship.angle) * back + rng.range(-3, 3),
      y: game.ship.y - Math.sin(game.ship.angle) * back + rng.range(-3, 3),
      vx: 0,
      vy: 0,
      life: 1 - i / count,
    });
  }
}

export function applyShotState(game, recordDiscovery, name) {
  const sector = game.sector;
  if (name === 'cover') {
    game.day = 6;
    revealSystems(game, [0, 1]);
    preSurvey(game, recordDiscovery, 9, [0]);
    // Pose the ship just outside the most photogenic world of the first two
    // systems — a ringed gas giant if the Reach has one — looking back at it,
    // so ship, world and sun line up in one frame.
    const subjects = sector.systems.slice(0, 2).flatMap((s) => s.worlds);
    const giant = subjects.find((w) => w.ringed)
      ?? subjects.find((w) => w.type === 'gas giant')
      ?? sector.systems[0].worlds.reduce((a, b) => (a.radius > b.radius ? a : b));
    const home = sector.systems[giant.systemIndex];
    const outward = Math.atan2(giant.y - home.y, giant.x - home.x);
    placeShip(
      game,
      giant.x + Math.cos(outward) * (giant.radius + 185),
      giant.y + Math.sin(outward) * (giant.radius + 185),
      -Math.cos(outward) * 10,
      -Math.sin(outward) * 10,
      outward + Math.PI,
    );
    game.fuel = 68;
    game.hull = 92;
    game.scan = { t: 0.55 };
  } else if (name === 'survey') {
    game.day = 19;
    revealSystems(game, [0, 1, 2]);
    preSurvey(game, recordDiscovery, 14, [0, 1]);
    const lava = sector.sites.find((s) => s.type === 'lava' && !s.surveyed)
      ?? sector.systems[1].worlds[0];
    lava.revealed = true;
    placeShip(game, lava.x + lava.radius + RANGES.survey - 30, lava.y - 30, 0, 0, Math.PI);
    game.fuel = 54;
    game.hull = 88;
    game.survey = { site: lava, progress: 0.62 };
  } else if (name === 'chart') {
    game.day = 27;
    revealSystems(game, [0, 1, 2, 3]);
    preSurvey(game, recordDiscovery, 18, [0, 1, 2]);
    const from = sector.systems[2];
    const to = sector.systems[3];
    const x = from.x + (to.x - from.x) * 0.24;
    const y = from.y + (to.y - from.y) * 0.24;
    const angle = Math.atan2(to.y - y, to.x - x);
    placeShip(game, x, y, Math.cos(angle) * 130, Math.sin(angle) * 130, angle);
    game.ship.thrusting = true;
    game.waypoint = { x: sector.starbases[1].x, y: sector.starbases[1].y };
    game.fuel = 31;
    game.hull = 78;
    exhaustTrail(game, 16);
  }
  game.camera.x = game.ship.x;
  game.camera.y = game.ship.y;
}
