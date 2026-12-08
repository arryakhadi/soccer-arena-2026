// SPDX-License-Identifier: MIT
import { CONFIG } from './constants.js';

export class AI {
  constructor(player, team) {
    this.player = player;
    this.team = team;
  }

  update(ball, teammates, opponents) {
    let targetX = ball.x;
    let targetY = ball.y;

    const goalX = 50;
    const goalY = CONFIG.FIELD_HEIGHT / 2;

    const distToBall = Math.hypot(ball.x - this.player.x, ball.y - this.player.y);

    if (ball.x > this.player.x && this.team === 'away' && ball.x > CONFIG.FIELD_WIDTH / 2) {
      targetX = ball.x;
      targetY = ball.y;
    } else {
      targetX = CONFIG.FIELD_WIDTH * 0.75;
      targetY = ball.y * 0.5 + goalY * 0.5;
    }

    const dx = targetX - this.player.x;
    const dy = targetY - this.player.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 5) {
      this.player.vx += (dx / dist) * CONFIG.ACCEL * 0.9;
      this.player.vy += (dy / dist) * CONFIG.ACCEL * 0.9;
    }

    if (distToBall < this.player.radius + ball.radius + 15) {
      const kickAngle = Math.atan2(goalY - ball.y, 50 - ball.x);
      ball.vx = Math.cos(kickAngle) * 12;
      ball.vy = Math.sin(kickAngle) * 12;
    }
  }
}
