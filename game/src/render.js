// Gobble Escape — every picture is drawn with canvas paths: the turkey, the
// farmer, the barn, the oven, the knives and the corn. No image files.

import { FARMER, GOAL_DISTANCE, GROUND_Y, PALETTE, STAGES, TURKEY, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = PALETTE.cloud;
  ellipse(ctx, x, y, 34 * scale, 18 * scale);
  ellipse(ctx, x + 26 * scale, y + 4 * scale, 26 * scale, 14 * scale);
  ellipse(ctx, x - 28 * scale, y + 5 * scale, 24 * scale, 13 * scale);
}

function drawBarn(ctx, x, groundY) {
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(x, groundY - 150, 150, 150);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 12, groundY - 148);
  ctx.lineTo(x + 75, groundY - 208);
  ctx.lineTo(x + 162, groundY - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(x + 55, groundY - 96, 40, 96);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 55, groundY - 96);
  ctx.lineTo(x + 95, groundY);
  ctx.moveTo(x + 95, groundY - 96);
  ctx.lineTo(x + 55, groundY);
  ctx.stroke();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(x + 18, groundY - 128, 26, 26);
  ctx.fillRect(x + 106, groundY - 128, 26, 26);
}

function drawFence(ctx, x, groundY) {
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, groundY - 34);
  ctx.lineTo(x + 120, groundY - 34);
  ctx.moveTo(x, groundY - 16);
  ctx.lineTo(x + 120, groundY - 16);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (const post of [0, 40, 80, 120]) {
    ctx.beginPath();
    ctx.moveTo(x + post, groundY - 44);
    ctx.lineTo(x + post, groundY);
    ctx.stroke();
  }
}

function drawCornStalk(ctx, x, groundY, height, lean) {
  ctx.strokeStyle = '#5da24a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + lean, groundY - height / 2, x + lean * 2, groundY - height);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cornYellow;
  ellipse(ctx, x + lean * 2 + 8, groundY - height + 18, 9, 18);
  ctx.fillStyle = '#7cc46a';
  ctx.beginPath();
  ctx.moveTo(x + lean, groundY - height + 26);
  ctx.lineTo(x + lean - 22, groundY - height + 8);
  ctx.lineTo(x + lean + 2, groundY - height + 44);
  ctx.closePath();
  ctx.fill();
}

function drawTurkey(ctx, x, feetY, phase, sliding, invulnerable, facingRight = true) {
  ctx.save();
  ctx.translate(x, feetY);
  if (!facingRight) ctx.scale(-1, 1);
  if (invulnerable > 0 && Math.floor(invulnerable * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = sliding ? 0 : Math.abs(Math.sin(phase)) * 4;
  const legSwing = Math.sin(phase) * 10;
  const wingFlap = sliding ? 0.2 : Math.sin(phase * 1.4) * 0.35;

  // Legs
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -18 + bob * 0.2);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -18 + bob * 0.2);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Tail feathers, fanned
  ctx.fillStyle = '#6b4423';
  for (let index = -2; index <= 2; index += 1) {
    ctx.save();
    ctx.translate(-26, -34 + bob);
    ctx.rotate(index * 0.32 - 0.5);
    ellipse(ctx, 0, -16, 7, 18);
    ctx.restore();
  }
  ctx.fillStyle = '#c9a13b';
  for (let index = -2; index <= 2; index += 1) {
    ctx.save();
    ctx.translate(-26, -34 + bob);
    ctx.rotate(index * 0.32 - 0.5);
    ellipse(ctx, 0, -26, 3, 7);
    ctx.restore();
  }

  // Body
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -30 + bob, 30, 24);
  ctx.fillStyle = PALETTE.turkeyBelly;
  ellipse(ctx, 8, -26 + bob, 18, 15);

  // Wing, flapping as it runs
  ctx.save();
  ctx.translate(-4, -32 + bob);
  ctx.rotate(wingFlap);
  ctx.fillStyle = PALETTE.turkeyWing;
  ellipse(ctx, -6, 0, 16, 10);
  ctx.restore();

  if (!sliding) {
    // Head and neck
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.moveTo(18, -48 + bob);
    ctx.quadraticCurveTo(30, -66 + bob, 34, -58 + bob);
    ctx.quadraticCurveTo(36, -46 + bob, 24, -42 + bob);
    ctx.closePath();
    ctx.fill();
    // Beak
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(32, -58 + bob);
    ctx.lineTo(44, -54 + bob);
    ctx.lineTo(32, -50 + bob);
    ctx.closePath();
    ctx.fill();
    // Wattle
    ctx.fillStyle = PALETTE.wattle;
    ellipse(ctx, 30, -46 + bob, 4, 7);
    // Eye
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 28, -58 + bob, 4, 4);
    ctx.fillStyle = '#222222';
    ellipse(ctx, 29, -58 + bob, 2, 2);
  } else {
    // Sliding: head low, beak forward
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(ctx, 26, -16, 10, 8);
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(34, -18);
    ctx.lineTo(46, -14);
    ctx.lineTo(34, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 26, -18, 3.5, 3.5);
    ctx.fillStyle = '#222222';
    ellipse(ctx, 27, -18, 1.8, 1.8);
  }
  ctx.restore();
}

