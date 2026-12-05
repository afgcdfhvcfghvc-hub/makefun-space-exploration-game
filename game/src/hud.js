// The heads-up display: resource figures, the expedition clock, the sector
// chart that fills in as scans land, and the ship's log of what was found.

import { EXPEDITION, SECTOR } from './config.js';

function el(id) {
  return document.getElementById(id);
}

export class Hud {
  constructor(game) {
    this.game = game;
    this.fuelFill = el('fuel-fill');
    this.fuelNum = el('fuel-num');
    this.hullFill = el('hull-fill');
    this.hullNum = el('hull-num');
    this.dataNum = el('data-num');
    this.salvageNum = el('salvage-num');
    this.dayNum = el('day-num');
    this.foundNum = el('found-num');
    this.systemName = el('system-name');
    this.speedNum = el('speed-num');
    this.banner = el('banner');
    this.logList = el('log-list');
    this.toastBox = el('toast');
    this.chart = el('chart').getContext('2d');
    this.toastUntil = 0;
  }

  bar(fill, num, value) {
    const v = Math.max(0, Math.min(100, value));
    fill.style.width = `${v}%`;
    fill.classList.toggle('low', v <= 25);
    num.textContent = String(Math.ceil(v));
  }

  update(currentSystem) {
    const g = this.game;
    this.bar(this.fuelFill, this.fuelNum, g.fuel);
    this.bar(this.hullFill, this.hullNum, g.hull);
    this.dataNum.textContent = String(g.data);
    this.salvageNum.textContent = String(g.salvage);
    this.dayNum.textContent = `${Math.floor(g.day) + 1} / ${EXPEDITION.days}`;
    this.foundNum.textContent = `${g.discoveries.length} / ${EXPEDITION.goalDiscoveries}`;
    this.systemName.textContent = currentSystem.name;
    this.speedNum.textContent = `${Math.round(g.ship.speed)} u/s`;
    this.drawChart();
  }

  setBanner(text) {
    this.banner.textContent = text;
    this.banner.style.opacity = text ? '1' : '0';
  }

  toast(text, ms = 3400) {
    this.toastBox.textContent = text;
    this.toastBox.style.opacity = '1';
    this.toastUntil = performance.now() + ms;
  }

  tickToast() {
    if (this.toastUntil && performance.now() > this.toastUntil) {
      this.toastBox.style.opacity = '0';
      this.toastUntil = 0;
    }
  }

  // One log entry: day, the find's title, its yield, and the story.
  addLog(day, title, yieldText, story) {
    const li = document.createElement('li');
    const head = document.createElement('div');
    head.className = 'log-head';
    head.textContent = `DAY ${Math.floor(day) + 1} — ${title}`;
    const yieldLine = document.createElement('div');
    yieldLine.className = 'log-yield';
    yieldLine.textContent = yieldText;
    const body = document.createElement('div');
    body.className = 'log-body';
    body.textContent = story;
    li.append(head, yieldLine, body);
    this.logList.prepend(li);
  }

  // The sector chart: only what scans have revealed is drawn.
  drawChart() {
    const ctx = this.chart;
    const g = this.game;
    const W = 232;
    const scale = W / SECTOR.size;
    ctx.fillStyle = '#060a18';
    ctx.fillRect(0, 0, W, W);
    ctx.strokeStyle = 'rgba(120, 160, 220, 0.25)';
    ctx.strokeRect(0.5, 0.5, W - 1, W - 1);
    for (const system of g.sector.systems) {
      ctx.fillStyle = 'rgba(255, 217, 138, 0.9)';
      ctx.beginPath();
      ctx.arc(system.x * scale, system.y * scale, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const site of g.sector.sites) {
      if (!site.revealed) continue;
      ctx.fillStyle = site.surveyed ? '#6effaa' : 'rgba(170, 200, 240, 0.55)';
      ctx.fillRect(site.x * scale - 1.2, site.y * scale - 1.2, 2.4, 2.4);
    }
    for (const base of g.sector.starbases) {
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(base.x * scale - 2.4, base.y * scale - 2.4, 4.8, 4.8);
    }
    if (g.waypoint) {
      ctx.strokeStyle = '#ffaa5a';
      ctx.beginPath();
      ctx.moveTo(g.waypoint.x * scale - 4, g.waypoint.y * scale);
      ctx.lineTo(g.waypoint.x * scale + 4, g.waypoint.y * scale);
      ctx.moveTo(g.waypoint.x * scale, g.waypoint.y * scale - 4);
      ctx.lineTo(g.waypoint.x * scale, g.waypoint.y * scale + 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(g.ship.x * scale, g.ship.y * scale, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
