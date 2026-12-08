// SPDX-License-Identifier: MIT
import { CONFIG } from './constants.js';

export class Player {
  constructor(x, y, team, color, isControlled = false) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.baseX = x;
    this.baseY = y;
    this.vx = 0;
    this.vy = 0;
    this.team = team; // 'home' or 'away'
    this.color = color;
    this.facingX = 1;
    this.facingY = 0;
    this.isControlled = isControlled;
    this.radius = CONFIG.PLAYER_RADIUS;
    this.stamina = 100;
    this.speed = 3.2;
  }

  reset() {
    this.x = this.startX;
    this.y = this.startY;
    this.vx = 0;
    this.vy = 0;
  }

  update(input, ball) {
    if (this.isControlled) {
      let ax = 0;
      let ay = 0;
      if (input.keys['ArrowUp'] || input.keys['KeyW']) ay -= CONFIG.ACCEL;
      if (input.keys['ArrowDown'] || input.keys['KeyS']) ay += CONFIG.ACCEL;
      if (input.keys['ArrowLeft'] || input.keys['KeyA']) ax -= CONFIG.ACCEL;
      if (input.keys['ArrowRight'] || input.keys['KeyD']) ax += CONFIG.ACCEL;

      this.vx += ax;
      this.vy += ay;
      this.vx *= 0.85;
      this.vy *= 0.85;

      this.x += this.vx;
      this.y += this.vy;
    } else {
      // Posisi AI diatur oleh updateAI() di main.js
    }

    // Boundaries
    const minX = 50 + this.radius;
    const maxX = CONFIG.FIELD_WIDTH - 50 - this.radius;
    const minY = 50 + this.radius;
    const maxY = CONFIG.FIELD_HEIGHT - 50 - this.radius;

    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    if (this.y < minY) this.y = minY;
    if (this.y > maxY) this.y = maxY;
  }

  draw(ctx) {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.arc(this.x, this.y + 6, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Number on shirt
    if (this.number) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(this.number), this.x, this.y + 1);
    }

    if (this.isControlled) {
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
