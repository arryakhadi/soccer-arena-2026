// SPDX-License-Identifier: MIT
import { CONFIG } from './constants.js';
import { Pitch } from './pitch.js';
import { Player } from './player.js';
import { Ball } from './ball.js';
import { InputHandler } from './input.js';
import { HUD } from './hud.js';
import { Match } from './match.js';
import { AudioManager } from './audio.js';

function separatePlayers() {
  for (let i = 0; i < allPlayers.length; i++) {
    for (let j = i + 1; j < allPlayers.length; j++) {
      const p1 = allPlayers[i];
      const p2 = allPlayers[j];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      const minDist = p1.radius + p2.radius;
      if (dist < minDist && dist > 0) {
        const overlap = minDist - dist;
        const nx = dx / dist;
        const ny = dy / dist;
        const totalMass = (p1.mass || 1) + (p2.mass || 1);
        const ratio1 = (p2.mass || 1) / totalMass;
        const ratio2 = (p1.mass || 1) / totalMass;
        p1.x -= nx * overlap * ratio1;
        p1.y -= ny * overlap * ratio1;
        p2.x += nx * overlap * ratio2;
        p2.y += ny * overlap * ratio2;
      }
    }
  }
}

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const gameOverScreen = document.getElementById('gameover-screen');
const restartBtn = document.getElementById('restart-btn');
const gameoverTitle = document.getElementById('gameover-title');
const gameoverScore = document.getElementById('gameover-score');

let gameStarted = false;
let paused = false;
let lastTime = 0;

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && gameStarted) {
    paused = !paused;
  }
});

const pitch = new Pitch();
const ball = new Ball(CONFIG.FIELD_WIDTH / 2, CONFIG.FIELD_HEIGHT / 2);

// Teams: Home (Blue) vs Away (Red) - 5 players each (1 GK near left goal, 4 outfield)
const homeTeam = [
  new Player(90, CONFIG.FIELD_HEIGHT * 0.5, 'home', '#1b4965', false),
  new Player(260, CONFIG.FIELD_HEIGHT * 0.3, 'home', '#219ebc', false),
  new Player(260, CONFIG.FIELD_HEIGHT * 0.7, 'home', '#219ebc', false),
  new Player(420, CONFIG.FIELD_HEIGHT * 0.35, 'home', '#00b4d8', false),
  new Player(420, CONFIG.FIELD_HEIGHT * 0.65, 'home', '#00b4d8', true),
];

const awayTeam = [
  new Player(CONFIG.FIELD_WIDTH - 90, CONFIG.FIELD_HEIGHT * 0.5, 'away', '#780000', false),
  new Player(CONFIG.FIELD_WIDTH - 260, CONFIG.FIELD_HEIGHT * 0.3, 'away', '#c1121f', false),
  new Player(CONFIG.FIELD_WIDTH - 260, CONFIG.FIELD_HEIGHT * 0.7, 'away', '#c1121f', false),
  new Player(CONFIG.FIELD_WIDTH - 420, CONFIG.FIELD_HEIGHT * 0.35, 'away', '#e63946', false),
  new Player(CONFIG.FIELD_WIDTH - 420, CONFIG.FIELD_HEIGHT * 0.65, 'away', '#e63946', false),
];

const allPlayers = [...homeTeam, ...awayTeam];
homeTeam.forEach((p, i) => { p.number = i + 1; });
awayTeam.forEach((p, i) => { p.number = i + 1; });
let controlledPlayerIndex = 4;

const input = new InputHandler();
const hud = new HUD();
const match = new Match();
const sound = new AudioManager();

startBtn.addEventListener('click', () => {
  startScreen.classList.add('hidden');
  gameStarted = true;
  lastTime = performance.now();
  sound.init();
  sound.playWhistle();
});

restartBtn.addEventListener('click', () => {
  window.location.reload();
});

// Switch controlled player with Q or auto switch to closest player
let switchCooldown = 0;
function checkPlayerSwitch() {
  if (switchCooldown > 0) switchCooldown--;

  let bestIdx = -1;
  let minDist = Infinity;
  homeTeam.forEach((p, idx) => {
    if (idx === 0) return; // Do not switch to goalkeeper
    const d = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (d < minDist) {
      minDist = d;
      bestIdx = idx;
    }
  });

  const currentControlled = homeTeam[controlledPlayerIndex];
  const currentDist = Math.hypot(ball.x - currentControlled.x, ball.y - currentControlled.y);

  const shouldSwitchManual = input.keys['KeyQ'] && switchCooldown === 0;
  const shouldSwitchAuto = switchCooldown === 0 && bestIdx !== -1 && bestIdx !== controlledPlayerIndex && (currentDist - minDist >= 80);

  if (shouldSwitchManual) {
    homeTeam[controlledPlayerIndex].isControlled = false;
    controlledPlayerIndex = bestIdx !== -1 ? bestIdx : (controlledPlayerIndex + 1) % (homeTeam.length - 1) + 1;
    homeTeam[controlledPlayerIndex].isControlled = true;
    switchCooldown = 30;
  } else if (shouldSwitchAuto) {
    homeTeam[controlledPlayerIndex].isControlled = false;
    controlledPlayerIndex = bestIdx;
    homeTeam[controlledPlayerIndex].isControlled = true;
    switchCooldown = 30;
  }
}

