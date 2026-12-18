// SKYFORGE COLOSSI — card pool, wardens, relics, terrains, puzzles.
// 120 unique cards: 8 factions x 15 (12 creatures + 3 spells), 16 legends.
// 20 keywords, 12 wardens, 16 relics, 6 terrains, 10 puzzles. All real.

export const KEYWORDS = [
  'guard', 'swift', 'venom', 'lifesteal', 'shield', 'rage', 'thorns',
  'flying', 'pierce', 'burn', 'frost', 'surge', 'rally', 'drain',
  'shatter', 'growth', 'revive', 'titanborn', 'ward', 'echo',
];

export const KEYWORD_TEXT = {
  guard: 'Guard — enemies in this lane must strike this first',
  swift: 'Swift — strikes first and can attack the turn it is played',
  venom: 'Venom — destroys any creature it damages',
  lifesteal: 'Lifesteal — heals your hero for damage dealt',
  shield: 'Shield — negates the first damage it would take',
  rage: 'Rage — +2 Attack whenever it survives damage',
  thorns: 'Thorns — reflects 2 damage to its attacker',
  flying: 'Flying — only Flying or Guard can block it',
  pierce: 'Pierce — excess damage spills onto the enemy hero',
  burn: 'Burn — creatures it hits burn for 2 next turn',
  frost: 'Frost — creatures it hits skip their next attack',
  surge: 'Surge — gain 1 energy when played',
  rally: 'Rally — your other creatures gain +1 Attack when played',
  drain: 'Drain — enemy hero loses 2 life, you gain 2, when played',
  shatter: 'Shatter — destroys the weakest enemy creature when played',
  growth: 'Growth — +1/+1 at the start of your turn',
  revive: 'Revive — returns with 1 Health the first time it dies',
  titanborn: 'Titanborn — counts as two toward a Colossus fusion',
  ward: 'Ward — cannot be targeted or hurt by spells',
  echo: 'Echo — copies the Attack of your strongest other creature',
};

