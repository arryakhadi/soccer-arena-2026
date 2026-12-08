// SPDX-License-Identifier: MIT
import { CONFIG } from './constants.js';

export class Pitch {
  constructor() {}

  draw(ctx, width, height) {
    // Field background
    ctx.fillStyle = '#2e8b57';
    ctx.fillRect(0, 0, width, height);

    // Pitch stripes (mow pattern)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    const stripeWidth = 80;
    for (let x = 40; x < width - 40; x += stripeWidth * 2) {
      ctx.fillRect(x, 40, stripeWidth, height - 80);
    }

    // Outer boundary / Touchlines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    // Halfway line
    ctx.beginPath();
    ctx.moveTo(width / 2, 40);
    ctx.lineTo(width / 2, height - 40);
    ctx.stroke();

    // Center circle
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 70, 0, Math.PI * 2);
    ctx.stroke();

    // Center spot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Left Penalty Area
    ctx.strokeRect(40, (height - 300) / 2, 160, 300);

    // Right Penalty Area
    ctx.strokeRect(width - 40 - 160, (height - 300) / 2, 160, 300);

    // Goals
    const goalWidth = CONFIG.GOAL_WIDTH;
    const goalDepth = 45;
    const goalY = (height - goalWidth) / 2;

    // Left goal net and fill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(40 - goalDepth, goalY, goalDepth, goalWidth);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    for (let gx = 40 - goalDepth; gx < 40; gx += 10) {
      ctx.beginPath();
      ctx.moveTo(gx, goalY);
      ctx.lineTo(gx, goalY + goalWidth);
      ctx.stroke();
    }
    for (let gy = goalY; gy <= goalY + goalWidth; gy += 10) {
      ctx.beginPath();
      ctx.moveTo(40 - goalDepth, gy);
      ctx.lineTo(40, gy);
      ctx.stroke();
    }

    // Right goal net and fill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(width - 40, goalY, goalDepth, goalWidth);
    for (let gx = width - 40; gx <= width - 40 + goalDepth; gx += 10) {
      ctx.beginPath();
      ctx.moveTo(gx, goalY);
      ctx.lineTo(gx, goalY + goalWidth);
      ctx.stroke();
    }
    for (let gy = goalY; gy <= goalY + goalWidth; gy += 10) {
      ctx.beginPath();
      ctx.moveTo(width - 40, gy);
      ctx.lineTo(width - 40 + goalDepth, gy);
      ctx.stroke();
    }

    // Goal posts outline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(40 - goalDepth, goalY, goalDepth, goalWidth);
    ctx.strokeRect(width - 40, goalY, goalDepth, goalWidth);
  }
}
