// Gobble Escape — the world: the turkey's run, the farmer's chase, obstacles,
// corn and the stages from the farmyard to the kitchen yard. Everything here
// is deterministic: one seeded generator drives every spawn and particle.

import { FARMER, GOAL_DISTANCE, GROUND_Y, SCORE, STAGES, STEP, TURKEY, VIEW } from './config.js';
import { makeRandom } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_CORN = 1;
export const EVENT_GOLDEN = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_SPOTTED = 16;
export const EVENT_STAGE = 32;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE_LOW = 'knifeLow';
export const KIND_KNIFE_FALL = 'knifeFall';

const OBSTACLE_SIZE = {
  fence: { width: 46, height: 56 },
  hay: { width: 62, height: 48 },
  pumpkin: { width: 54, height: 42 },
  oven: { width: 92, height: 96 },
  knifeLow: { width: 78, height: 26 },
  knifeFall: { width: 30, height: 84 },
};

function freshState(seed) {
  return {
    seed,
    time: 0,
    distance: 0,
    score: 0,
    scoreFloat: 0,
    corn: 0,
    lives: 3,
    stage: 0,
    speed: 300,
    turkey: {
      x: TURKEY.x,
      y: GROUND_Y,
      vy: 0,
      grounded: true,
      sliding: false,
      slideTimer: 0,
      invulnerable: 0,
      runPhase: 0,
    },
    farmerGap: FARMER.startGap,
    farmerPhase: 0,
    spotted: false,
    obstacles: [],
    corns: [],
    particles: [],
    leaves: [],
    spawnAt: 40,
    over: null,
    overReason: '',
    bestCombo: 0,
    combo: 0,
  };
}

export class GobbleWorld {
  constructor(seed = 1) {
    this.rng = makeRandom(seed);
    this.state = freshState(seed);
    this.seedLeaves();
  }

  seedLeaves() {
    const state = this.state;
    state.leaves = [];
    for (let index = 0; index < 26; index += 1) {
      state.leaves.push({
        x: this.rng.range(0, VIEW.width),
        y: this.rng.range(-20, VIEW.height),
        size: this.rng.range(5, 11),
        drift: this.rng.range(12, 34),
        sway: this.rng.range(0.6, 1.6),
        phase: this.rng.range(0, Math.PI * 2),
        hue: this.rng.pick(['#e07b2e', '#c94f2e', '#e8b93c']),
      });
    }
  }

  reset(seed = this.state.seed) {
    this.rng = makeRandom(seed);
    this.state = freshState(seed);
    this.seedLeaves();
  }

  stageFor(distance) {
    let stage = 0;
    for (let index = 0; index < STAGES.length; index += 1) {
      if (distance >= STAGES[index].from) stage = index;
    }
    return stage;
  }

  spawnPattern() {
    const state = this.state;
    const stage = state.stage;
    const roll = this.rng.next();
    const x = VIEW.width + 60;
    if (roll < 0.34) {
      this.spawnCornRow(x, stage);
      return;
    }
    const kinds = [KIND_FENCE, KIND_HAY, KIND_PUMPKIN];
    if (stage >= 1) kinds.push(KIND_KNIFE_LOW, KIND_FENCE);
    if (stage >= 2) kinds.push(KIND_OVEN, KIND_KNIFE_FALL, KIND_KNIFE_LOW);
    const kind = this.rng.pick(kinds);
    this.spawnObstacle(kind, x);
    // Later stages sometimes pair a low knife with a jumpable obstacle.
    if (stage >= 1 && this.rng.next() < 0.3) {
      this.spawnObstacle(KIND_KNIFE_LOW, x + 190);
    }
    if (stage >= 2 && this.rng.next() < 0.22) {
      this.spawnObstacle(KIND_FENCE, x + 210);
    }
    // A small corn trail rewards clearing the obstacle: low enough to grab
    // with a jump, high enough that standing still misses it.
    if (this.rng.next() < 0.55) {
      const baseY = GROUND_Y - 72;
      for (let index = 0; index < 3; index += 1) {
        state.corns.push({ x: x + 40 + index * 34, y: baseY, golden: false, taken: false, bob: this.rng.range(0, Math.PI * 2) });
      }
    }
  }

