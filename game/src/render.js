// Canvas rendering: parallax starfield, nebulae, six suns, eight kinds of world,
// derelicts, ruins, comets, starbases, the scan ring and the ship herself.
// Everything is drawn from the sector's seeds, so a world looks the same on
// every visit — Threnody's rings are Threnody's rings.

import { Rng } from './random.js';
import { RANGES } from './config.js';

const PALETTES = {
  'gas giant': { bands: ['#d9a05b', '#b97e46', '#e8c07a', '#a5663a', '#e3b96e'], spot: '#f4e3bb' },
  ocean: { base: '#2e6fb7', patch: '#4d94d6', cap: '#eaf6ff' },
  ice: { base: '#bcd9e8', patch: '#eef8ff', deep: '#8fb8d4' },
  lava: { base: '#3a2a28', crack: '#ff7a2a', glow: '#ffb35c' },
  desert: { base: '#d9b26a', patch: '#b98d4a', deep: '#96702f' },
  jungle: { base: '#3f8f4f', patch: '#2c6b3a', light: '#69b86e' },
  barren: { base: '#8d8578', patch: '#6f695d', light: '#a89f8f' },
  crystal: { base: '#5fb8ad', patch: '#357a74', light: '#a8e6dd' },
};

const NEBULAE = [
  { x: 1800, y: 1500, r: 1500, colour: 'rgba(88, 60, 160, 0.16)' },
  { x: 7300, y: 2100, r: 1700, colour: 'rgba(30, 110, 130, 0.14)' },
  { x: 4600, y: 6800, r: 1900, colour: 'rgba(150, 70, 60, 0.12)' },
  { x: 1200, y: 7600, r: 1400, colour: 'rgba(40, 90, 140, 0.13)' },
  { x: 8100, y: 7900, r: 1500, colour: 'rgba(96, 52, 140, 0.13)' },
];