function updateAI() {
  // Goalkeepers track ball Y in penalty box
  homeTeam[0].x = 120;
  homeTeam[0].y += (Math.max(250, Math.min(CONFIG.FIELD_HEIGHT - 250, ball.y)) - homeTeam[0].y) * 0.08;

  awayTeam[0].x = CONFIG.FIELD_WIDTH - 120;
  awayTeam[0].y += (Math.max(250, Math.min(CONFIG.FIELD_HEIGHT - 250, ball.y)) - awayTeam[0].y) * 0.08;

  // Home outfield AI (non-controlled)
  const homeOutfield = homeTeam.filter((p, idx) => idx !== 0 && !p.isControlled);
  let closestHome = homeOutfield[0];
  let minHomeDist = Infinity;
  homeOutfield.forEach(p => {
    const d = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (d < minHomeDist) {
      minHomeDist = d;
      closestHome = p;
    }
  });

  homeOutfield.forEach(p => {
    if (p === closestHome) {
      // Chase ball & position behind relative to opponent goal (CONFIG.FIELD_WIDTH - 50, CONFIG.FIELD_HEIGHT / 2)
      const goalX = CONFIG.FIELD_WIDTH - 50;
      const goalY = CONFIG.FIELD_HEIGHT / 2;
      const toGoalX = goalX - ball.x;
      const toGoalY = goalY - ball.y;
      const toGoalDist = Math.hypot(toGoalX, toGoalY) || 1;
      const dirX = toGoalX / toGoalDist;
      const dirY = toGoalY / toGoalDist;

      const targetX = ball.x - dirX * 30;
      const targetY = ball.y - dirY * 30;

      const distToTarget = Math.hypot(p.x - targetX, p.y - targetY);
      if (distToTarget > 25) {
        const angle = Math.atan2(targetY - p.y, targetX - p.x);
        p.vx = Math.cos(angle) * p.speed;
        p.vy = Math.sin(angle) * p.speed;
      } else {
        const angle = Math.atan2(ball.y - p.y, ball.x - p.x);
        p.vx = Math.cos(angle) * p.speed * 1.3;
        p.vy = Math.sin(angle) * p.speed * 1.3;
      }
      p.x += p.vx;
      p.y += p.vy;
    } else {
      // Return to formation
      const targetX = p.baseX;
      const targetY = p.baseY + (ball.y - CONFIG.FIELD_HEIGHT / 2) * 0.2;
      const angle = Math.atan2(targetY - p.y, targetX - p.x);
      const dist = Math.hypot(targetX - p.x, targetY - p.y);
      if (dist > 15) {
        p.vx = Math.cos(angle) * p.speed * 0.7;
        p.vy = Math.sin(angle) * p.speed * 0.7;
      } else {
        p.vx = 0;
        p.vy = 0;
      }
      p.x += p.vx;
      p.y += p.vy;
    }
  });

  // Away outfield AI
  const awayOutfield = awayTeam.filter((p, idx) => idx !== 0);
  let closestAway = awayOutfield[0];
  let minAwayDist = Infinity;
  awayOutfield.forEach(p => {
    const d = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (d < minAwayDist) {
      minAwayDist = d;
      closestAway = p;
    }
  });

  awayOutfield.forEach(p => {
    if (p === closestAway) {
      // Chase ball & position behind relative to opponent goal (50, CONFIG.FIELD_HEIGHT / 2)
      const goalX = 50;
      const goalY = CONFIG.FIELD_HEIGHT / 2;
      const toGoalX = goalX - ball.x;
      const toGoalY = goalY - ball.y;
      const toGoalDist = Math.hypot(toGoalX, toGoalY) || 1;
      const dirX = toGoalX / toGoalDist;
      const dirY = toGoalY / toGoalDist;

      const targetX = ball.x - dirX * 30;
      const targetY = ball.y - dirY * 30;

      const distToTarget = Math.hypot(p.x - targetX, p.y - targetY);
      if (distToTarget > 25) {
        const angle = Math.atan2(targetY - p.y, targetX - p.x);
        p.vx = Math.cos(angle) * p.speed * 0.8;
        p.vy = Math.sin(angle) * p.speed * 0.8;
      } else {
        const angle = Math.atan2(ball.y - p.y, ball.x - p.x);
        p.vx = Math.cos(angle) * p.speed * 0.9;
        p.vy = Math.sin(angle) * p.speed * 0.9;
      }
      p.x += p.vx;
      p.y += p.vy;
    } else {
      // Return to formation
      const targetX = p.baseX;
      const targetY = p.baseY + (ball.y - CONFIG.FIELD_HEIGHT / 2) * 0.2;
      const angle = Math.atan2(targetY - p.y, targetX - p.x);
      const dist = Math.hypot(targetX - p.x, targetY - p.y);
      if (dist > 15) {
        p.vx = Math.cos(angle) * p.speed * 0.7;
        p.vy = Math.sin(angle) * p.speed * 0.7;
      } else {
        p.vx = 0;
        p.vy = 0;
      }
      p.x += p.vx;
      p.y += p.vy;
    }
  });
}