  spawnObstacle(kind, x) {
    const size = OBSTACLE_SIZE[kind];
    const obstacle = {
      kind,
      x,
      width: size.width,
      height: size.height,
      hit: false,
      fallSpeed: 0,
    };
    if (kind === KIND_KNIFE_LOW) {
      // Flies at head height: only a slide gets under it.
      obstacle.y = GROUND_Y - 64;
    } else if (kind === KIND_KNIFE_FALL) {
      obstacle.y = -90;
      obstacle.fallSpeed = 620;
    } else {
      obstacle.y = GROUND_Y - size.height;
    }
    this.state.obstacles.push(obstacle);
  }

  spawnCornRow(x, stage) {
    const state = this.state;
    const arc = this.rng.next() < 0.5;
    const count = 4 + Math.floor(this.rng.next() * 3);
    for (let index = 0; index < count; index += 1) {
      const golden = stage >= 1 && index === 2 && this.rng.next() < 0.3;
      // The flat row sits at a height the running turkey can reach; the arc
      // rises to jump height so the middle cobs reward a jump.
      const y = arc
        ? GROUND_Y - 62 - Math.sin((index / (count - 1)) * Math.PI) * 58
        : GROUND_Y - 58;
      state.corns.push({ x: x + index * 36, y, golden, taken: false, bob: this.rng.range(0, Math.PI * 2) });
    }
  }

  burst(x, y, color, count, speed) {
    const state = this.state;
    for (let index = 0; index < count; index += 1) {
      state.particles.push({
        x,
        y,
        vx: this.rng.range(-speed, speed),
        vy: this.rng.range(-speed, 20),
        life: this.rng.range(0.35, 0.8),
        maxLife: 0.8,
        size: this.rng.range(3, 7),
        color,
      });
    }
  }

  turkeyBox() {
    const turkey = this.state.turkey;
    const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
    return { x: turkey.x - 8, y: turkey.y - height, width: TURKEY.width - 6, height };
  }

