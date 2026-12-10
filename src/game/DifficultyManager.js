import { RULES, SPECIALS, LANES } from '../config.js';

export class DifficultyManager {
  constructor(random = Math.random) { this.random = random; }

  level(elapsed) { return 1 + Math.floor(elapsed / RULES.levelSeconds); }

  travel(level, type) {
    const normal = Math.max(RULES.minTravel, RULES.baseTravel - (level - 1) * RULES.travelDecay);
    if (type === 'heavy') return normal * 1.28;
    if (type === 'mystery') return Math.max(normal, RULES.minMysteryReaction / (1 - RULES.revealAt));
    return normal;
  }

  next(level) {
    const lane = Math.floor(this.random() * LANES.length);
    let roll = this.random();
    for (const [type, special] of Object.entries(SPECIALS)) {
      if (level < special.unlock) continue;
      if (roll < special.chance) return { lane, type };
      roll -= special.chance;
    }
    return { lane, type: 'normal' };
  }
}