function handleCollisions() {
  allPlayers.forEach(p => {
    const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (dist < p.radius + ball.radius) {
      let angle = Math.atan2(ball.y - p.y, ball.x - p.x);
      const push = p.radius + ball.radius;
      ball.x = p.x + Math.cos(angle) * push;
      ball.y = p.y + Math.sin(angle) * push;

      let hitPower = 6;
      if (p.isControlled && (input.keys['Space'] || input.isActionPressed())) {
        hitPower = 16;
        sound.playBeep(600, 0.08);
      } else {
        sound.playBeep(200, 0.02);
        if (!p.isControlled) {
          const isGoalkeeper = (p === homeTeam[0] || p === awayTeam[0]);
          hitPower = 9;
          let spread = 0.5;

          if (isGoalkeeper) {
            hitPower = 11;
            const targetX = p.team === 'home' ? CONFIG.FIELD_WIDTH - 50 : 50;
            const targetY = CONFIG.FIELD_HEIGHT / 2;
            const goalAngle = Math.atan2(targetY - p.y, targetX - p.x);
            angle = goalAngle + (Math.random() - 0.5) * 0.1;
          } else {
            if (p.team === 'away') {
              hitPower = 6.5;
              spread = 1.1;
            }
            const targetX = p.team === 'home' ? CONFIG.FIELD_WIDTH - 50 : 50;
            const targetY = CONFIG.FIELD_HEIGHT / 2 + (Math.random() - 0.5) * 200;
            const goalAngle = Math.atan2(targetY - p.y, targetX - p.x);
            angle = goalAngle + (Math.random() - 0.5) * spread;
          }
        }
      }
      ball.vx = Math.cos(angle) * hitPower + (p.vx || 0) * 0.5;
      ball.vy = Math.sin(angle) * hitPower + (p.vy || 0) * 0.5;
    }
  });
}

