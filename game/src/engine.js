// SKYFORGE COLOSSI — deterministic battle engine (no DOM, Node-testable).
import { CARDS, CARD_BY_ID, FACTIONS, TERRAINS } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let uidCounter = 1;

export function factionDeck(factionIds, rng) {
  const pool = CARDS.filter((c) => factionIds.includes(c.faction));
  return shuffle(pool.map((c) => c.id), rng);
}

export function randomDeck(rng, size = 30) {
  const factions = shuffle(FACTIONS.map((f) => f.id), rng).slice(0, 2);
  return factionDeck(factions, rng).slice(0, size);
}

function makeCreature(cardId, owner, lane) {
  const c = CARD_BY_ID[cardId];
  return {
    uid: uidCounter++, cardId, name: c.name, faction: c.faction, owner, lane,
    atk: c.atk, hp: c.hp, maxHp: c.hp, cost: c.cost, rarity: c.rarity,
    keywords: [...c.keywords], sick: true, frozen: false, burning: 0,
    shieldUp: c.keywords.includes('shield'), revived: false, colossus: false,
  };
}

export function newBattle(opts) {
  const rng = makeRng(opts.seed || 1);
  const state = {
    rng, turn: 1, phase: 'player', winner: null, log: [],
    terrains: [0, 2, 4].map((o) => TERRAINS[(o + Math.floor(rng() * 3)) % TERRAINS.length].id),
    player: {
      life: opts.playerLife ?? 30, maxLife: opts.playerLife ?? 30,
      energy: 3, maxEnergy: 3, hand: [], deck: opts.playerDeck || randomDeck(rng),
      board: [], relics: opts.relics || [], fatigue: 0,
    },
    enemy: {
      life: opts.warden?.life ?? 30, maxLife: opts.warden?.life ?? 30,
      energy: 3, maxEnergy: 3, hand: [], board: [], fatigue: 0,
      warden: opts.warden || null,
      deck: opts.enemyDeck || factionDeck([opts.warden?.faction || 'ember',
        FACTIONS[Math.floor(rng() * FACTIONS.length)].id], rng),
    },
  };
  if (state.player.relics.includes('life6')) {
    state.player.life += 6; state.player.maxLife += 6;
  }
  if (state.player.relics.includes('energy1')) state.player.energy += 1;
  draw(state, 'player', 5 + (state.player.relics.includes('draw1') ? 1 : 0));
  draw(state, 'enemy', 5);
  if (opts.warden?.passive === 'richStart') state.enemy.energy += 2;
  if (opts.warden?.passive === 'colossus') {
    const col = makeCreature('gilded-7', 'enemy', 1);
    col.name = 'Golden Colossus'; col.atk = 9; col.hp = 14; col.maxHp = 14;
    col.colossus = true; col.sick = false;
    if (!col.keywords.includes('guard')) col.keywords.push('guard');
    state.enemy.board.push(col);
  }
  return state;
}

export function draw(state, side, n = 1) {
  const p = state[side];
  for (let i = 0; i < n; i++) {
    if (p.deck.length === 0) {
      p.fatigue += 1; p.life -= p.fatigue;
      state.log.push(`${side} fatigue ${p.fatigue}`);
    } else if (p.hand.length < 9) {
      p.hand.push(p.deck.pop());
    }
  }
  checkWinner(state);
}

export function terrainOf(state, lane) {
  return TERRAINS.find((t) => t.id === state.terrains[lane]);
}

export function effectiveAtk(state, c) {
  let atk = c.atk;
  const t = state.terrains[c.lane];
  if (t === 'volcano') atk += 1;
  if (t === 'frostfield') atk -= 1;
  if (c.owner === 'enemy' && state.player.relics.includes('frostAura')) atk -= 1;
  return Math.max(0, atk);
}

export function hasKw(state, c, kw) {
  if (c.keywords.includes(kw)) return true;
  if (kw === 'lifesteal' && state.terrains[c.lane] === 'voidrift') return true;
  if (c.owner === 'player') {
    const r = state.player.relics;
    if (kw === 'revive' && r.includes('reviveAll')) return true;
    if (kw === 'swift' && r.includes('swiftAll')) return true;
    if (kw === 'shield' && r.includes('shieldAll')) return true;
    if (kw === 'lifesteal' && r.includes('leechAll')) return true;
  }
  return false;
}

