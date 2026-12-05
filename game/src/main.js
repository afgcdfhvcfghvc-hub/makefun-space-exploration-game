// Deep Drift Survey — the expedition itself.
// One ship, ninety days, sixty-two sites: thrust and drift between the worlds
// of the Kestrel Reach, scan to reveal what is out there, hold position to
// survey it, and bring home twenty-five discoveries before the clock, the
// fuel or the hull gives out.

import { EXPEDITION, COSTS, RANGES } from './config.js';
import { Rng } from './random.js';
import { generateSector, nearestSystem } from './world.js';
import { drawDiscovery } from './discoveries.js';
import { Ship, SHIP } from './ship.js';
import { drawScene } from './render.js';
import { Hud } from './hud.js';
import { SoundFX } from './audio.js';
import { applyShotState } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') ?? 'kestrel-7';
const shotName = params.get('shot');

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// ---- state ---------------------------------------------------------------

const sector = generateSector(seed);
const homeBase = sector.starbases[0];
const game = {
  sector,
  ship: new Ship(homeBase.x + 90, homeBase.y + 70),
  camera: { x: homeBase.x + 90, y: homeBase.y + 70 },
  time: 0,
  day: 0,
  fuel: EXPEDITION.startFuel,
  hull: EXPEDITION.startHull,
  data: 0,
  salvage: 0,
  discoveries: [],
  scan: null,
  survey: null,
  waypoint: null,
  particles: [],
  state: shotName ? 'playing' : 'title',
  contractDone: false,
  lostReason: '',
  discoveryRng: new Rng(`${seed}:discoveries`),
  usedCards: new Set(),
  sfx: new SoundFX(),
};
const hud = new Hud(game);

// The home system's nearby sites are already charted when the contract starts.
for (const site of sector.sites) {
  const d = Math.hypot(site.x - game.ship.x, site.y - game.ship.y);
  if (d <= RANGES.scan) site.revealed = true;
}

// ---- discoveries ---------------------------------------------------------

// Applies one drawn discovery to the expedition and writes it in the log.
// The live survey path and the screenshot poses share this, word for word.
function recordDiscovery(g, site, d) {
  site.surveyed = true;
  g.discoveries.push({ siteId: site.id, title: d.title, day: g.day });
  g.data += d.data;
  g.salvage += d.salvage;
  g.fuel = Math.min(100, g.fuel + d.fuel);
  g.hull = Math.max(0, g.hull + d.hull);
  if (d.special === 'beacon') {
    for (const other of g.sector.sites) {
      if (other.systemIndex === site.systemIndex) other.revealed = true;
    }
  }
  const yields = [];
  if (d.data) yields.push(`+${d.data} DATA`);
  if (d.salvage) yields.push(`+${d.salvage} SALVAGE`);
  if (d.fuel) yields.push(`+${d.fuel} FUEL`);
  if (d.hull) yields.push(`${d.hull} HULL`);
  if (d.special === 'beacon') yields.push('SYSTEM CHARTED');
  hud.addLog(g.day, `${d.title} — ${site.name}`, yields.join(' · ') || 'LOGGED', d.log);
}

// ---- input ---------------------------------------------------------------

const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  game.sfx.ensure();
  if (game.state === 'title' && (e.code === 'Enter' || e.code === 'Space')) startExpedition();
  else if ((game.state === 'won' || game.state === 'lost') && e.code === 'Enter') {
    if (game.state === 'won') resumeAfterContract();
    else location.reload();
  } else if (e.code === 'Space' && !e.repeat && game.state === 'playing') startScan();
  if (e.code === 'KeyF' && !e.repeat && game.state === 'playing') tryDock();
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('pointerdown', (e) => {
  game.sfx.ensure();
  if (game.state === 'title') {
    startExpedition();
    return;
  }
  if (game.state !== 'playing') return;
  game.waypoint = {
    x: game.camera.x + (e.clientX - canvas.width / 2),
    y: game.camera.y + (e.clientY - canvas.height / 2),
  };
});

function startExpedition() {
  game.state = 'playing';
  document.getElementById('title-screen').style.display = 'none';
  hud.toast('Expedition under way — scan (SPACE) to chart the Reach.');
}

function resumeAfterContract() {
  game.state = 'playing';
  document.getElementById('end-screen').hidden = true;
  hud.toast('Contract complete — the Reach is still out there. Free survey.');
}

// ---- actions -------------------------------------------------------------

