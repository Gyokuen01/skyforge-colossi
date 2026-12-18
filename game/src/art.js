// SKYFORGE COLOSSI — seeded procedural SVG art. Every card, legend and
// Colossus gets unique layered art from its id; no external images.
import { FACTION_BY_ID } from './cards.js';
import { makeRng } from './engine.js';

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const GLYPH_PATHS = {
  flame: 'M50 8 C62 30 78 40 78 62 A28 28 0 1 1 22 62 C22 44 38 34 50 8 Z',
  snow: 'M50 6 L58 34 L86 20 L64 44 L92 50 L64 56 L86 80 L58 66 L50 94 L42 66 L14 80 L36 56 L8 50 L36 44 L14 20 L42 34 Z',
  bolt: 'M56 4 L22 56 L44 56 L36 96 L80 40 L56 40 Z',
  leaf: 'M84 14 C40 16 18 40 16 86 C62 84 84 58 84 14 Z M24 78 C38 56 56 38 76 24',
  eye: 'M6 50 C26 22 74 22 94 50 C74 78 26 78 6 50 Z',
  wave: 'M4 38 C20 22 34 54 50 38 C66 22 80 54 96 38 L96 62 C80 78 66 46 50 62 C34 78 20 46 4 62 Z',
  skull: 'M50 8 A34 30 0 1 1 50 68 L50 88 L38 88 L38 72 L62 72 L62 88 L50 88',
  coin: 'M50 8 A42 42 0 1 1 49 8 Z M50 26 A24 24 0 1 1 49 26 Z',
};

export function cardArt(card, opts = {}) {
  const faction = FACTION_BY_ID[card.faction] || { hue: 260, glyph: 'eye' };
  const rng = makeRng(hash(card.id || card.name));
  const hue = faction.hue;
  const legend = card.rarity === 'legend' || card.colossus;
  const uid = `g${hash(card.id || card.name) % 100000}`;
  const islands = [];
  for (let i = 0; i < 5; i++) {
    const x = 6 + rng() * 88, y = 58 + rng() * 34, w = 14 + rng() * 30;
    islands.push(`<path d="M${x - w / 2} ${y} L${x + w / 2} ${y} L${x} ${y + 9 + rng() * 10} Z" fill="hsl(${hue} 45% ${16 + rng() * 12}%)" opacity="0.85"/>`);
  }
  const stars = [];
  for (let i = 0; i < (legend ? 26 : 12); i++) {
    stars.push(`<circle cx="${(rng() * 100).toFixed(1)}" cy="${(rng() * 55).toFixed(1)}" r="${(0.6 + rng() * 1.3).toFixed(1)}" fill="hsl(${hue + 40} 90% 85%)" opacity="${(0.35 + rng() * 0.6).toFixed(2)}"/>`);
  }
  const horns = legend
    ? `<path d="M28 34 C14 22 12 8 20 2 C26 14 34 20 42 24 Z" fill="hsl(${hue} 70% 62%)"/>
       <path d="M72 34 C86 22 88 8 80 2 C74 14 66 20 58 24 Z" fill="hsl(${hue} 70% 62%)"/>
       <circle cx="50" cy="46" r="34" fill="none" stroke="hsl(${hue + 45} 95% 72%)" stroke-width="1.6" stroke-dasharray="4 5" opacity="0.9"/>`
    : '';
  const wings = card.keywords?.includes('flying') || legend
    ? `<path d="M38 52 C18 40 6 44 2 30 C16 28 30 34 40 44 Z" fill="hsl(${hue} 65% 48%)" opacity="0.9"/>
       <path d="M62 52 C82 40 94 44 98 30 C84 28 70 34 60 44 Z" fill="hsl(${hue} 65% 48%)" opacity="0.9"/>`
    : '';
  const glyphScale = legend ? 0.62 : 0.5;
  const glyph = `<g transform="translate(${50 - 50 * glyphScale} ${44 - 50 * glyphScale}) scale(${glyphScale})">
      <path d="${GLYPH_PATHS[faction.glyph]}" fill="hsl(${hue} 88% ${legend ? 66 : 58}%)"
        stroke="hsl(${hue + 30} 95% 82%)" stroke-width="2.4" stroke-linejoin="round"/>
    </g>`;
  const eyes = card.type === 'creature' || card.colossus
    ? `<circle cx="42" cy="46" r="2.6" fill="#fff7d6"/><circle cx="58" cy="46" r="2.6" fill="#fff7d6"/>
       <circle cx="42" cy="46" r="1.2" fill="#1a1026"/><circle cx="58" cy="46" r="1.2" fill="#1a1026"/>`
    : '';
  const body = card.type === 'creature' || card.colossus
    ? `<ellipse cx="50" cy="72" rx="${legend ? 26 : 19}" ry="${legend ? 17 : 13}" fill="hsl(${hue} 55% 30%)"/>
       <path d="M${legend ? 24 : 31} 78 L14 92 L30 90 Z M${legend ? 76 : 69} 78 L86 92 L70 90 Z" fill="hsl(${hue} 55% 24%)"/>`
    : `<circle cx="50" cy="50" r="30" fill="none" stroke="hsl(${hue + 40} 90% 70%)" stroke-width="2" opacity="0.8"/>
       <circle cx="50" cy="50" r="22" fill="none" stroke="hsl(${hue} 90% 64%)" stroke-width="1.4" stroke-dasharray="3 4"/>`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 72% ${legend ? 30 : 24}%)"/>
      <stop offset="0.62" stop-color="hsl(${(hue + 40) % 360} 68% 16%)"/>
      <stop offset="1" stop-color="hsl(${(hue + 80) % 360} 60% 9%)"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#${uid})"/>
    ${stars.join('')}
    <circle cx="${18 + rng() * 64}" cy="${14 + rng() * 16}" r="${legend ? 13 : 9}"
      fill="hsl(${hue + 45} 95% 76%)" opacity="0.85"/>
    ${islands.join('')}
    ${wings}${body}${horns}${glyph}${eyes}
  </svg>`;
}

export function colossusArt(creature) {
  return cardArt({ ...creature, id: creature.cardId + '-colossus', rarity: 'legend',
    type: 'creature', colossus: true });
}

export function terrainArt(terrain) {
  const rng = makeRng(hash(terrain.id));
  const peaks = [];
  for (let i = 0; i < 4; i++) {
    const x = i * 28 + rng() * 8;
    peaks.push(`<path d="M${x} 100 L${x + 16} ${34 + rng() * 26} L${x + 34} 100 Z" fill="hsl(${terrain.hue} 50% ${14 + i * 4}%)" opacity="0.8"/>`);
  }
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="100" height="100" fill="hsl(${terrain.hue} 55% 12%)"/>${peaks.join('')}</svg>`;
}
