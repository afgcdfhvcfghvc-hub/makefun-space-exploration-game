// The survey ship: thrust, drift and the occasional argument with a planet.
// Movement is Newtonian — cut the thrust and the ship keeps its velocity,
// which is what makes a fuel-efficient route a skill rather than a setting.

export const SHIP = {
  radius: 13,
  thrustAccel: 165, // units per second squared
  rotateSpeed: 2.9, // radians per second
  brakeDamp: 1.9, // velocity multiplier per second while braking
  drag: 0.015, // faint drag so a drift always settles, eventually
  safeImpactSpeed: 55, // hitting a world slower than this costs no hull
};

export class Ship {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2;
    this.thrusting = false;
  }

  get speed() {
    return Math.hypot(this.vx, this.vy);
  }

  // input: { rotate: -1..1, thrust: boolean, brake: boolean }.
  // bodies: circles { x, y, radius } the ship must not pass through.
  // Returns the hardest impact speed this step, 0 when there was none.
  update(dt, input, bodies) {
    this.angle += input.rotate * SHIP.rotateSpeed * dt;
    this.thrusting = input.thrust;
    if (input.thrust) {
      this.vx += Math.cos(this.angle) * SHIP.thrustAccel * dt;
      this.vy += Math.sin(this.angle) * SHIP.thrustAccel * dt;
    }
    const damp = input.brake ? Math.exp(-SHIP.brakeDamp * dt) : Math.exp(-SHIP.drag * dt);
    this.vx *= damp;
    this.vy *= damp;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    let impact = 0;
    for (const body of bodies) {
      const dx = this.x - body.x;
      const dy = this.y - body.y;
      const dist = Math.hypot(dx, dy);
      const min = body.radius + SHIP.radius;
      if (dist > 0 && dist < min) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.x = body.x + nx * min;
        this.y = body.y + ny * min;
        const into = this.vx * nx + this.vy * ny;
        if (into < 0) {
          impact = Math.max(impact, -into);
          this.vx -= into * nx * 1.4; // a bounce with a little energy kept
          this.vy -= into * ny * 1.4;
        }
      }
    }
    return impact;
  }
}
