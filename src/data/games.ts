const gamePix = { name: 'GamePix', base: 'https://www.gamepix.com/play/' };
const itch = { name: 'itch.io', base: 'https://finnvek.itch.io/' };
const noEngines = { name: 'No Engines', base: 'https://noengines.com/games/' };

export const games = [
  {
    slug: 'corners-apart',
    name: 'Corners Apart',
    platforms: [gamePix, itch, noEngines],
    description: 'Connect your pieces at the corners and race three robots to the stars.',
  },
  {
    slug: 'bubble-breakaway',
    name: 'Bubble Breakaway',
    platforms: [gamePix, itch, noEngines],
    description: 'Pop bubbles and rescue sea creatures across 100 underwater puzzles.',
  },
  {
    slug: 'gullberry-cove',
    name: 'Gullberry Cove',
    platforms: [gamePix, itch],
    description: 'Match three treasures at a time to restore an abandoned island.',
  },
];