function startScan() {
  if (game.scan || game.fuel < COSTS.scanFuel) {
    if (!game.scan) hud.toast('Not enough fuel to ping the scanner.');
    return;
  }
  game.fuel -= COSTS.scanFuel;
  game.scan = { t: 0 };
  game.sfx.scan();
}

function nearestSite(maxDist, filter) {
  let best = null;
  let bestDist = maxDist;
  for (const site of game.sector.sites) {
    if (!filter(site)) continue;
    const d = Math.hypot(site.x - game.ship.x, site.y - game.ship.y) - site.radius;
    if (d < bestDist) {
      bestDist = d;
      best = site;
    }
  }
  return best;
}

function nearestBase() {
  let best = null;
  let bestDist = RANGES.dock;
  for (const base of game.sector.starbases) {
    const d = Math.hypot(base.x - game.ship.x, base.y - game.ship.y);
    if (d < bestDist) {
      bestDist = d;
      best = base;
    }
  }
  return best;
}

function tryDock() {
  const base = nearestBase();
  if (!base) return;
  let traded = false;
  while (game.fuel < 99 && game.salvage >= COSTS.refuelSalvagePerFuel * 10) {
    game.salvage -= COSTS.refuelSalvagePerFuel * 10;
    game.fuel = Math.min(100, game.fuel + 10);
    traded = true;
  }
  while (game.hull < 99 && game.salvage >= COSTS.repairSalvagePerHull * 10) {
    game.salvage -= COSTS.repairSalvagePerHull * 10;
    game.hull = Math.min(100, game.hull + 10);
    traded = true;
  }
  if (traded) {
    game.sfx.dock();
    hud.toast(`${base.name}: tanks and plates made good. Salvage remaining ${Math.floor(game.salvage)}.`);
  } else {
    hud.toast(`${base.name}: nothing to trade — bring salvage from surveys.`);
  }
}

function resolveSurvey(site) {
  const d = drawDiscovery(game.discoveryRng, site, game.usedCards);
  recordDiscovery(game, site, d);
  if (d.hull < 0) game.sfx.hazard();
  else game.sfx.discovery();
  hud.toast(`${d.title} — logged at ${site.name}.`);
  if (game.discoveries.length >= EXPEDITION.goalDiscoveries && !game.contractDone) {
    game.contractDone = true;
    game.state = 'won';
    showEnd(true);
  }
}

function showEnd(wonGame) {
  const screen = document.getElementById('end-screen');
  document.getElementById('end-title').textContent = wonGame ? 'CONTRACT COMPLETE' : 'EXPEDITION LOST';
  document.getElementById('end-body').textContent = wonGame
    ? `Twenty-five discoveries logged by day ${Math.floor(game.day) + 1}: ${game.data} data cores and ${Math.floor(game.salvage)} salvage brought home. The Kestrel Reach is charted, named and sung about.`
    : `${game.lostReason} The expedition ends on day ${Math.floor(game.day) + 1} with ${game.discoveries.length} discoveries in the log.`;
  document.getElementById('end-hint').textContent = wonGame
    ? 'ENTER — keep surveying the Reach'
    : 'ENTER — fly the expedition again';
  screen.hidden = false;
}

function loseExpedition(reason) {
  if (game.state !== 'playing') return;
  game.lostReason = reason;
  game.state = 'lost';
  showEnd(false);
}

// ---- the loop ------------------------------------------------------------

function collisionBodies() {
  const bodies = [];
  for (const system of game.sector.systems) bodies.push({ x: system.x, y: system.y, radius: system.starRadius });
  for (const site of game.sector.sites) if (site.kind === 'world') bodies.push(site);
  for (const base of game.sector.starbases) bodies.push({ x: base.x, y: base.y, radius: 24 });
  return bodies;
}
const BODIES = collisionBodies();

