export const LANES = [
  { id: 'house', name: 'Residential', dark: '#126343', pale: '#d8f4b8', bright: '#86df95', key: 'A', arrow: '←', code: 'ArrowLeft' },
  { id: 'shop', name: 'Commercial', dark: '#214d98', pale: '#d0e9ff', bright: '#8abaff', key: 'S', arrow: '↓', code: 'ArrowDown' },
  { id: 'airport', name: 'Airport', dark: '#993f22', pale: '#ffdbc0', bright: '#ffb063', key: 'D', arrow: '→', code: 'ArrowRight' },
];

export const RULES = {
  lives: 3, levelSeconds: 24, baseTravel: 4.3, minTravel: 1.85, travelDecay: 0.13,
  revealAt: 0.5, minMysteryReaction: 0.95, expressWindow: 1.3, nextDelay: 0.33,
  points: { normal: 100, express: 250, fragile: 160 },
};

export const SPECIALS = {
  express: { unlock: 3, chance: 0.14, color: '#facc15', mark: '⚡' },
  fragile: { unlock: 4, chance: 0.13, color: '#5eead4', mark: '◇' },
  mystery: { unlock: 5, chance: 0.13, color: '#b77bfa', mark: '?' },
  heavy: { unlock: 6, chance: 0.13, color: '#a4b4ce', mark: 'H' },
};

export const DEFAULT_SETTINGS = { music: 0.24, effects: 0.65, muted: false, graphics: 'high', reduced: false, shake: true };