function other(side) { return side === 'player' ? 'enemy' : 'player'; }

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.enemy.life <= 0 && state.player.life > 0) state.winner = 'player';
  else if (state.player.life <= 0 && state.enemy.life > 0) {
    if (state.player.relics.includes('phoenix') && !state.phoenixUsed) {
      state.phoenixUsed = true; state.player.life = 1;
      state.log.push('Phoenix Feather saves the hero at 1 life!');
    } else state.winner = 'enemy';
  } else if (state.player.life <= 0 && state.enemy.life <= 0) state.winner = 'draw';
  return state.winner;
}

function damageCreature(state, target, amount, events, source) {
  if (amount <= 0 || target.hp <= 0) return 0;
  if (target.shieldUp || hasKw(state, target, 'shield') && !target.shieldSpent) {
    if (!target.shieldSpent) {
      target.shieldSpent = true; target.shieldUp = false;
      events.push({ type: 'shield', uid: target.uid });
      return 0;
    }
  }
  target.hp -= amount;
  events.push({ type: 'damage', uid: target.uid, amount, source: source?.uid });
  if (target.hp > 0 && hasKw(state, target, 'rage')) {
    target.atk += 2;
    events.push({ type: 'rage', uid: target.uid });
  }
  return amount;
}

function sweepDead(state, events) {
  for (const side of ['player', 'enemy']) {
    const p = state[side];
    for (const c of [...p.board]) {
      if (c.hp <= 0) {
        if (hasKw(state, c, 'revive') && !c.revived) {
          c.revived = true; c.hp = 1; c.sick = true;
          events.push({ type: 'revive', uid: c.uid });
        } else {
          p.board = p.board.filter((x) => x !== c);
          events.push({ type: 'death', uid: c.uid, name: c.name, owner: side });
          if (side === 'player' && state.enemy.warden?.passive === 'graveGift') {
            state.enemy.life += 1;
          }
        }
      }
    }
  }
}

function fusionWeight(state, c) {
  let w = hasKw(state, c, 'titanborn') ? 2 : 1;
  if (state.terrains[c.lane] === 'skyforge') w += 0; // skyforge grants +0/+2 instead
  return w;
}

export function tryFusion(state, side, faction, lane, events) {
  const p = state[side];
  const need = side === 'player' && p.relics.includes('easyFuse') ? 2 : 3;
  const kin = p.board.filter((c) => c.faction === faction && !c.colossus);
  const weight = kin.reduce((s, c) => s + fusionWeight(state, c), 0);
  if (kin.length < 2 || weight < need) return null;
  const chosen = [];
  let w = 0;
  for (const c of [...kin].sort((a, b) => b.cost - a.cost)) {
    chosen.push(c); w += fusionWeight(state, c);
    if (w >= need) break;
  }
  const atk = chosen.reduce((s, c) => s + c.atk, 0);
  const hp = chosen.reduce((s, c) => s + Math.max(1, c.hp), 0);
  const keywords = [...new Set(chosen.flatMap((c) => c.keywords))];
  const factionName = FACTIONS.find((f) => f.id === faction)?.name || faction;
  const colossus = {
    uid: uidCounter++, cardId: chosen[0].cardId,
    name: `Colossus of ${factionName}`, faction, owner: side, lane,
    atk, hp, maxHp: hp, cost: chosen.reduce((s, c) => s + c.cost, 0),
    rarity: 'legend', keywords, sick: false, // fusion surge: a Colossus strikes at once
    frozen: false, burning: 0, shieldUp: keywords.includes('shield'),
    shieldSpent: false, revived: false, colossus: true,
    forgedFrom: chosen.map((c) => c.name),
  };
  if (side === 'player' && p.relics.includes('forge3')) {
    colossus.atk += 3; colossus.hp += 3; colossus.maxHp += 3;
  }
  p.board = p.board.filter((c) => !chosen.includes(c));
  p.board.push(colossus);
  events.push({ type: 'fusion', uid: colossus.uid, name: colossus.name,
    atk: colossus.atk, hp: colossus.hp, from: colossus.forgedFrom, owner: side });
  state.log.push(`${colossus.name} forged (${colossus.atk}/${colossus.hp})!`);
  return colossus;
}