// 1,400 stars fixed in world space, plus their twinkle phase.
function buildStarfield() {
  const rng = new Rng('deep-drift-starfield');
  const stars = [];
  for (let i = 0; i < 1400; i++) {
    stars.push({
      x: rng.range(0, 9200),
      y: rng.range(0, 9200),
      r: rng.range(0.6, 2.1),
      phase: rng.range(0, Math.PI * 2),
      warm: rng.chance(0.3),
    });
  }
  return stars;
}
const STARFIELD = buildStarfield();

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function paintWorld(ctx, site, time) {
  const rng = new Rng(site.lookSeed);
  const p = PALETTES[site.type];
  const { x, y, radius: r } = site;
  ctx.save();
  circle(ctx, x, y, r);
  ctx.clip();
  if (site.type === 'gas giant') {
    let yy = y - r;
    let i = 0;
    while (yy < y + r) {
      const h = r * rng.range(0.16, 0.3);
      ctx.fillStyle = p.bands[i % p.bands.length];
      ctx.fillRect(x - r, yy, r * 2, h + 1);
      yy += h;
      i++;
    }
    ctx.fillStyle = p.spot;
    ctx.beginPath();
    ctx.ellipse(x + r * 0.3, y + r * 0.25, r * 0.22, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = p.base;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 ? p.patch : (p.light ?? p.patch);
      ctx.beginPath();
      ctx.ellipse(x + rng.range(-r, r) * 0.7, y + rng.range(-r, r) * 0.7, rng.range(r * 0.12, r * 0.34), rng.range(r * 0.08, r * 0.2), rng.range(0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
    if (site.type === 'lava') {
      ctx.strokeStyle = p.crack;
      ctx.lineWidth = 2;
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 8;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        let px = x + rng.range(-r, r) * 0.7;
        let py = y + rng.range(-r, r) * 0.7;
        ctx.moveTo(px, py);
        for (let j = 0; j < 3; j++) {
          px += rng.range(-r, r) * 0.4;
          py += rng.range(-r, r) * 0.4;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    if (site.type === 'ice' || site.type === 'ocean') {
      ctx.fillStyle = site.type === 'ice' ? p.patch : p.cap;
      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.82, r * 0.52, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (site.type === 'barren') {
      ctx.fillStyle = p.patch;
      for (let i = 0; i < 6; i++) {
        circle(ctx, x + rng.range(-r, r) * 0.65, y + rng.range(-r, r) * 0.65, rng.range(2, r * 0.16));
        ctx.fill();
      }
    }
    if (site.type === 'crystal') {
      ctx.strokeStyle = p.light;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(x + rng.range(-r, r) * 0.8, y + rng.range(-r, r) * 0.8);
        ctx.lineTo(x + rng.range(-r, r) * 0.8, y + rng.range(-r, r) * 0.8);
        ctx.stroke();
      }
    }
  }
  // Night side shading: a soft shadow from the lower right.
  const shade = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.3, x, y, r * 1.25);
  shade.addColorStop(0, 'rgba(255,255,255,0.10)');
  shade.addColorStop(0.55, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(2,4,12,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  if (site.ringed) {
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 214, 170, 0.55)';
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.55, r * 0.42, -0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(180, 210, 255, 0.25)';
  ctx.lineWidth = 1;
  circle(ctx, x, y, r);
  ctx.stroke();
}

function paintAnomaly(ctx, site, time) {
  const { x, y } = site;
  ctx.save();
  ctx.translate(x, y);
  if (site.type === 'derelict') {
    ctx.rotate(0.6 + Math.sin(time * 0.1 + site.lookSeed) * 0.05);
    ctx.fillStyle = '#7d8894';
    ctx.fillRect(-20, -6, 40, 12);
    ctx.fillStyle = '#5a646e';
    ctx.fillRect(-26, -3, 8, 6);
    ctx.fillRect(14, -10, 5, 20);
    ctx.fillStyle = '#ffb36b';
    ctx.fillRect(-4, -2, 3, 3); // one light, still on
  } else if (site.type === 'ruin') {
    ctx.fillStyle = '#9a8f7a';
    for (const dx of [-16, -5, 7, 17]) {
      const h = 12 + ((site.lookSeed >> (dx + 20)) % 10);
      ctx.fillRect(dx, -h, 5, h + 8);
    }
    ctx.fillRect(-20, -20, 44, 4);
  } else {
    // comet: a bright head and a long ion tail
    const grad = ctx.createLinearGradient(0, 0, -90, -26);
    grad.addColorStop(0, 'rgba(190, 230, 255, 0.75)');
    grad.addColorStop(1, 'rgba(190, 230, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(-90, -26);
    ctx.lineTo(-90, 16);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eaf7ff';
    circle(ctx, 0, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

function paintStarbase(ctx, base, time) {
  ctx.save();
  ctx.translate(base.x, base.y);
  ctx.rotate(time * 0.05);
  ctx.strokeStyle = '#cfe0ee';
  ctx.lineWidth = 3;
  circle(ctx, 0, 0, 22);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(0, 34);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  circle(ctx, base.x, base.y, 4);
  ctx.fill();
}

function paintShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flicker = 16 + Math.sin(time * 42) * 5 + Math.random() * 4;
    const flame = ctx.createLinearGradient(-12, 0, -12 - flicker, 0);
    flame.addColorStop(0, 'rgba(255, 220, 150, 0.95)');
    flame.addColorStop(0.4, 'rgba(255, 140, 60, 0.8)');
    flame.addColorStop(1, 'rgba(255, 80, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-11, -4.5);
    ctx.lineTo(-12 - flicker, 0);
    ctx.lineTo(-11, 4.5);
    ctx.closePath();
    ctx.fill();
  }
  // Survey ship silhouette: a long hull, two sensor nacelles, an orange stripe.
  ctx.fillStyle = '#e8eef4';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(4, -6);
  ctx.lineTo(-10, -6);
  ctx.lineTo(-14, -13);
  ctx.lineTo(-7, -13);
  ctx.lineTo(-4, -6);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-7, 13);
  ctx.lineTo(-14, 13);
  ctx.lineTo(-10, 6);
  ctx.lineTo(4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff8c42';
  ctx.fillRect(-2, -6, 4, 12);
  ctx.fillStyle = '#9fd8ff';
  circle(ctx, 8, 0, 3);
  ctx.fill();
  ctx.restore();
}

// The whole scene. `game` carries the sector, ship, camera and effect state.
export function drawScene(ctx, game, width, height) {
  const { sector, ship, camera, time } = game;
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2 - camera.x, height / 2 - camera.y);

  for (const neb of NEBULAE) {
    const g = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.r);
    g.addColorStop(0, neb.colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(neb.x - neb.r, neb.y - neb.r, neb.r * 2, neb.r * 2);
  }
  for (const star of STARFIELD) {
    const tw = 0.65 + 0.35 * Math.sin(time * 1.7 + star.phase);
    ctx.fillStyle = star.warm ? `rgba(255, 226, 170, ${0.75 * tw})` : `rgba(205, 225, 255, ${0.8 * tw})`;
    circle(ctx, star.x, star.y, star.r);
    ctx.fill();
  }

  // Suns and their systems.
  for (const system of sector.systems) {
    const glow = ctx.createRadialGradient(system.x, system.y, 0, system.x, system.y, system.starRadius * 2.7);
    glow.addColorStop(0, 'rgba(255, 220, 150, 0.34)');
    glow.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = glow;
    circle(ctx, system.x, system.y, system.starRadius * 2.7);
    ctx.fill();
    ctx.fillStyle = system.starColor;
    circle(ctx, system.x, system.y, system.starRadius);
    ctx.fill();
    ctx.fillStyle = 'rgba(230, 240, 255, 0.85)';
    ctx.font = '600 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(system.name.toUpperCase(), system.x, system.y - system.starRadius - 14);
  }

  for (const base of sector.starbases) paintStarbase(ctx, base, time);

  // Sites: unrevealed ones are invisible — the chart fills only where a scan has been.
  for (const site of sector.sites) {
    if (!site.revealed) continue;
    if (site.kind === 'world') paintWorld(ctx, site, time);
    else paintAnomaly(ctx, site, time);
    if (site.surveyed) {
      ctx.strokeStyle = 'rgba(110, 255, 170, 0.8)';
      ctx.lineWidth = 2;
      circle(ctx, site.x, site.y, site.radius + 7);
      ctx.stroke();
    }
    ctx.fillStyle = site.surveyed ? 'rgba(160, 255, 200, 0.9)' : 'rgba(220, 235, 255, 0.85)';
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(site.name, site.x, site.y + site.radius + 18);
  }

  // The scan ping, expanding.
  if (game.scan) {
    const t = game.scan.t;
    ctx.strokeStyle = `rgba(120, 220, 255, ${0.75 * (1 - t)})`;
    ctx.lineWidth = 2.5;
    circle(ctx, ship.x, ship.y, RANGES.scan * t);
    ctx.stroke();
    ctx.strokeStyle = `rgba(120, 220, 255, ${0.3 * (1 - t)})`;
    circle(ctx, ship.x, ship.y, RANGES.scan * t * 0.82);
    ctx.stroke();
  }

  // The survey channel: a closing ring around the site being surveyed.
  if (game.survey) {
    const site = game.survey.site;
    ctx.strokeStyle = 'rgba(255, 209, 138, 0.95)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(site.x, site.y, site.radius + 13, -Math.PI / 2, -Math.PI / 2 + game.survey.progress * Math.PI * 2);
    ctx.stroke();
  }

  // Waypoint marker.
  if (game.waypoint) {
    const { x, y } = game.waypoint;
    ctx.strokeStyle = 'rgba(255, 170, 90, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.lineTo(x + 12, y);
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x, y + 12);
    ctx.stroke();
    circle(ctx, x, y, 5);
    ctx.stroke();
  }

  // Exhaust particles.
  for (const p of game.particles) {
    ctx.fillStyle = `rgba(255, 170, 100, ${p.life * 0.7})`;
    circle(ctx, p.x, p.y, 2.2 * p.life + 0.4);
    ctx.fill();
  }

  paintShip(ctx, ship, time);
  ctx.restore();

  // Vignette.
  const vg = ctx.createRadialGradient(width / 2, height / 2, height * 0.42, width / 2, height / 2, height * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, width, height);
}
