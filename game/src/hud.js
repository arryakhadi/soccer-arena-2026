// SPDX-License-Identifier: MIT

export class HUD {
  constructor() {
    this.homeScore = 0;
    this.awayScore = 0;
    this.timeRemaining = 0;
  }

  update(homeScore, awayScore, timeRemaining) {
    this.homeScore = homeScore;
    this.awayScore = awayScore;
    this.timeRemaining = timeRemaining;
  }

  draw(ctx, width) {
    ctx.save();

    const boxWidth = 360;
    const boxHeight = 56;
    const boxX = (width - boxWidth) / 2;
    const boxY = 16;
    const radius = 12;

    // Background panel for scoreboard
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxHeight, radius);
    ctx.fill();
    ctx.stroke();

    // Team Left (BIRU)
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#00b4d8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('BIRU', boxX + 24, boxY + boxHeight / 2 - 4);

    // Team Right (MERAH)
    ctx.fillStyle = '#e63946';
    ctx.textAlign = 'right';
    ctx.fillText('MERAH', boxX + boxWidth - 24, boxY + boxHeight / 2 - 4);

    // Score in center (bold 26px white)
    ctx.font = 'bold 26px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    const scoreStr = `${this.homeScore} - ${this.awayScore}`;
    ctx.fillText(scoreStr, boxX + boxWidth / 2, boxY + boxHeight / 2 - 6);

    // Clock (MM:SS two digits, 12px #95d5b2)
    const mins = Math.floor(Math.max(0, this.timeRemaining) / 60);
    const secs = Math.floor(Math.max(0, this.timeRemaining) % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    ctx.font = '12px monospace';
    ctx.fillStyle = '#95d5b2';
    ctx.textAlign = 'center';
    ctx.fillText(timeStr, boxX + boxWidth / 2, boxY + boxHeight - 12);

    ctx.restore();
  }
}
