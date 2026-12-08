// SPDX-License-Identifier: MIT
import { CONFIG } from './constants.js';

export class Ball {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.z = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.radius = CONFIG.BALL_RADIUS;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.z += this.vz;
    this.vz -= 0.25;

    if (this.z <= 0) {
      this.z = 0;
      this.vz = Math.abs(this.vz) > 1 ? -this.vz * 0.4 : 0;
      this.vx *= 0.96;
      this.vy *= 0.96;
    }

    this.vx *= CONFIG.FRICTION;
    this.vy *= CONFIG.FRICTION;

    const wallMargin = CONFIG.WALL_MARGIN;
    const fieldW = CONFIG.FIELD_WIDTH;
    const fieldH = CONFIG.FIELD_HEIGHT;
    const goalWidth = CONFIG.GOAL_WIDTH;
    const goalDepth = CONFIG.GOAL_DEPTH;

    const minY = wallMargin + this.radius;
    const maxY = fieldH - wallMargin - this.radius;

    // Standard field boundaries
    const standardMinX = wallMargin + this.radius;
    const standardMaxX = fieldW - wallMargin - this.radius;

    // Goal mouth vertical range
    const goalYTop = (fieldH - goalWidth) / 2;
    const goalYBottom = goalYTop + goalWidth;

    const inGoalMouth = this.y >= goalYTop && this.y <= goalYBottom;

    const absoluteMinX = wallMargin - goalDepth + this.radius;
    const absoluteMaxX = fieldW - wallMargin + goalDepth - this.radius;

    if (inGoalMouth) {
      // Allow ball to enter goal nets
      if (this.x < absoluteMinX) {
        this.x = absoluteMinX;
        this.vx *= -0.7;
      } else if (this.x > absoluteMaxX) {
        this.x = absoluteMaxX;
        this.vx *= -0.7;
      }
    } else {
      // Bounce off regular side walls
      if (this.x < standardMinX) {
        this.x = standardMinX;
        this.vx *= -0.7;
      } else if (this.x > standardMaxX) {
        this.x = standardMaxX;
        this.vx *= -0.7;
      }
    }

    // Top and bottom walls
    if (this.y < minY) {
      this.y = minY;
      this.vy *= -0.7;
    } else if (this.y > maxY) {
      this.y = maxY;
      this.vy *= -0.7;
    }
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.z = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
  }

  draw(ctx) {
    // Shadow on ground
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 4, this.radius * 0.8, this.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Actual ball elevated by z
    const drawY = this.y - this.z;
    const currentRadius = this.radius * (1 + this.z / 60);
    ctx.beginPath();
    ctx.arc(this.x, drawY, currentRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#111827';
    ctx.stroke();
    ctx.closePath();
  }
}