export function playCard(state, side, handIndex, lane = 1) {
  const p = state[side];
  const cardId = p.hand[handIndex];
  if (!cardId) return { ok: false, reason: 'no card' };
  const card = CARD_BY_ID[cardId];
  if (card.cost > p.energy) return { ok: false, reason: 'not enough energy' };
  const events = [];
  if (card.type === 'creature') {
    const inLane = p.board.filter((c) => c.lane === lane).length;
    if (inLane >= 3) return { ok: false, reason: 'lane full' };
    p.energy -= card.cost;
    p.hand.splice(handIndex, 1);
    const c = makeCreature(cardId, side, lane);
    if (side === 'enemy' && state.enemy.warden?.passive === 'bigCreatures') {
      c.atk += 1; c.hp += 1; c.maxHp += 1;
    }
    if (hasKw(state, c, 'swift')) c.sick = false;
    if (hasKw(state, c, 'echo')) {
      const strongest = Math.max(0, ...p.board.map((x) => x.atk));
      if (strongest > c.atk) c.atk = strongest;
    }
    p.board.push(c);
    events.push({ type: 'play', uid: c.uid, name: c.name, owner: side, lane });
    if (hasKw(state, c, 'surge')) p.energy += 1;
    if (hasKw(state, c, 'rally')) {
      for (const ally of p.board) if (ally !== c) ally.atk += 1;
    }
    if (hasKw(state, c, 'drain')) {
      state[other(side)].life -= 2; p.life += 2;
      events.push({ type: 'drain', owner: side, amount: 2 });
    }
    if (hasKw(state, c, 'shatter')) {
      const foes = state[other(side)].board.filter((x) => !hasKw(state, x, 'ward'));
      if (foes.length) {
        const weakest = foes.sort((a, b) => a.hp - b.hp)[0];
        weakest.hp = 0;
        events.push({ type: 'shatter', uid: weakest.uid, name: weakest.name });
      }
    }
    sweepDead(state, events);
    tryFusion(state, side, card.faction, lane, events);
  } else {
    p.energy -= card.cost;
    p.hand.splice(handIndex, 1);
    castSpell(state, side, card, events);
  }
  checkWinner(state);
  return { ok: true, events };
}

function castSpell(state, side, card, events) {
  const p = state[side];
  const foe = state[other(side)];
  let mag = card.magnitude;
  if (side === 'player' && p.relics.includes('spell1')) mag += 1;
  if (side === 'enemy' && state.enemy.warden?.passive === 'spellPower') mag += 2;
  events.push({ type: 'spell', name: card.name, owner: side, kind: card.effect });
  if (card.effect === 'bolt') {
    const targets = foe.board.filter((c) => !hasKw(state, c, 'ward'));
    if (targets.length) {
      const strongest = targets.sort((a, b) => b.atk - a.atk)[0];
      damageCreature(state, strongest, mag, events, null);
    } else {
      foe.life -= mag;
      events.push({ type: 'heroDamage', side: other(side), amount: mag });
    }
  } else if (card.effect === 'nova') {
    for (const c of [...foe.board]) {
      if (!hasKw(state, c, 'ward')) damageCreature(state, c, mag, events, null);
    }
  } else if (card.effect === 'blessing') {
    for (const c of p.board) { c.atk += mag; c.hp += mag; c.maxHp += mag; }
    draw(state, side, 1);
  }
  sweepDead(state, events);
}

function pickTarget(state, attacker) {
  const foes = state[other(attacker.owner)].board.filter((c) => c.lane === attacker.lane);
  if (!foes.length) return null;
  const guards = foes.filter((c) => hasKw(state, c, 'guard'));
  if (guards.length) return guards[0];
  if (hasKw(state, attacker, 'flying')) {
    const blockers = foes.filter((c) => hasKw(state, c, 'flying'));
    return blockers.length ? blockers[0] : null;
  }
  return foes[0];
}