function update(dt) {
  if (!gameStarted || match.isOver) return;

  checkPlayerSwitch();

// Charging shot state
let shotCharge = 0;

  // Update controlled player movement & facing & sprinting & passing & shooting
  const activePlayer = homeTeam[controlledPlayerIndex];
  const moveDir = input.getMovement();
  if (moveDir.x !== 0 || moveDir.y !== 0) {
    const len = Math.hypot(moveDir.x, moveDir.y);
    activePlayer.facingX = moveDir.x / len;
    activePlayer.facingY = moveDir.y / len;
  }

  let currentSpeed = activePlayer.speed;
  const isSprinting = (input.keys['ShiftLeft'] || input.keys['ShiftRight']) && activePlayer.stamina >= 5 && (moveDir.x !== 0 || moveDir.y !== 0);

  if (isSprinting) {
    currentSpeed *= 1.6;
    activePlayer.stamina = Math.max(0, activePlayer.stamina - 0.6);
  } else {
    activePlayer.stamina = Math.min(100, activePlayer.stamina + 0.25);
  }

  activePlayer.vx += moveDir.x * CONFIG.ACCEL * (isSprinting ? 1.4 : 1.0);
  activePlayer.vy += moveDir.y * CONFIG.ACCEL * (isSprinting ? 1.4 : 1.0);
  activePlayer.vx *= 0.85;
  activePlayer.vy *= 0.85;

  const spd = Math.hypot(activePlayer.vx, activePlayer.vy);
  if (spd > currentSpeed) {
    activePlayer.vx = (activePlayer.vx / spd) * currentSpeed;
    activePlayer.vy = (activePlayer.vy / spd) * currentSpeed;
  }

  activePlayer.x += activePlayer.vx;
  activePlayer.y += activePlayer.vy;

  // Charge shot with Space
  const distToBall = Math.hypot(ball.x - activePlayer.x, ball.y - activePlayer.y);
  if (input.keys['Space']) {
    shotCharge = Math.min(1, shotCharge + 0.03);
  } else {
    if (shotCharge > 0 && distToBall < activePlayer.radius + ball.radius + 12) {
      const power = 8 + 14 * shotCharge;
      ball.vx = activePlayer.facingX * power;
      ball.vy = activePlayer.facingY * power;
      ball.vz = 3 * shotCharge;
      sound.playBeep(400 + shotCharge * 400, 0.08);
    }
    shotCharge = 0;
  }

  // Draw charge bar below active player if charging
  if (shotCharge > 0 && activePlayer.isControlled) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(activePlayer.x - 18, activePlayer.y + 22, 36, 5);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(activePlayer.x - 17, activePlayer.y + 23, 34 * shotCharge, 3);
  }

  // Check for pass (E key or mouse click) when close to ball
  const passDist = Math.hypot(ball.x - activePlayer.x, ball.y - activePlayer.y);
  if ((input.keys['KeyE'] || input.clicked) && passDist < activePlayer.radius + ball.radius + 8) {
    let bestTeammate = null;
    let bestScore = -Infinity;
    let bestIdx = -1;

    homeTeam.forEach((tp, ti) => {
      if (ti === controlledPlayerIndex) return;
      const tdx = tp.x - activePlayer.x;
      const tdy = tp.y - activePlayer.y;
      const tdist = Math.hypot(tdx, tdy);
      if (tdist < 1) return;
      const ndx = tdx / tdist;
      const ndy = tdy / tdist;
      const dot = ndx * (activePlayer.facingX || 1) + ndy * (activePlayer.facingY || 0);
      const score = dot * 2 - tdist * 0.002;

      if (score > bestScore) {
        bestScore = score;
        bestTeammate = tp;
        bestIdx = ti;
      }
    });

    if (bestTeammate) {
      const tdx = bestTeammate.x - ball.x;
      const tdy = bestTeammate.y - ball.y;
      const tdist = Math.hypot(tdx, tdy) || 1;
      const passSpeed = 10;
      ball.vx = (tdx / tdist) * passSpeed;
      ball.vy = (tdy / tdist) * passSpeed;
      sound.playBeep(700, 0.05);

      activePlayer.isControlled = false;
      bestTeammate.isControlled = true;
      controlledPlayerIndex = bestIdx;
    }
    input.clicked = false;
  }

  // Update team AI
  updateAI();

  // Separate overlapping players
  separatePlayers();

  // Clamp player positions inside field boundaries
  allPlayers.forEach(p => {
    const minX = 50 + p.radius;
    const maxX = CONFIG.FIELD_WIDTH - 50 - p.radius;
    const minY = 50 + p.radius;
    const maxY = CONFIG.FIELD_HEIGHT - 50 - p.radius;
    if (p.x < minX) p.x = minX;
    if (p.x > maxX) p.x = maxX;
    if (p.y < minY) p.y = minY;
    if (p.y > maxY) p.y = maxY;
  });

  // Ball update & physics
  ball.update();

  // Collisions with all players
  handleCollisions();

  // Match logic (scoring, timer, reset)
  const prevState = match.state;
  match.update(dt, ball, allPlayers);
  if (prevState !== 'goal' && match.state === 'goal') {
    sound.playGoal();
    sound.playCrowd(2);
  }
  hud.update(match.homeScore, match.awayScore, match.matchTime);

  if (match.isOver) {
    if (gameOverScreen.classList.contains('hidden')) {
      sound.playWhistle();
      sound.playCrowd(1.2);
    }
    gameOverScreen.classList.remove('hidden');
    gameoverScore.textContent = `Skor Akhir: Tim Kamu ${match.homeScore} - ${match.awayScore} Tim Lawan`;
    if (match.homeScore > match.awayScore) {
      gameoverTitle.textContent = 'KAMU MENANG!';
    } else if (match.homeScore < match.awayScore) {
      gameoverTitle.textContent = 'KAMU KALAH';
    } else {
      gameoverTitle.textContent = 'PERTANDINGAN SERI';
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, CONFIG.FIELD_WIDTH, CONFIG.FIELD_HEIGHT);

  pitch.draw(ctx, CONFIG.FIELD_WIDTH, CONFIG.FIELD_HEIGHT);
  allPlayers.forEach(p => p.draw(ctx));
  ball.draw(ctx);
  hud.draw(ctx, CONFIG.FIELD_WIDTH);
  match.draw(ctx, CONFIG.FIELD_WIDTH, CONFIG.FIELD_HEIGHT);

  if (paused) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, CONFIG.FIELD_WIDTH, CONFIG.FIELD_HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAUSE', CONFIG.FIELD_WIDTH / 2, CONFIG.FIELD_HEIGHT / 2 - 10);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Tekan ESC untuk lanjut', CONFIG.FIELD_WIDTH / 2, CONFIG.FIELD_HEIGHT / 2 + 30);
    ctx.restore();
  }
}

function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  playerSwitchLoop: {
    if (!paused) {
      update(Math.min(dt, 0.1));
    }
  }
  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
