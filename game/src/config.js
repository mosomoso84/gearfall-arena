// All tunables in one place: arena bounds, round rules, and every fighter's moves.
// Frames count physics ticks (60 per second).
const ARENA = {
  width: 1280,
  height: 720,
  floorY: 600,          // y of the standing line
  wallPad: 60,          // fighters cannot leave this margin
  roundTime: 60,        // seconds; time-up goes to the higher life
  roundsToWin: 2,       // first to two round wins takes the match
};

// Each move is defined by its startup / active / recovery frames and its reach.
// Light beats slow reactions, heavy trades speed for damage and range,
// the projectile controls space from far away.
const MOVES = {
  light:   { startup: 5,  active: 4, recovery: 9,  reach: 95,  damage: 6,  knockback: 3,  hitstop: 5,  label: 'Jab' },
  heavy:   { startup: 14, active: 6, recovery: 24, reach: 150, damage: 15, knockback: 14, hitstop: 10, label: 'Smash' },
  shoot:   { startup: 12, active: 0, recovery: 20, reach: 0,   damage: 9,  knockback: 6,  hitstop: 6,  label: 'Projectile', projectileSpeed: 11 },
};

// Fighters are original characters: distinct silhouette and colour on purpose.
const FIGHTERS = [
  {
    id: 'emberclaw',
    name: 'EMBERCLAW',
    colorBody: '#c93a2b',
    colorTrim: '#ff9d3c',
    sparkColor: '#ffd24a',
    projectileColor: '#ff7a1a',
    width: 70,
    height: 150,
    speed: 4.2,
    build: 'slim',   // fox-masked brawler
  },
  {
    id: 'glacius',
    name: 'GLACIUS',
    colorBody: '#2e5f9e',
    colorTrim: '#9fd8ff',
    sparkColor: '#bff2ff',
    projectileColor: '#7fd6ff',
    width: 92,
    height: 162,
    speed: 3.4,
    build: 'bulky',  // armoured warden
  },
];