function drawFarmer(ctx, x, feetY, phase, spotted) {
  ctx.save();
  ctx.translate(x, feetY);
  const bob = Math.abs(Math.sin(phase)) * 5;
  const legSwing = Math.sin(phase) * 12;
  // Legs and boots
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -44 + bob * 0.3);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -44 + bob * 0.3);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ellipse(ctx, -8 + legSwing, -2, 10, 5);
  ellipse(ctx, 8 - legSwing, -2, 10, 5);
  // Body: shirt and overalls
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -22, -84 + bob, 44, 44, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-20, -58 + bob, 40, 18);
  // Arms pumping
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-18, -76 + bob);
  ctx.lineTo(-30, -58 + bob - legSwing * 0.5);
  ctx.moveTo(18, -76 + bob);
  ctx.lineTo(30, -58 + bob + legSwing * 0.5);
  ctx.stroke();
  // Head, beard and straw hat
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -96 + bob, 15, 15);
  ctx.fillStyle = '#e8e0c8';
  ellipse(ctx, 0, -86 + bob, 12, 7);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -106 + bob, 22, 6);
  ctx.fillRect(-13, -122 + bob, 26, 18);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-13, -108 + bob, 26, 4);
  // Angry eyes
  ctx.fillStyle = '#222222';
  ellipse(ctx, -6, -98 + bob, 2, 2.5);
  ellipse(ctx, 6, -98 + bob, 2, 2.5);
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -103 + bob);
  ctx.lineTo(-3, -101 + bob);
  ctx.moveTo(9, -103 + bob);
  ctx.lineTo(3, -101 + bob);
  ctx.stroke();
  if (spotted) {
    ctx.fillStyle = '#d43d2a';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -138 + bob);
  }
  ctx.restore();
}

function drawOven(ctx, x, y, width, height) {
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, x, y, width, height, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenDoor;
  roundRect(ctx, x + 10, y + 34, width - 20, height - 46, 6);
  ctx.fill();
  ctx.fillStyle = '#ff9a3d';
  ctx.fillRect(x + 16, y + 42, width - 32, 8);
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(x + 12, y + 10, width - 24, 8);
  ctx.fillStyle = '#d43d2a';
  ellipse(ctx, x + width / 2, y + 24, 4, 4);
  // Smoke curling from the chimney
  ctx.fillStyle = 'rgba(220, 220, 220, 0.75)';
  ellipse(ctx, x + width - 14, y - 14, 9, 7);
  ellipse(ctx, x + width - 20, y - 30, 12, 9);
  ellipse(ctx, x + width - 10, y - 46, 14, 10);
  // A "DINNER" sign on the oven door
  ctx.fillStyle = '#f3e2c7';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DINNER', x + width / 2, y + height - 16);
}

function drawKnife(ctx, x, y, width, height, angle) {
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-width / 2, -height / 2 + 4);
  ctx.lineTo(width / 2 - 14, -height / 2 + 4);
  ctx.lineTo(width / 2, 0);
  ctx.lineTo(width / 2 - 14, height / 2 - 4);
  ctx.lineTo(-width / 2, height / 2 - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -width / 2 - 16, -height / 2, 20, height, 4);
  ctx.fill();
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(width / 2 - 22, -height / 2 + 4, 4, height - 8);
  ctx.restore();
}

