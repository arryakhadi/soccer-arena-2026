// SPDX-License-Identifier: MIT
import { CONFIG } from './constants.js';

export class Match {
  constructor() {
    this.homeScore = 0;
    this.awayScore = 0;
    this.matchTime = CONFIG.MATCH_DURATION;
    this.isOver = false;
    this.state = 'playing';
    this.goalTimer = 0;
    this.scorer = '';
  }

  update(dt, ball, players) {
    if (this.isOver) return;

    if (this.state === 'playing') {
      this.matchTime -= dt;
      if (this.matchTime <= 0) {
        this.matchTime = 0;
        this.isOver = true;
        this.state = 'ended';
      }

      const goalY1 = (CONFIG.FIELD_HEIGHT - CONFIG.GOAL_WIDTH) / 2;
      const goalY2 = goalY1 + CONFIG.GOAL_WIDTH;

      if (ball.x <= 50 && ball.y >= goalY1 && ball.y <= goalY2) {
        this.awayScore++;
        this.triggerGoal('Tim Lawan');
      } else if (ball.x >= CONFIG.FIELD_WIDTH - 50 && ball.y >= goalY1 && ball.y <= goalY2) {
        this.homeScore++;
        this.triggerGoal('Tim Kamu');
      }
    } else if (this.state === 'goal') {
      this.goalTimer -= dt;
      if (this.goalTimer <= 0) {
        this.resetPositions(ball, players);
        this.state = 'playing';
      }
    }
  }

  triggerGoal(scorerTeam) {
    this.state = 'goal';
    this.goalTimer = 2.5;
    this.scorer = scorerTeam;
  }

  resetPositions(ball, players) {
    ball.reset(CONFIG.FIELD_WIDTH / 2, CONFIG.FIELD_HEIGHT / 2);
    players.forEach(p => p.reset());
  }

  draw(ctx, width, height) {
    if (this.state === 'goal') {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#52b788';
      ctx.font = 'bold 48px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`GOAL!`, width / 2, height / 2 - 20);

      ctx.fillStyle = '#ffffff';
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText(`${this.scorer} mencetak angka!`, width / 2, height / 2 + 30);
      ctx.restore();
    }
  }
}