  hitObstacle(obstacle) {
    const state = this.state;
    const turkey = state.turkey;
    if (turkey.invulnerable > 0 || obstacle.hit) return EVENT_NONE;
    const box = this.turkeyBox();
    const overlaps =
      obstacle.x < box.x + box.width &&
      obstacle.x + obstacle.width > box.x &&
      obstacle.y < box.y + box.height &&
      obstacle.y + obstacle.height > box.y;
    if (!overlaps) return EVENT_NONE;
    obstacle.hit = true;
    state.lives -= 1;
    state.scoreFloat = Math.max(0, state.scoreFloat - SCORE.hitPenalty);
    state.score = Math.floor(state.scoreFloat);
    state.combo = 0;
    state.farmerGap = Math.max(FARMER.catchGap - 40, state.farmerGap - FARMER.closeOnHit);
    turkey.invulnerable = 1.4;
    this.burst(box.x + box.width / 2, box.y + 10, '#ffffff', 14, 260);
    this.burst(box.x + box.width / 2, box.y + 20, '#8a5a2b', 10, 200);
    if (state.lives <= 0) {
      state.over = 'caught';
      state.overReason = 'The farmer caught up with the turkey!';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  step(dt, command) {
    const state = this.state;
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    const turkey = state.turkey;

    // Speed and stage grow with distance: the kitchen yard is the fastest.
    state.speed = 300 + Math.min(190, state.distance * 0.22);
    const stage = this.stageFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      events |= EVENT_STAGE;
    }

    // Horizontal drift: the turkey can shuffle a little to line up a jump.
    if (command.left) turkey.x = Math.max(TURKEY.minX, turkey.x - TURKEY.runSpeed * dt);
    if (command.right) turkey.x = Math.min(TURKEY.maxX, turkey.x + TURKEY.runSpeed * dt);

    // A jump cancels a slide: the turkey can leap out of a slide to clear
    // an obstacle that follows a low knife too closely.
    if (command.jump && turkey.grounded) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.grounded = false;
      turkey.sliding = false;
    }
    if (command.slide && turkey.grounded) {
      turkey.sliding = true;
      turkey.slideTimer = 0.8;
    }
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0 || !turkey.grounded) turkey.sliding = false;
    }

    if (!turkey.grounded) {
      turkey.vy += TURKEY.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y) {
        turkey.y = GROUND_Y;
        turkey.vy = 0;
        turkey.grounded = true;
      }
    }
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
    turkey.runPhase += dt * (state.speed / 28);
    state.farmerPhase += dt * (state.speed / 26);

    // The world scrolls; distance is the run's progress toward the forest.
    // Score grows a little every metre, kept as a float so short steps add up.
    const scroll = state.speed * dt;
    state.distance += (scroll / 60) * 1.3;
    state.scoreFloat += (scroll / 60) * 1.3 * SCORE.perMetre;
    state.score = Math.floor(state.scoreFloat);

    // The farmer drifts back while the turkey runs clean, and closes in fast
    // after a stumble. Close enough and he grabs the turkey.
    state.farmerGap = Math.min(FARMER.startGap + 30, state.farmerGap + FARMER.driftBack * dt);
    const wasSpotted = state.spotted;
    state.spotted = state.farmerGap < 110;
    if (state.spotted && !wasSpotted) events |= EVENT_SPOTTED;
    if (state.farmerGap <= FARMER.catchGap) {
      state.over = 'caught';
      state.overReason = 'The farmer caught up with the turkey!';
      return events | EVENT_OVER;
    }

    if (state.distance >= GOAL_DISTANCE) {
      state.over = 'escaped';
      state.overReason = 'The turkey reached the forest and is free!';
      return events | EVENT_OVER;
    }

    // Spawning is spaced by distance so faster runs stay fair.
    if (state.distance >= state.spawnAt) {
      this.spawnPattern();
      const gap = 36 + this.rng.range(0, 28) - Math.min(16, state.stage * 6);
      state.spawnAt = state.distance + Math.max(30, gap);
    }

    // Move obstacles, corn and particles with the world.
    for (const obstacle of state.obstacles) {
      obstacle.x -= scroll;
      if (obstacle.kind === KIND_KNIFE_FALL && obstacle.y < GROUND_Y - obstacle.height) {
        obstacle.y += obstacle.fallSpeed * dt;
        if (obstacle.y > GROUND_Y - obstacle.height) obstacle.y = GROUND_Y - obstacle.height;
      }
    }
    for (const corn of state.corns) corn.x -= scroll;
    for (const particle of state.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 500 * dt;
      particle.life -= dt;
    }
    state.particles = state.particles.filter((particle) => particle.life > 0);
    state.obstacles = state.obstacles.filter((obstacle) => obstacle.x + obstacle.width > -80);
    state.corns = state.corns.filter((corn) => corn.x > -40);

    // Falling leaves drift across the whole scene.
    for (const leaf of state.leaves) {
      leaf.x -= (state.speed * 0.25 + leaf.drift) * dt;
      leaf.y += 26 * dt;
      leaf.phase += leaf.sway * dt;
      if (leaf.x < -16) {
        leaf.x = VIEW.width + 12;
        leaf.y = this.rng.range(-20, 260);
      }
      if (leaf.y > VIEW.height + 16) leaf.y = -12;
    }

    // Collisions: obstacles first, then corn.
    for (const obstacle of state.obstacles) {
      events |= this.hitObstacle(obstacle);
      if (state.over) return events;
    }
    const box = this.turkeyBox();
    for (const corn of state.corns) {
      if (corn.taken) continue;
      const cx = corn.x;
      const cy = corn.y + Math.sin(state.time * 3 + corn.bob) * 4;
      if (cx > box.x - 14 && cx < box.x + box.width + 14 && cy > box.y - 14 && cy < box.y + box.height + 14) {
        corn.taken = true;
        state.corn += 1;
        state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        state.farmerGap = Math.min(FARMER.startGap + 30, state.farmerGap + 3);
        if (corn.golden) {
          state.scoreFloat += SCORE.goldenCorn;
          state.score = Math.floor(state.scoreFloat);
          events |= EVENT_GOLDEN;
          this.burst(cx, cy, '#ffd94d', 12, 200);
        } else {
          state.scoreFloat += SCORE.corn;
          state.score = Math.floor(state.scoreFloat);
          events |= EVENT_CORN;
          this.burst(cx, cy, '#ffe98a', 6, 140);
        }
      }
    }
    state.corns = state.corns.filter((corn) => !corn.taken);
    return events;
  }
}

export { STEP };