export const FACTIONS = [
  { id: 'ember', name: 'Emberforge', hue: 18, glyph: 'flame', atkBias: 1, hpBias: -1,
    pool: ['burn', 'rage', 'pierce', 'surge'],
    creatures: ['Cinder Imp', 'Ash Runner', 'Coalback Brute', 'Pyre Dancer', 'Magma Hound',
      'Furnace Knight', 'Ember Wyvern', 'Slag Golem', 'Flame Oracle', 'Volcano Herald',
      'Ignivar the First Flame', 'Solmara, Heart of the Forge'],
    spells: ['Cinderfall', 'Forgefire Blast', 'Heart of Magma'] },
  { id: 'frost', name: 'Frostveil', hue: 205, glyph: 'snow', atkBias: -1, hpBias: 2,
    pool: ['frost', 'guard', 'shield', 'growth'],
    creatures: ['Rime Sprite', 'Glacier Wolf', 'Icebound Sentry', 'Sleet Archer', 'Frozen Mammoth',
      'Veil Warden', 'Aurora Serpent', 'Permafrost Giant', 'Winter Oracle', 'Blizzard Herald',
      'Isolde of the Long Night', 'Kargath, the Moving Glacier'],
    spells: ['Rime Prison', 'Shattering Cold', 'Aurora Veil'] },
  { id: 'storm', name: 'Stormspire', hue: 262, glyph: 'bolt', atkBias: 1, hpBias: 0,
    pool: ['swift', 'flying', 'surge', 'echo'],
    creatures: ['Spark Moth', 'Gale Runner', 'Thunder Roc', 'Static Duelist', 'Cloud Serpent',
      'Spire Lancer', 'Tempest Djinn', 'Sky Leviathan', 'Storm Oracle', 'Cyclone Herald',
      'Vexalia, Voice of Thunder', 'Ondruun, the Endless Gale'],
    spells: ['Chain Lightning', 'Skyfall Strike', 'Eye of the Storm'] },
  { id: 'verdant', name: 'Verdant Court', hue: 130, glyph: 'leaf', atkBias: 0, hpBias: 2,
    pool: ['growth', 'rally', 'lifesteal', 'revive'],
    creatures: ['Thorn Sprite', 'Mossback Elk', 'Briar Guard', 'Bloom Archer', 'Ancient Treant',
      'Court Dryad', 'Thornwyrm', 'Elderwood Titan', 'Verdant Oracle', 'Spring Herald',
      'Sylvaris, Mother of Thorns', 'Old Rootfather'],
    spells: ['Wild Growth', 'Thorn Nova', 'Blessing of Spring'] },
  { id: 'void', name: 'Voidbloom', hue: 292, glyph: 'eye', atkBias: 1, hpBias: -1,
    pool: ['drain', 'venom', 'ward', 'echo'],
    creatures: ['Gloom Mite', 'Void Stalker', 'Umbral Acolyte', 'Nightbloom Assassin', 'Hollow Revenant',
      'Eclipse Cultist', 'Starless Horror', 'Void Titan', 'Void Oracle', 'Eclipse Herald',
      'Nyxara, Bloom of Nothing', 'The Hollow King'],
    spells: ['Void Bloom', 'Soul Rend', 'Eclipse'] },
  { id: 'tide', name: 'Tidebound', hue: 185, glyph: 'wave', atkBias: 0, hpBias: 1,
    pool: ['shield', 'frost', 'rally', 'lifesteal'],
    creatures: ['Foam Sprite', 'Reef Shark', 'Tidecaller', 'Coral Knight', 'Deep Leviathan',
      'Pearl Guard', 'Maelstrom Serpent', 'Abyssal Titan', 'Tide Oracle', 'Tsunami Herald',
      'Marisol, Queen of Currents', 'Drowned Colossus'],
    spells: ['Riptide', 'Crushing Wave', 'Gift of the Deep'] },
  { id: 'bone', name: 'Bonereach', hue: 45, glyph: 'skull', atkBias: 0, hpBias: 0,
    pool: ['revive', 'thorns', 'shatter', 'guard'],
    creatures: ['Grave Rat', 'Bone Archer', 'Crypt Sentry', 'Plague Hound', 'Ossuary Golem',
      'Death Knight', 'Carrion Wyvern', 'Catacomb Titan', 'Bone Oracle', 'Harvest Herald',
      'Morvain, the Pale Harvest', 'Saint of a Thousand Bones'],
    spells: ['Grave Call', 'Bone Shatter', 'Harvest of Souls'] },
  { id: 'gilded', name: 'Gilded Syndicate', hue: 42, glyph: 'coin', atkBias: 0, hpBias: 1,
    pool: ['titanborn', 'surge', 'ward', 'rally'],
    creatures: ['Coin Runner', 'Vault Guard', 'Gilded Duelist', 'Debt Collector', 'Golden Golem',
      'Syndicate Enforcer', 'Aurum Dragon', 'Vault Titan', 'Gilded Oracle', 'Fortune Herald',
      'Aurelia, the Golden Hand', 'Midas Prime, Living Vault'],
    spells: ['Golden Parley', 'Vault Breaker', 'Midas Touch'] },
];

const COSTS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8];
const RARITIES = ['common', 'common', 'common', 'common', 'rare', 'rare',
  'rare', 'epic', 'epic', 'epic', 'legend', 'legend'];
const SPELL_EFFECTS = [
  { kind: 'bolt', text: (m) => `Deal ${m} damage to the strongest enemy creature.` },
  { kind: 'nova', text: (m) => `Deal ${m} damage to every enemy creature.` },
  { kind: 'blessing', text: (m) => `Your creatures gain +${m}/+${m}. Draw a card.` },
];
const SPELL_COSTS = [2, 4, 3];
const SPELL_MAG = [4, 2, 1];

function buildPool() {
  const cards = [];
  FACTIONS.forEach((f, fi) => {
    f.creatures.forEach((name, i) => {
      const cost = COSTS[i];
      const atk = Math.max(1, Math.round(cost * 1.15) + f.atkBias + (i % 3 === 2 ? 1 : 0));
      const hp = Math.max(1, Math.round(cost * 1.25) + f.hpBias + (i % 4 === 3 ? 1 : 0));
      const keywords = [f.pool[i % f.pool.length]];
      if (cost >= 3) keywords.push(KEYWORDS[(fi * 7 + i * 3) % KEYWORDS.length]);
      if (cost >= 6) keywords.push(KEYWORDS[(fi * 11 + i * 5 + 2) % KEYWORDS.length]);
      if (i >= 9 && !keywords.includes('titanborn') && fi % 2 === 0) keywords.push('titanborn');
      cards.push({
        id: `${f.id}-${i}`, name, faction: f.id, type: 'creature', cost, atk, hp,
        rarity: RARITIES[i], keywords: [...new Set(keywords)],
        text: [...new Set(keywords)].map((k) => KEYWORD_TEXT[k]).join(' '),
      });
    });
    f.spells.forEach((name, i) => {
      const eff = SPELL_EFFECTS[(fi + i) % SPELL_EFFECTS.length];
      const mag = SPELL_MAG[(fi + i) % SPELL_MAG.length] + (i === 2 ? 1 : 0);
      cards.push({
        id: `${f.id}-s${i}`, name, faction: f.id, type: 'spell',
        cost: SPELL_COSTS[(fi + i) % SPELL_COSTS.length] + (i === 2 ? 1 : 0),
        atk: 0, hp: 0, rarity: i === 2 ? 'epic' : 'rare', keywords: [],
        effect: eff.kind, magnitude: mag, text: eff.text(mag),
      });
    });
  });
  return cards;
}

