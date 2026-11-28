// Gobble Escape — shared constants: field, physics, stages and palette.
// The turkey runs right across the farm while the world scrolls left; the
// farmer chases from behind and closes in whenever the turkey stumbles.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 468;
export const STEP = 1 / 60;

export const TURKEY = {
  x: 170,
  width: 64,
  height: 62,
  slideHeight: 34,
  // A higher, longer jump (apex ~185 px): a tall oven needs the turkey above
  // 96 px for the whole time the oven passes underneath, which the old
  // -880 jump could not hold at full speed.
  jumpVelocity: -980,
  gravity: 2600,
  minX: 70,
  maxX: 330,
  runSpeed: 300,
};

export const FARMER = {
  width: 74,
  height: 96,
  // Close enough that the farmer is always on screen, chasing: the player
  // must see him to feel the chase, and to see him close in after a hit.
  startGap: 130,
  catchGap: 26,
  closeOnHit: 62,
  driftBack: 7,
};

export const GOAL_DISTANCE = 1200;

// Stages of the escape: the farmyard, the cornfield, then the kitchen yard
// where the oven and the carving knives wait.
export const STAGES = [
  { from: 0, name: 'Farmyard', sky: '#f7c873', ground: '#a4713b', grass: '#7fae4c' },
  { from: 400, name: 'Cornfield', sky: '#f2b95e', ground: '#96683a', grass: '#c9a13b' },
  { from: 800, name: 'Kitchen Yard', sky: '#e89a5a', ground: '#7d5a34', grass: '#8a7a3f' },
];

export const PALETTE = {
  skyTop: '#f9d98c',
  cloud: '#fff3d6',
  barnRed: '#b8452f',
  barnRoof: '#7e2f22',
  fence: '#8a5a2b',
  leafOrange: '#e07b2e',
  leafRed: '#c94f2e',
  leafYellow: '#e8b93c',
  turkeyBody: '#8a5a2b',
  turkeyBelly: '#d9a05b',
  turkeyWing: '#6b4423',
  turkeyHead: '#c96a4a',
  wattle: '#d43d2a',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3b4a6b',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9c25a',
  ovenBody: '#5b5b66',
  ovenDoor: '#2e2e36',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#3a2a1a',
  cornYellow: '#ffd94d',
  cornGreen: '#5da24a',
};

export const SCORE = {
  corn: 10,
  goldenCorn: 50,
  perMetre: 1,
  hitPenalty: 25,
};