function drawCorn(ctx, x, y, golden, time, bob) {
  const sway = Math.sin(time * 3 + bob) * 4;
  ctx.save();
  ctx.translate(x, y + sway);
  ctx.fillStyle = golden ? '#ffb52e' : PALETTE.cornYellow;
  ellipse(ctx, 0, 0, 8, 14);
  ctx.strokeStyle = '#d9a41f';
  ctx.lineWidth = 1.5;
  for (let row = -8; row <= 8; row += 5) {
    ctx.beginPath();
    ctx.moveTo(-6, row);
    ctx.lineTo(6, row);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cornGreen;
  ctx.beginPath();
  ctx.moveTo(-7, 8);
  ctx.lineTo(-14, 20);
  ctx.lineTo(-2, 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(7, 8);
  ctx.lineTo(14, 20);
  ctx.lineTo(2, 14);
  ctx.closePath();
  ctx.fill();
  if (golden) {
    ctx.strokeStyle = 'rgba(255, 213, 74, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 20 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHearts(ctx, x, y, lives) {
  for (let index = 0; index < 3; index += 1) {
    const cx = x + index * 30;
    ctx.fillStyle = index < lives ? '#e0483e' : 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(cx, y + 8);
    ctx.bezierCurveTo(cx - 12, y - 4, cx - 4, y - 12, cx, y - 4);
    ctx.bezierCurveTo(cx + 4, y - 12, cx + 12, y - 4, cx, y + 8);
    ctx.fill();
  }
}

function drawProgressBar(ctx, x, y, width, fraction, label) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  roundRect(ctx, x, y, width, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7cc46a';
  const filled = Math.max(0, Math.min(1, fraction));
  if (filled > 0) {
    roundRect(ctx, x + 2, y + 2, Math.max(12, (width - 4) * filled), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  // Forest marker at the end of the bar
  ctx.fillStyle = '#2f6b2f';
  ctx.beginPath();
  ctx.moveTo(x + width - 2, y - 12);
  ctx.lineTo(x + width + 8, y + 2);
  ctx.lineTo(x + width - 12, y + 2);
  ctx.closePath();
  ctx.fill();
}

function drawWorld(ctx, state) {
  const stage = STAGES[state.stage];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(0.62, PALETTE.skyTop);
  sky.addColorStop(1, '#f2e3b8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  drawCloud(ctx, 150 - (state.distance * 8 % 1100), 70, 1);
  drawCloud(ctx, 620 - (state.distance * 5 % 1100), 120, 0.8);
  drawCloud(ctx, 900 - (state.distance * 11 % 1100), 50, 1.2);

  // Distant hills and the barn: background layers scroll slower than the
  // ground (parallax), so the barn stays in view instead of rushing past.
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 40);
  ctx.quadraticCurveTo(240, GROUND_Y - 110, 480, GROUND_Y - 40);
  ctx.quadraticCurveTo(720, GROUND_Y - 100, VIEW.width, GROUND_Y - 40);
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  const barnX = 60 - ((state.distance * 26) % 1400);
  if (barnX > -200) drawBarn(ctx, barnX, GROUND_Y);
  const fenceX = 420 - ((state.distance * 34) % 900);
  if (fenceX > -160) drawFence(ctx, fenceX, GROUND_Y);

  // Corn stalks in the cornfield stage
  if (state.stage >= 1) {
    for (let index = 0; index < 7; index += 1) {
      const x = index * 150 - ((state.distance * 40) % 150);
      drawCornStalk(ctx, x, GROUND_Y, 120 + (index % 3) * 22, (index % 2 === 0 ? 8 : -8));
    }
  }

  // Ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 12);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let index = 0; index < 12; index += 1) {
    const x = index * 86 - ((state.distance * 60) % 86);
    ctx.fillRect(x, GROUND_Y + 22, 44, 5);
  }

  // Falling autumn leaves
  for (const leaf of state.leaves) {
    ctx.save();
    ctx.translate(leaf.x + Math.sin(leaf.phase) * 10, leaf.y);
    ctx.rotate(Math.sin(leaf.phase) * 0.6);
    ctx.fillStyle = leaf.hue;
    ellipse(ctx, 0, 0, leaf.size, leaf.size * 0.55);
    ctx.restore();
  }

  // Corn pickups
  for (const corn of state.corns) {
    if (!corn.taken) drawCorn(ctx, corn.x, corn.y, corn.golden, state.time, corn.bob);
  }

  // Obstacles
  for (const obstacle of state.obstacles) {
    if (obstacle.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(obstacle.x - 4, obstacle.y - 6, obstacle.width + 8, 8);
      ctx.fillRect(obstacle.x + 4, obstacle.y + 12, 6, obstacle.height - 12);
      ctx.fillRect(obstacle.x + obstacle.width - 10, obstacle.y + 12, 6, obstacle.height - 12);
    } else if (obstacle.kind === 'hay') {
      ctx.fillStyle = '#d9b45b';
      ellipse(ctx, obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2, obstacle.height / 2);
      ctx.strokeStyle = '#a8873a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2 - 8, obstacle.height / 2 - 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (obstacle.kind === 'pumpkin') {
      ctx.fillStyle = '#e07b2e';
      ellipse(ctx, obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2, obstacle.height / 2);
      ctx.fillStyle = '#c96a1e';
      ellipse(ctx, obstacle.x + obstacle.width / 2 - 12, obstacle.y + obstacle.height / 2, 8, obstacle.height / 2 - 4);
      ellipse(ctx, obstacle.x + obstacle.width / 2 + 12, obstacle.y + obstacle.height / 2, 8, obstacle.height / 2 - 4);
      ctx.fillStyle = '#5da24a';
      ctx.fillRect(obstacle.x + obstacle.width / 2 - 3, obstacle.y - 6, 6, 10);
    } else if (obstacle.kind === 'oven') {
      drawOven(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    } else if (obstacle.kind === 'knifeLow') {
      drawKnife(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, 0);
    } else if (obstacle.kind === 'knifeFall') {
      drawKnife(ctx, obstacle.x, obstacle.y, obstacle.width, obstacle.height, obstacle.y < GROUND_Y - obstacle.height - 4 ? Math.PI / 2 : 0);
    }
  }

  // Particles (feathers, sparks)
  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ellipse(ctx, particle.x, particle.y, particle.size, particle.size * 0.7);
  }
  ctx.globalAlpha = 1;

  // The farmer, chasing from the left
  const farmerX = state.turkey.x - state.farmerGap;
  drawFarmer(ctx, farmerX, GROUND_Y, state.farmerPhase, state.spotted);

  // The turkey
  const turkey = state.turkey;
  drawTurkey(ctx, turkey.x, turkey.y, turkey.runPhase, turkey.sliding, turkey.invulnerable);

  // Spotted warning
  if (state.spotted && !state.over) {
    ctx.fillStyle = 'rgba(212, 61, 42, 0.9)';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HE IS CLOSE! RUN!', VIEW.width / 2, 108);
  }
}

function drawHud(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  roundRect(ctx, 12, 10, 330, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 26, 36);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffe98a';
  ctx.fillText(`🌽 ${state.corn}  •  ${Math.floor(state.distance)} m / ${GOAL_DISTANCE} m`, 26, 60);
  drawHearts(ctx, 250, 18, state.lives);

  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  roundRect(ctx, VIEW.width - 252, 10, 240, 64, 10);
  ctx.fill();
  drawProgressBar(ctx, VIEW.width - 238, 34, 212, state.distance / GOAL_DISTANCE, `${STAGES[state.stage].name} — to the forest`);
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BEST ${Math.max(best, state.score)}`, VIEW.width - 238, 66);
}

function button(ctx, x, y, width, height, label, accent) {
  ctx.fillStyle = accent ? '#d43d2a' : 'rgba(20, 14, 8, 0.7)';
  roundRect(ctx, x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + width / 2, y + height / 2 + 7);
  return { x, y, width, height };
}

function drawTitle(ctx, state, best) {
  drawWorld(ctx, state);
  ctx.fillStyle = 'rgba(30, 16, 6, 0.32)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE ESCAPE', VIEW.width / 2, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('A turkey\'s great Thanksgiving getaway', VIEW.width / 2, 158);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#ffe9c9';
  ctx.fillText('The farmer wants you for dinner. Outrun him to the forest,', VIEW.width / 2, 196);
  ctx.fillText('jump the fences and ovens, slide under the carving knives,', VIEW.width / 2, 220);
  ctx.fillText('and grab every corn cob on the way!', VIEW.width / 2, 244);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SPACE / CLICK — jump      ↓ / hold CLICK — slide      ← → — shuffle', VIEW.width / 2, 292);
  ctx.fillText('P — pause      M — mute      R — restart', VIEW.width / 2, 318);
  if (best > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, VIEW.width / 2, 352);
  }
  return {
    start: button(ctx, VIEW.width / 2 - 130, 386, 260, 56, '▶  START THE RUN', true),
  };
}

function drawOver(ctx, state, best) {
  drawWorld(ctx, state);
  ctx.fillStyle = 'rgba(30, 10, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  const escaped = state.over === 'escaped';
  ctx.fillStyle = escaped ? '#7cc46a' : '#ff6b5e';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText(state.overReason, VIEW.width / 2, 168);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${state.score}   •   ${Math.floor(state.distance)} m   •   🌽 ${state.corn}`, VIEW.width / 2, 214);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#ffe9c9';
  ctx.fillText(`Best combo: ${state.bestCombo} corn in a row   •   Best score: ${Math.max(best, state.score)}`, VIEW.width / 2, 246);
  if (!escaped) {
    ctx.fillText('The farmer serves you for Thanksgiving dinner...', VIEW.width / 2, 276);
  } else {
    ctx.fillText('You made it to the forest. No dinner tonight!', VIEW.width / 2, 276);
  }
  return {
    restart: button(ctx, VIEW.width / 2 - 130, 330, 260, 56, '↻  RUN AGAIN', true),
  };
}

export function drawGame(ctx, screen, state, best) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) return drawTitle(ctx, state, best);
  if (screen === SCREEN_OVER) return drawOver(ctx, state, best);
  drawWorld(ctx, state);
  drawHud(ctx, state, best);
  return {};
}