export const CARDS = buildPool();
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const FACTION_BY_ID = Object.fromEntries(FACTIONS.map((f) => [f.id, f]));

export const WARDENS = [
  { id: 'w1', name: 'Pippa the Spark', faction: 'storm', life: 24, passive: 'none',
    title: 'Apprentice of the Spire', text: 'No passive. A fair first duel.' },
  { id: 'w2', name: 'Brother Cinder', faction: 'ember', life: 26, passive: 'burnAura',
    title: 'Monk of the Furnace', text: 'Your creatures burn for 1 each round.' },
  { id: 'w3', name: 'Sister Rime', faction: 'frost', life: 28, passive: 'armor',
    title: 'Veil Keeper', text: 'Sister Rime takes 1 less damage from creatures.' },
  { id: 'w4', name: 'Old Mossback', faction: 'verdant', life: 30, passive: 'regen',
    title: 'Elder of the Court', text: 'Old Mossback heals 2 life each round.' },
  { id: 'w5', name: 'Captain Marisol', faction: 'tide', life: 30, passive: 'extraDraw',
    title: 'Queen of Currents', text: 'Captain Marisol draws an extra card each turn.' },
  { id: 'w6', name: 'The Debt Collector', faction: 'gilded', life: 32, passive: 'richStart',
    title: 'Syndicate Enforcer', text: 'The Debt Collector starts with +2 energy.' },
  { id: 'w7', name: 'Morvain the Pale', faction: 'bone', life: 32, passive: 'graveGift',
    title: 'Harvest Saint', text: 'When your creature dies, Morvain gains 1 life.' },
  { id: 'w8', name: 'Vexalia', faction: 'storm', life: 34, passive: 'spellPower',
    title: 'Voice of Thunder', text: 'Vexalia\'s spells deal +2 damage.' },
  { id: 'w9', name: 'Ignivar', faction: 'ember', life: 34, passive: 'bigCreatures',
    title: 'The First Flame', text: 'Ignivar\'s creatures have +1/+1.' },
  { id: 'w10', name: 'Nyxara', faction: 'void', life: 36, passive: 'drainAura',
    title: 'Bloom of Nothing', text: 'You lose 1 life each round; Nyxara gains 1.' },
  { id: 'w11', name: 'Kargath', faction: 'frost', life: 38, passive: 'frostAura',
    title: 'The Moving Glacier', text: 'Your strongest creature is frozen each round.' },
  { id: 'w12', name: 'Midas Prime', faction: 'gilded', life: 42, passive: 'colossus',
    title: 'Living Vault', text: 'Midas Prime starts with a Golden Colossus in lane 2.' },
];

export const RELICS = [
  { id: 'r1', name: 'Ember Heart', text: 'Your hero has +6 life.', flag: 'life6' },
  { id: 'r2', name: 'Storm Battery', text: 'Start each battle with +1 energy.', flag: 'energy1' },
  { id: 'r3', name: 'Verdant Seed', text: 'Heal 3 life after every victory.', flag: 'healWin' },
  { id: 'r4', name: 'Frost Sigil', text: 'Enemy creatures have -1 Attack.', flag: 'frostAura' },
  { id: 'r5', name: 'Golden Ledger', text: 'Gain +40 gold after every victory.', flag: 'gold40' },
  { id: 'r6', name: 'Void Lens', text: 'Draw an extra card at battle start.', flag: 'draw1' },
  { id: 'r7', name: 'Bone Charm', text: 'Your creatures gain Revive.', flag: 'reviveAll' },
  { id: 'r8', name: 'Tide Pearl', text: 'Your spells deal +1 damage.', flag: 'spell1' },
  { id: 'r9', name: 'Forge Anvil', text: 'Your Colossi gain +3/+3 when forged.', flag: 'forge3' },
  { id: 'r10', name: 'Thorn Crown', text: 'Your hero reflects 1 damage to attackers.', flag: 'thornHero' },
  { id: 'r11', name: 'Swift Boots', text: 'Your creatures gain Swift.', flag: 'swiftAll' },
  { id: 'r12', name: 'Aegis Shard', text: 'Your creatures gain Shield.', flag: 'shieldAll' },
  { id: 'r13', name: 'Blood Chalice', text: 'Your creatures gain Lifesteal.', flag: 'leechAll' },
  { id: 'r14', name: 'Titan Idol', text: 'Fusion needs only 2 Titanborn weight.', flag: 'easyFuse' },
  { id: 'r15', name: 'Oracle Eye', text: 'See the enemy hand face-up.', flag: 'seeHand' },
  { id: 'r16', name: 'Phoenix Feather', text: 'Once per run, survive lethal at 1 life.', flag: 'phoenix' },
];