function update(dt) {
  const input = {
    rotate: (keys.has('KeyA') || keys.has('ArrowLeft') ? -1 : 0) + (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0),
    thrust: keys.has('KeyW') || keys.has('ArrowUp'),
    brake: keys.has('KeyS') || keys.has('ArrowDown'),
  };
  if (input.thrust && game.fuel <= 0) input.thrust = false;
  const impact = game.ship.update(dt, input, BODIES);
  if (input.thrust) {
    game.fuel = Math.max(0, game.fuel - COSTS.thrustFuelPerSecond * dt);
    for (let i = 0; i < 2; i++) {
      game.particles.push({
        x: game.ship.x - Math.cos(game.ship.angle) * 14,
        y: game.ship.y - Math.sin(game.ship.angle) * 14,
        vx: -game.ship.vx * 0.2 + (Math.random() - 0.5) * 22,
        vy: -game.ship.vy * 0.2 + (Math.random() - 0.5) * 22,
        life: 1,
      });
    }
  }
  if (impact > SHIP.safeImpactSpeed) {
    const damage = Math.round((impact - SHIP.safeImpactSpeed) * 0.22);
    game.hull -= damage;
    game.sfx.hazard();
    hud.toast(`Impact at ${Math.round(impact)} u/s — hull −${damage}.`);
    if (game.hull <= 0) loseExpedition('The hull gave way against a world that did not move.');
  }
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 1.5;
  }
  game.particles = game.particles.filter((p) => p.life > 0);

  // The scan ping reveals what it washes over.
  if (game.scan) {
    game.scan.t += dt / 0.9;
    const reach = RANGES.scan * game.scan.t;
    for (const site of game.sector.sites) {
      if (!site.revealed && Math.hypot(site.x - game.ship.x, site.y - game.ship.y) <= reach) site.revealed = true;
    }
    if (game.scan.t >= 1) game.scan = null;
  }

  // Surveying: hold inside range, drifting slowly, E held down.
  const target = nearestSite(RANGES.survey, (s) => s.revealed && !s.surveyed);
  if (target && keys.has('KeyE') && game.ship.speed <= RANGES.surveyMaxSpeed) {
    if (!game.survey || game.survey.site !== target) game.survey = { site: target, progress: 0 };
    game.survey.progress += dt / RANGES.surveySeconds;
    if (game.survey.progress >= 1) {
      game.survey = null;
      resolveSurvey(target);
    }
  } else if (game.survey) {
    game.survey.progress -= dt / RANGES.surveySeconds;
    if (game.survey.progress <= 0) game.survey = null;
  }

  // Scooping: skim a gas giant's atmosphere and drink.
  const giant = nearestSite(RANGES.scoop, (s) => s.kind === 'world' && s.type === 'gas giant');
  if (giant && game.fuel < 100) {
    game.fuel = Math.min(100, game.fuel + COSTS.scoopFuelPerSecond * dt);
  }

  // The contract clock.
  game.day += dt / EXPEDITION.secondsPerDay;
  if (game.day >= EXPEDITION.days && !game.contractDone) {
    loseExpedition('Day 90 came down like a curtain, the contract unfinished.');
  }
  if (game.fuel <= 0 && game.ship.speed < 4 && !giant) {
    loseExpedition('Out of fuel and out of drift, the ship went quiet between the stars.');
  }

  game.camera.x += (game.ship.x - game.camera.x) * Math.min(1, dt * 5);
  game.camera.y += (game.ship.y - game.camera.y) * Math.min(1, dt * 5);

  hud.update(nearestSystem(game.sector, game.ship.x, game.ship.y));
  hud.tickToast();
  updateBanner(target, giant);
}

function updateBanner(target, giant) {
  if (game.survey) hud.setBanner(`SURVEYING ${game.survey.site.name.toUpperCase()} — HOLD POSITION…`);
  else if (target) {
    hud.setBanner(game.ship.speed <= RANGES.surveyMaxSpeed
      ? `HOLD E — SURVEY ${target.name.toUpperCase()} (${target.designation})`
      : `SLOW DOWN TO SURVEY ${target.name.toUpperCase()}`);
  } else if (nearestBase()) hud.setBanner('F — DOCK: TRADE SALVAGE FOR FUEL AND REPAIRS');
  else if (giant) hud.setBanner(`SKIMMING ${giant.name.toUpperCase()} — SCOOPING VOLATILES`);
  else if (game.fuel <= 20) hud.setBanner('FUEL LOW — SCOOP A GAS GIANT OR REACH A STARBASE');
  else hud.setBanner('');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (game.state === 'playing') {
    game.time += dt;
    update(dt);
  }
  drawScene(ctx, game, canvas.width, canvas.height);
  if (game.state === 'playing' || game.state === 'title') requestAnimationFrame(frame);
}

// ---- boot ----------------------------------------------------------------

if (shotName) {
  applyShotState(game, recordDiscovery, shotName);
  document.getElementById('title-screen').style.display = 'none';
  game.time = 1.2;
  hud.update(nearestSystem(game.sector, game.ship.x, game.ship.y));
  drawScene(ctx, game, canvas.width, canvas.height);
  window.__deepdrift = { game, ready: true, state: () => game.state };
} else {
  hud.update(nearestSystem(game.sector, game.ship.x, game.ship.y));
  window.__deepdrift = { game, ready: true, state: () => game.state };
  requestAnimationFrame(frame);
}