export function resolveCombat(state, side) {
  const events = [];
  const attackers = state[side].board
    .filter((c) => !c.sick && !c.frozen)
    .sort((a, b) => (hasKw(state, b, 'swift') - hasKw(state, a, 'swift')) || a.lane - b.lane);
  for (const atk of attackers) {
    if (state.winner) break;
    if (!state[side].board.includes(atk) || atk.hp <= 0) continue;
    const power = effectiveAtk(state, atk);
    const target = pickTarget(state, atk);
    events.push({ type: 'attack', uid: atk.uid, targetUid: target?.uid ?? null,
      lane: atk.lane, owner: side, power });
    if (!target) {
      let dmg = power;
      if (side === 'player' && state.enemy.warden?.passive === 'armor') dmg = Math.max(0, dmg - 1);
      state[other(side)].life -= dmg;
      events.push({ type: 'heroDamage', side: other(side), amount: dmg, uid: atk.uid });
      if (hasKw(state, atk, 'lifesteal')) state[side].life += dmg;
      if (other(side) === 'player' && state.player.relics.includes('thornHero')) {
        damageCreature(state, atk, 1, events, null);
      }
    } else {
      const before = target.hp;
      const dealt = damageCreature(state, target, power, events, atk);
      if (hasKw(state, atk, 'lifesteal')) state[side].life += dealt;
      if (dealt > 0 && hasKw(state, atk, 'venom') && target.hp > 0) {
        target.hp = 0;
        events.push({ type: 'venom', uid: target.uid });
      }
      if (dealt > 0 && hasKw(state, atk, 'burn')) target.burning = 2;
      if (dealt > 0 && hasKw(state, atk, 'frost')) target.frozen = true;
      if (hasKw(state, atk, 'pierce') && power > before && before > 0) {
        const spill = power - before;
        state[other(side)].life -= spill;
        events.push({ type: 'heroDamage', side: other(side), amount: spill, uid: atk.uid });
      }
      if (target.hp > 0) {
        const back = effectiveAtk(state, target);
        damageCreature(state, atk, back, events, target);
        if (hasKw(state, target, 'venom') && atk.hp > 0 && back > 0) atk.hp = 0;
        if (hasKw(state, target, 'thorns')) damageCreature(state, atk, 2, events, target);
      }
    }
    sweepDead(state, events);
    checkWinner(state);
  }
  for (const c of state[side].board) c.frozen = false;
  return events;
}

export function startTurn(state, side) {
  const p = state[side];
  const events = [];
  p.maxEnergy = Math.min(10, p.maxEnergy + 1);
  p.energy = p.maxEnergy;
  for (const c of p.board) {
    c.sick = false;
    if (hasKw(state, c, 'growth')) { c.atk += 1; c.hp += 1; c.maxHp += 1; }
    if (c.burning > 0) { damageCreature(state, c, c.burning, events, null); c.burning = 0; }
  }
  sweepDead(state, events);
  draw(state, side, 1);
  if (side === 'enemy' && state.enemy.warden?.passive === 'extraDraw') draw(state, side, 1);
  checkWinner(state);
  return events;
}

export function endRound(state) {
  // Terrain rotation + round effects after both sides acted.
  const events = [];
  state.turn += 1;
  state.terrains = state.terrains.map((t) => {
    const i = TERRAINS.findIndex((x) => x.id === t);
    return TERRAINS[(i + 1) % TERRAINS.length].id;
  });
  for (let lane = 0; lane < 3; lane++) {
    const t = state.terrains[lane];
    const here = [...state.player.board, ...state.enemy.board].filter((c) => c.lane === lane);
    if (t === 'stormspire' && here.length) {
      const victim = here[Math.floor(state.rng() * here.length)];
      damageCreature(state, victim, 2, events, null);
      events.push({ type: 'lightning', uid: victim.uid, lane });
    }
    if (t === 'verdant') for (const c of here) c.hp = Math.min(c.maxHp, c.hp + 2);
    if (t === 'skyforge') for (const c of here) if (!c.forgeBuffed) {
      c.hp += 2; c.maxHp += 2; c.forgeBuffed = true;
    }
  }
  const passive = state.enemy.warden?.passive;
  if (passive === 'burnAura') for (const c of state.player.board) damageCreature(state, c, 1, events, null);
  if (passive === 'regen') state.enemy.life = Math.min(state.enemy.maxLife, state.enemy.life + 2);
  if (passive === 'drainAura') { state.player.life -= 1; state.enemy.life += 1; }
  if (passive === 'frostAura' && state.player.board.length) {
    const strongest = [...state.player.board].sort((a, b) => b.atk - a.atk)[0];
    strongest.frozen = true;
    events.push({ type: 'frozen', uid: strongest.uid });
  }
  sweepDead(state, events);
  checkWinner(state);
  return events;
}