export const TERRAINS = [
  { id: 'volcano', name: 'Volcano', text: 'Creatures here have +1 Attack', hue: 14 },
  { id: 'frostfield', name: 'Frostfield', text: 'Creatures here have -1 Attack', hue: 205 },
  { id: 'stormspire', name: 'Stormspire', text: 'Lightning zaps a creature here each round', hue: 262 },
  { id: 'verdant', name: 'Verdant Hollow', text: 'Creatures here heal 2 each round', hue: 130 },
  { id: 'voidrift', name: 'Void Rift', text: 'Creatures here gain Lifesteal', hue: 292 },
  { id: 'skyforge', name: 'Skyforge', text: 'Creatures here have +0/+2 and count toward fusion', hue: 42 },
];

export const PUZZLES = [
  { id: 'p1', name: 'First Blood', hint: 'Play the runner, then end the turn.',
    enemyLife: 3, playerLife: 10, hand: ['storm-1'], board: [], enemyBoard: [] },
  { id: 'p2', name: 'Swift Justice', hint: 'Only Swift strikes the turn it lands.',
    enemyLife: 4, playerLife: 10, hand: ['storm-2', 'frost-0'], board: [], enemyBoard: [] },
  { id: 'p3', name: 'Forge the Giant', hint: 'Three Emberforge creatures become a Colossus.',
    enemyLife: 12, playerLife: 10, hand: ['ember-0'],
    board: [{ card: 'ember-3', lane: 0 }, { card: 'ember-4', lane: 1 }], enemyBoard: [] },
  { id: 'p4', name: 'Over the Wall', hint: 'Flying ignores a ground blocker.',
    enemyLife: 5, playerLife: 10, hand: ['storm-5'], board: [],
    enemyBoard: [{ card: 'frost-4', lane: 1 }] },
  { id: 'p5', name: 'Piercing Truth', hint: 'Excess damage spills through.',
    enemyLife: 6, playerLife: 10, hand: [], board: [{ card: 'ember-6', lane: 2 }],
    enemyBoard: [{ card: 'bone-0', lane: 2 }] },
  { id: 'p6', name: 'Shatter the Guard', hint: 'Remove the Guard, then strike.',
    enemyLife: 7, playerLife: 10, hand: ['bone-s1'], board: [{ card: 'void-5', lane: 0 }],
    enemyBoard: [{ card: 'frost-2', lane: 0 }] },
  { id: 'p7', name: 'Venom Kiss', hint: 'Venom kills any blocker it touches.',
    enemyLife: 8, playerLife: 10, hand: ['void-3'], board: [{ card: 'storm-6', lane: 1 }],
    enemyBoard: [{ card: 'frost-7', lane: 1 }] },
  { id: 'p8', name: 'Double Forge', hint: 'A Titanborn counts as two.',
    enemyLife: 14, playerLife: 10, hand: ['gilded-0'],
    board: [{ card: 'gilded-9', lane: 2 }], enemyBoard: [] },
  { id: 'p9', name: 'Storm Nova', hint: 'Clear the lane, keep the blade.',
    enemyLife: 9, playerLife: 10, hand: ['storm-s1'], board: [{ card: 'storm-7', lane: 0 }],
    enemyBoard: [{ card: 'bone-1', lane: 0 }, { card: 'bone-3', lane: 0 }] },
  { id: 'p10', name: 'Colossus Finale', hint: 'Fuse, then let the giant finish it.',
    enemyLife: 12, playerLife: 10, hand: ['ember-5'],
    board: [{ card: 'ember-7', lane: 1 }, { card: 'ember-8', lane: 1 }],
    enemyBoard: [{ card: 'frost-5', lane: 1 }] },
];