export function aiTakeTurn(state) {
  const events = [];
  const p = state.enemy;
  let guard = 0;
  while (guard++ < 12 && !state.winner) {
    const playable = p.hand
      .map((id, i) => ({ card: CARD_BY_ID[id], i }))
      .filter(({ card }) => card.cost <= p.energy)
      .sort((a, b) => b.card.cost - a.card.cost);
    if (!playable.length) break;
    const { card, i } = playable[0];
    let lane = 1;
    if (card.type === 'creature') {
      // Prefer a lane that completes a fusion, else the emptiest lane.
      const kin = p.board.filter((c) => c.faction === card.faction).length;
      const lanes = [0, 1, 2].filter((l) => p.board.filter((c) => c.lane === l).length < 3);
      if (!lanes.length) break;
      lane = kin >= 1 ? lanes[0]
        : lanes.sort((a, b) =>
          p.board.filter((c) => c.lane === a).length -
          p.board.filter((c) => c.lane === b).length)[0];
    }
    const res = playCard(state, 'enemy', i, lane);
    if (!res.ok) break;
    events.push(...res.events);
  }
  events.push(...resolveCombat(state, 'enemy'));
  return events;
}

export function setupPuzzle(puzzle) {
  const state = newBattle({ seed: 7, playerLife: puzzle.playerLife, playerDeck: [],
    enemyDeck: [], warden: { name: 'Puzzle Warden', life: puzzle.enemyLife, faction: 'frost', passive: 'none' } });
  state.player.hand = [...puzzle.hand];
  state.player.deck = [];
  state.enemy.hand = [];
  state.enemy.deck = [];
  state.player.energy = 10; state.player.maxEnergy = 10;
  state.player.board = puzzle.board.map(({ card, lane }) => {
    const c = makeCreature(card, 'player', lane); c.sick = false; return c;
  });
  state.enemy.board = puzzle.enemyBoard.map(({ card, lane }) => {
    const c = makeCreature(card, 'enemy', lane); c.sick = false; return c;
  });
  state.puzzle = puzzle;
  return state;
}

export function demoCoverState() {
  // Frozen mid-clash tableau for the cover screenshot: a forged Colossus,
  // both hands face-up, terrains labelled, life totals readable.
  const state = newBattle({ seed: 42, playerLife: 23,
    warden: { name: 'Nyxara', title: 'Bloom of Nothing', life: 18, faction: 'void', passive: 'drainAura' } });
  state.turn = 7;
  state.terrains = ['volcano', 'skyforge', 'stormspire'];
  state.player.life = 23; state.enemy.life = 18;
  state.player.energy = 6; state.player.maxEnergy = 9;
  state.player.hand = ['ember-10', 'storm-6', 'verdant-s2', 'gilded-8', 'void-7'];
  state.enemy.hand = ['void-9', 'bone-6', 'frost-8', 'ember-s1'];
  const colossus = makeCreature('ember-11', 'player', 1);
  colossus.name = 'Colossus of Emberforge';
  colossus.atk = 16; colossus.hp = 19; colossus.maxHp = 21;
  colossus.colossus = true; colossus.sick = false;
  colossus.keywords = ['burn', 'rage', 'pierce', 'titanborn'];
  colossus.forgedFrom = ['Pyre Dancer', 'Magma Hound', 'Ember Wyvern'];
  const ally1 = makeCreature('storm-6', 'player', 0); ally1.sick = false;
  const ally2 = makeCreature('verdant-4', 'player', 2); ally2.sick = false;
  const foe1 = makeCreature('void-10', 'enemy', 1); foe1.sick = false;
  const foe2 = makeCreature('bone-7', 'enemy', 0); foe2.sick = false;
  const foe3 = makeCreature('frost-6', 'enemy', 2); foe3.sick = false;
  state.player.board = [ally1, colossus, ally2];
  state.enemy.board = [foe2, foe1, foe3];
  state.coverFloats = [
    { lane: 1, side: 'enemy', text: '-16', big: true },
    { lane: 0, side: 'player', text: '-5' },
    { lane: 2, side: 'enemy', text: 'BURN' },
  ];
  state.coverBanner = 'FUSION! Three Emberforge creatures forge a COLOSSUS';
  return state;
}
