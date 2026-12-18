// SKYFORGE COLOSSI — UI: title, ladder, draft, roguelike, puzzles, battle.
import {
  CARDS, CARD_BY_ID, FACTION_BY_ID, WARDENS, RELICS, PUZZLES, KEYWORDS,
} from './cards.js';
import {
  newBattle, playCard, resolveCombat, startTurn, endRound, aiTakeTurn,
  setupPuzzle, demoCoverState, terrainOf, effectiveAtk, makeRng, shuffle,
  factionDeck,
} from './engine.js';
import { cardArt, colossusArt, terrainArt } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const fx = document.getElementById('fx');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const ui = {
  screen: 'title', battle: null, mode: null, warden: null,
  selected: null, busy: false, log: [], banner: '',
  draft: null, run: null, puzzle: null, result: null, faceUpEnemy: false,
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const seedNow = () => (Date.now() % 2147483647) || 1;

/* ------------------------------------------------------------- sky canvas */
(function sky() {
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  let stars = [];
  function resize() {
    canvas.width = innerWidth; canvas.height = innerHeight;
    const rng = makeRng(99);
    stars = Array.from({ length: 170 }, () => ({
      x: rng() * canvas.width, y: rng() * canvas.height,
      r: 0.5 + rng() * 1.7, p: rng() * Math.PI * 2,
    }));
  }
  addEventListener('resize', resize); resize();
  (function frame(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t / 1400 + s.p));
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  })(0);
})();

/* ------------------------------------------------------------------- fx */
function floatText(el, text, cls = '') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = `float-dmg ${cls}`;
  d.textContent = text;
  d.style.left = `${r.left + r.width / 2}px`;
  d.style.top = `${r.top + r.height / 2}px`;
  fx.appendChild(d);
  setTimeout(() => d.remove(), 1250);
}

function burst(el, color = '#ffd166', n = 26) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = 4 + Math.random() * 8;
    p.style.width = p.style.height = `${size}px`;
    p.style.background = color;
    p.style.left = `${r.left + r.width / 2}px`;
    p.style.top = `${r.top + r.height / 2}px`;
    const a = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 150;
    p.style.setProperty('--dx', `${Math.cos(a) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * dist - 40}px`);
    fx.appendChild(p);
    setTimeout(() => p.remove(), 950);
  }
}

const byUid = (uid) => document.querySelector(`[data-uid="${uid}"]`);
const heroEl = (side) => document.querySelector(`[data-hero="${side}"]`);

async function animateEvents(events) {
  for (const e of events) {
    if (e.type === 'attack') {
      const el = byUid(e.uid);
      if (el) {
        el.classList.add(e.owner === 'player' ? 'lunge-up' : 'lunge-down');
        setTimeout(() => el.classList.remove('lunge-up', 'lunge-down'), 240);
      }
      sfx.hit();
      await sleep(210);
    } else if (e.type === 'damage') {
      const el = byUid(e.uid);
      floatText(el, `-${e.amount}`);
      if (el) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 380); }
      await sleep(150);
    } else if (e.type === 'heroDamage') {
      floatText(heroEl(e.side), `-${e.amount}`, e.amount >= 10 ? 'big' : '');
      sfx.heroHit();
      if (e.amount >= 10) {
        app.classList.add('screen-shake');
        setTimeout(() => app.classList.remove('screen-shake'), 450);
      }
      await sleep(220);
    } else if (e.type === 'fusion') {
      ui.banner = `FUSION! ${e.from.join(' + ')} forge the ${e.name} (${e.atk}/${e.hp})`;
      render();
      const el = byUid(e.uid);
      burst(el, '#ffd166', 46);
      floatText(el, 'COLOSSUS!', 'big');
      sfx.fusion();
      await sleep(850);
    } else if (e.type === 'death') {
      floatText(byUid(e.uid), '✦', '');
      sfx.death();
      await sleep(120);
    } else if (e.type === 'spell') {
      ui.banner = `${e.owner === 'player' ? 'You cast' : 'Enemy casts'} ${e.name}!`;
      render(); sfx.spell();
      await sleep(420);
    } else if (e.type === 'shatter' || e.type === 'venom') {
      floatText(byUid(e.uid), e.type.toUpperCase() + '!', 'big');
      await sleep(300);
    } else if (e.type === 'revive') {
      floatText(byUid(e.uid), 'REVIVE', 'heal');
      await sleep(260);
    } else if (e.type === 'drain') {
      floatText(heroEl(e.owner === 'player' ? 'enemy' : 'player'), '-2');
      floatText(heroEl(e.owner), '+2', 'heal');
      await sleep(200);
    } else if (e.type === 'lightning') {
      floatText(byUid(e.uid), '⚡-2');
      await sleep(180);
    } else if (e.type === 'shield') {
      floatText(byUid(e.uid), 'SHIELD', 'heal');
      await sleep(160);
    }
  }
}

/* -------------------------------------------------------------- rendering */
function cardHtml(card, opts = {}) {
  const faction = FACTION_BY_ID[card.faction];
  const stats = card.type === 'creature'
    ? `<span class="atk">⚔ ${card.atk}</span><span class="hp">♥ ${card.hp}</span>`
    : '<span class="spell-tag">✦ SPELL</span><span></span>';
  return `<button class="card ${card.rarity === 'legend' ? 'legend' : ''}
      ${opts.selected ? 'selected' : ''} ${opts.unaffordable ? 'unaffordable' : ''}"
      ${opts.attrs || ''} title="${esc(card.text)}">
    <div class="art">${cardArt(card)}</div>
    <div class="cost">${card.cost}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="faction">${esc(faction.name)} · ${card.rarity}</div>
    <div class="text">${esc(card.text)}</div>
    <div class="stats">${stats}</div>
  </button>`;
}

function creatureHtml(state, c) {
  const atk = effectiveAtk(state, c);
  const art = c.colossus ? colossusArt(c) : cardArt(CARD_BY_ID[c.cardId]);
  return `<div class="creature ${c.colossus ? 'colossus' : ''} ${c.rarity === 'legend' ? 'legend' : ''}
      ${c.sick && c.owner === 'player' ? 'sick' : ''} ${c.frozen ? 'frozen' : ''}"
      data-uid="${c.uid}" title="${esc(c.keywords.join(', '))}">
    <div class="art">${art}</div>
    <div class="cname">${esc(c.name)}</div>
    <div class="kw">${esc(c.keywords.join(' · '))}${c.frozen ? ' · FROZEN' : ''}${c.burning ? ' · BURNING' : ''}</div>
    <div class="stats"><span class="atk">⚔ ${atk}</span>
      <span class="hp ${c.hp < c.maxHp ? 'hurt' : ''}">♥ ${c.hp}</span></div>
  </div>`;
}

function heroHtml(state, side) {
  const p = state[side];
  const isEnemy = side === 'enemy';
  const name = isEnemy ? (p.warden?.name || 'Warden') : 'You — Skyforge Champion';
  const sub = isEnemy
    ? `${p.warden?.title || ''} · ${p.warden?.text || ''}`
    : 'Fuse 3 same-faction creatures into a Colossus';
  const portraitCard = isEnemy
    ? CARDS.find((c) => c.faction === p.warden?.faction && c.rarity === 'legend') || CARDS[10]
    : CARDS.find((c) => c.id === 'gilded-10');
  let intent = '';
  if (isEnemy && !state.winner) {
    const nextEnergy = Math.min(10, p.maxEnergy + 1);
    const playable = p.hand.map((id) => CARD_BY_ID[id])
      .filter((c) => c.cost <= nextEnergy).sort((a, b) => b.cost - a.cost);
    intent = playable.length
      ? `<div class="intent">Intent: ${esc(name.split(' ')[0])} threatens ${esc(playable[0].name)} (${playable[0].cost}⚡)</div>`
      : '<div class="intent">Intent: gathering energy…</div>';
  }
  return `<div class="hero-row">
    <div class="hero" data-hero="${side}">
      <div class="portrait">${cardArt(portraitCard)}</div>
      <div><div class="name">${esc(name)}</div><div class="sub">${esc(sub)}</div></div>
      <div class="life">♥ ${p.life}<small>/${p.maxLife}</small></div>
      <div><div class="energy">⚡ ${p.energy}/${p.maxEnergy}</div>
      <div class="deck-info">deck ${p.deck.length} · hand ${p.hand.length}</div></div>
    </div>${intent}</div>`;
}

function renderBattle() {
  const s = ui.battle;
  const enemyHand = ui.faceUpEnemy || s.player.relics.includes('seeHand')
    ? s.enemy.hand.map((id) => cardHtml(CARD_BY_ID[id])).join('')
    : s.enemy.hand.map(() => '<div class="card back">SKY<br>FORGE</div>').join('');
  const lanes = [0, 1, 2].map((lane) => {
    const terrain = terrainOf(s, lane);
    const foes = s.enemy.board.filter((c) => c.lane === lane);
    const allies = s.player.board.filter((c) => c.lane === lane);
    const playable = ui.selected !== null && !ui.busy && allies.length < 3;
    return `<div class="lane ${playable ? 'playable' : ''}" data-lane="${lane}">
      <div class="terrain-art">${terrainArt(terrain)}</div>
      <div class="lane-head">${esc(terrain.name)}
        <span class="terrain-text">${esc(terrain.text)}</span></div>
      <div class="lane-side enemy">${foes.map((c) => creatureHtml(s, c)).join('')}</div>
      <div class="lane-divider">— ⚔ lane ${lane + 1} ⚔ —</div>
      <div class="lane-side">${allies.map((c) => creatureHtml(s, c)).join('')}</div>
    </div>`;
  }).join('');
  const hand = s.player.hand.map((id, i) => {
    const card = CARD_BY_ID[id];
    return cardHtml(card, {
      selected: ui.selected === i,
      unaffordable: card.cost > s.player.energy,
      attrs: `data-hand="${i}"`,
    });
  }).join('');
  const modeLabel = { ladder: 'Ladder', draft: 'Draft', roguelike: 'Roguelike Run', puzzle: 'Puzzle' }[ui.mode] || 'Battle';
  const extra = ui.mode === 'puzzle' && ui.puzzle
    ? `<div class="progress">Puzzle: <b>${esc(ui.puzzle.name)}</b> — ${esc(ui.puzzle.hint)} Win this turn!</div>`
    : ui.mode === 'roguelike' && ui.run
      ? `<div class="progress">Node <b>${ui.run.node + 1}/12</b> · gold <b>${ui.run.gold}</b> · relics <b>${ui.run.relics.length}</b></div>`
      : '';
  app.innerHTML = `
    <div class="topbar"><span class="title">SKYFORGE COLOSSI · ${modeLabel}</span>
      <span class="deck-info">Turn ${s.turn} · 120 cards · 20 keywords · fuse 3 of a faction</span>
      <span class="spacer"></span>
      <button class="btn ghost" id="mute">${isMuted() ? '🔇 Sound' : '🔊 Sound'}</button>
      <button class="btn ghost" id="quit">✕ Quit</button></div>
    ${extra}
    ${ui.banner ? `<div class="banner">${esc(ui.banner)}</div>` : ''}
    ${heroHtml(s, 'enemy')}
    <div class="hand enemy-hand">${enemyHand}</div>
    <div class="board">${lanes}</div>
    ${heroHtml(s, 'player')}
    <div class="hand">${hand || '<div class="progress">Hand empty — end the turn to draw.</div>'}</div>
    <div class="controls">
      <span class="hint">${ui.selected !== null
        ? 'Now click a glowing lane to play it (A/S/D).'
        : 'Click a card (1–9), then a lane. Spells cast instantly.'}</span>
      <button class="btn gold endturn" id="endturn" ${ui.busy ? 'disabled' : ''}>
        ${ui.mode === 'puzzle' ? '⚔ STRIKE!' : '⚔ END TURN — ATTACK'} (Space)</button>
    </div>
    <div class="log">${ui.log.slice(-6).map(esc).join('<br>') || 'The sky islands await your first move.'}</div>`;
  document.getElementById('endturn').onclick = endTurn;
  document.getElementById('quit').onclick = () => { ui.screen = 'title'; ui.banner = ''; render(); };
  document.getElementById('mute').onclick = () => { setMuted(!isMuted()); render(); };
  app.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => selectCard(Number(el.dataset.hand));
  });
  app.querySelectorAll('[data-lane]').forEach((el) => {
    el.onclick = () => playSelected(Number(el.dataset.lane));
  });
}

function renderTitle() {
  const defeated = JSON.parse(localStorage.getItem('skyforge-defeated') || '[]');
  app.innerHTML = `
    <div style="height:26px"></div>
    <h1 class="logo">SKYFORGE<br>COLOSSI</h1>
    <p class="tagline">Fuse <b>three creatures of one faction</b> into a board-shaking
      <b>COLOSSUS</b> across three floating lanes of shifting terrain.</p>
    <div class="stats-row">
      <div class="stat-chip"><div class="num">120</div><div class="lbl">Unique Cards</div></div>
      <div class="stat-chip"><div class="num">20</div><div class="lbl">Keywords</div></div>
      <div class="stat-chip"><div class="num">12</div><div class="lbl">Wardens</div></div>
      <div class="stat-chip"><div class="num">4</div><div class="lbl">Game Modes</div></div>
      <div class="stat-chip"><div class="num">16</div><div class="lbl">Legends</div></div>
    </div>
    <div class="mode-grid">
      <button class="mode-card" id="m-ladder"><div class="icon">🪜</div>
        <h2>Warden Ladder</h2><p>Climb 12 wardens with rule-bending passives, from
        Pippa the Spark to Midas Prime and his starting Golden Colossus.
        ${defeated.length ? `Defeated: ${defeated.length}/12.` : ''}</p>
        <div class="go">Choose your warden →</div></button>
      <button class="mode-card" id="m-draft"><div class="icon">🎴</div>
        <h2>Draft Arena</h2><p>Draft 15 cards pick-by-pick from the full 120-card pool,
        then fight escalating wardens. How many wins can your draft forge?</p>
        <div class="go">Start drafting →</div></button>
      <button class="mode-card" id="m-rogue"><div class="icon">🗺️</div>
        <h2>Roguelike Run</h2><p>A 12-node sky-map: battles, elites, shops and rests.
        Collect 16 possible relics, keep your life, slay the final boss.</p>
        <div class="go">Begin the run →</div></button>
      <button class="mode-card" id="m-puzzle"><div class="icon">🧩</div>
        <h2>Lethal Puzzles</h2><p>10 preset boards. One turn, one perfect line —
        fusion, flying, pierce and venom tricks included.</p>
        <div class="go">Solve them all →</div></button>
    </div>
    <div class="howto"><b>How to play:</b> each turn gain energy (⚡), play creatures into
      3 lanes, cast spells, then <b>End Turn</b> — your creatures attack their lane.
      The <b>third creature of the same faction</b> fuses all of them into one
      <b>Colossus</b> with combined stats and every keyword, striking immediately.
      Terrain rotates every round: Volcano, Frostfield, Stormspire, Verdant Hollow,
      Void Rift, Skyforge. Keywords: ${KEYWORDS.join(', ')}.
      Keys: 1–9 select card · A/S/D lane · Space end turn · M mute.</div>`;
  document.getElementById('m-ladder').onclick = () => { sfx.click(); ui.screen = 'wardens'; render(); };
  document.getElementById('m-draft').onclick = () => { sfx.click(); startDraft(); };
  document.getElementById('m-rogue').onclick = () => { sfx.click(); startRun(); };
  document.getElementById('m-puzzle').onclick = () => { sfx.click(); ui.screen = 'puzzles'; render(); };
}

function renderWardens() {
  const defeated = JSON.parse(localStorage.getItem('skyforge-defeated') || '[]');
  app.innerHTML = `<div class="topbar"><span class="title">🪜 WARDEN LADDER</span>
      <span class="deck-info">${defeated.length}/12 defeated</span><span class="spacer"></span>
      <button class="btn ghost" id="back">← Title</button></div>
    <div class="grid">${WARDENS.map((w, i) => {
      const portrait = CARDS.find((c) => c.faction === w.faction && c.rarity === 'legend');
      return `<button class="warden-card" data-warden="${i}">
        <div class="portrait">${cardArt(portrait)}</div>
        <h3>${i + 1}. ${esc(w.name)}</h3>
        <div class="sub">${esc(w.title)} · ♥ ${w.life} · ${esc(FACTION_BY_ID[w.faction].name)}</div>
        <p>${esc(w.text)}</p>
        ${defeated.includes(w.id) ? '<span class="badge">✓ DEFEATED</span>' : ''}
      </button>`;
    }).join('')}</div>`;
  document.getElementById('back').onclick = () => { ui.screen = 'title'; render(); };
  app.querySelectorAll('[data-warden]').forEach((el) => {
    el.onclick = () => startBattle('ladder', WARDENS[Number(el.dataset.warden)]);
  });
}

function renderPuzzles() {
  const solved = JSON.parse(localStorage.getItem('skyforge-puzzles') || '[]');
  app.innerHTML = `<div class="topbar"><span class="title">🧩 LETHAL PUZZLES</span>
      <span class="deck-info">${solved.length}/10 solved</span><span class="spacer"></span>
      <button class="btn ghost" id="back">← Title</button></div>
    <div class="grid">${PUZZLES.map((p, i) => `
      <button class="warden-card" data-puzzle="${i}">
        <h3>${i + 1}. ${esc(p.name)}</h3>
        <div class="sub">Enemy ♥ ${p.enemyLife} · one turn</div>
        <p>${esc(p.hint)}</p>
        ${solved.includes(p.id) ? '<span class="badge">✓ SOLVED</span>' : ''}
      </button>`).join('')}</div>`;
  document.getElementById('back').onclick = () => { ui.screen = 'title'; render(); };
  app.querySelectorAll('[data-puzzle]').forEach((el) => {
    el.onclick = () => startPuzzle(PUZZLES[Number(el.dataset.puzzle)]);
  });
}

function renderDraft() {
  const d = ui.draft;
  app.innerHTML = `<div class="topbar"><span class="title">🎴 DRAFT ARENA</span>
      <span class="deck-info">Pick ${d.picks.length + 1} of 15 · wins ${d.wins}</span>
      <span class="spacer"></span><button class="btn ghost" id="back">← Title</button></div>
    <div class="big-title">Choose a card</div>
    <p class="progress">Drafted so far: <b>${d.picks.length}</b> —
      ${d.picks.map((id) => esc(CARD_BY_ID[id].name)).join(', ') || 'nothing yet'}</p>
    <div class="draft-row">${d.choices.map((id, i) => cardHtml(CARD_BY_ID[id], { attrs: `data-pick="${i}"` })).join('')}</div>
    <p class="center" style="color:var(--dim)">Tip: draft one faction heavily — three of a kind forge a Colossus.</p>`;
  document.getElementById('back').onclick = () => { ui.screen = 'title'; render(); };
  app.querySelectorAll('[data-pick]').forEach((el) => {
    el.onclick = () => pickDraft(Number(el.dataset.pick));
  });
}

function renderRun() {
  const run = ui.run;
  const nodes = run.nodes.map((n, i) => {
    const icon = { battle: '⚔️', elite: '💀', shop: '🛒', rest: '🌙', boss: '👑' }[n.type];
    const state = i < run.node ? '✓ done' : i === run.node ? '▶ next' : 'locked';
    return `<button class="node-card" data-node="${i}" ${i !== run.node ? 'disabled style="opacity:.55"' : ''}>
      <div style="font-size:28px">${icon}</div><h3>Node ${i + 1}: ${n.type}</h3>
      <p style="color:var(--dim)">${state}${n.warden ? ` · ${esc(n.warden.name)} ♥${n.warden.life}` : ''}</p></button>`;
  }).join('');
  app.innerHTML = `<div class="topbar"><span class="title">🗺️ ROGUELIKE RUN</span>
      <span class="deck-info">♥ ${run.life} · gold ${run.gold} · node ${run.node + 1}/12</span>
      <span class="spacer"></span><button class="btn ghost" id="back">← Abandon</button></div>
    <div class="relic-row">${run.relics.map((id) => {
      const r = RELICS.find((x) => x.flag === id);
      return `<span class="relic-chip" title="${esc(r.text)}">✦ ${esc(r.name)}</span>`;
    }).join('') || '<span class="progress">No relics yet — win battles to earn them.</span>'}</div>
    <div class="grid">${nodes}</div>`;
  document.getElementById('back').onclick = () => { ui.screen = 'title'; render(); };
  app.querySelectorAll('[data-node]').forEach((el) => {
    el.onclick = () => enterNode(Number(el.dataset.node));
  });
}

function renderRelicChoice() {
  const run = ui.run;
  app.innerHTML = `<div class="big-title win">Victory! Choose a relic</div>
    <p class="progress">♥ ${run.life} · gold ${run.gold} · node ${run.node + 1}/12 cleared</p>
    <div class="draft-row">${run.relicChoices.map((r, i) => `
      <button class="mode-card" data-relic="${i}" style="width:250px">
        <div class="icon">✦</div><h2>${esc(r.name)}</h2><p>${esc(r.text)}</p>
        <div class="go">Take it →</div></button>`).join('')}</div>`;
  app.querySelectorAll('[data-relic]').forEach((el) => {
    el.onclick = () => {
      run.relics.push(run.relicChoices[Number(el.dataset.relic)].flag);
      sfx.fusion();
      advanceRun();
    };
  });
}

function renderShop() {
  const run = ui.run;
  app.innerHTML = `<div class="big-title">🛒 Sky Market</div>
    <p class="progress">♥ ${run.life} · gold <b>${run.gold}</b></p>
    <div class="draft-row">
      ${run.shopRelic ? `<button class="mode-card" id="buy-relic" style="width:250px">
        <div class="icon">✦</div><h2>${esc(run.shopRelic.name)}</h2>
        <p>${esc(run.shopRelic.text)}</p><div class="go">Buy — 80 gold</div></button>` : ''}
      <button class="mode-card" id="buy-heal" style="width:250px">
        <div class="icon">♥</div><h2>Forgefire Feast</h2><p>Heal 10 life.</p>
        <div class="go">Buy — 40 gold</div></button>
      <button class="mode-card" id="leave" style="width:250px">
        <div class="icon">→</div><h2>Move on</h2><p>Keep your gold for later nodes.</p>
        <div class="go">Leave shop</div></button>
    </div>`;
  const buyRelic = document.getElementById('buy-relic');
  if (buyRelic) buyRelic.onclick = () => {
    if (run.gold >= 80) { run.gold -= 80; run.relics.push(run.shopRelic.flag); run.shopRelic = null; sfx.fusion(); }
    else sfx.error();
    render();
  };
  document.getElementById('buy-heal').onclick = () => {
    if (run.gold >= 40) { run.gold -= 40; run.life += 10; sfx.turn(); } else sfx.error();
    render();
  };
  document.getElementById('leave').onclick = () => advanceRun();
}

function renderEnd() {
  const r = ui.result;
  const hero = CARDS.find((c) => c.id === 'ember-11');
  app.innerHTML = `<div style="height:30px"></div>
    <div class="big-title ${r.win ? 'win' : 'lose'}">${r.win ? '🏆 VICTORY!' : '💀 DEFEAT'}</div>
    <p class="tagline">${esc(r.text)}</p>
    <div class="draft-row"><div class="card legend" style="width:210px;cursor:default">
      <div class="art" style="height:150px">${cardArt({ ...hero, colossus: true })}</div>
      <div class="cname" style="font-size:16px">${r.win ? 'Colossus of Emberforge' : esc(hero.name)}</div>
      <div class="faction">Emberforge · legend</div>
      <div class="text">${r.win
        ? 'Three flames became one giant, and the sky islands remember its name.'
        : 'The forge cools… but three of a kind can always rise again.'}</div>
      <div class="stats"><span class="atk">⚔ ${r.win ? 16 : hero.atk}</span>
      <span class="hp">♥ ${r.win ? 19 : hero.hp}</span></div></div></div>
    <div class="controls">
      ${r.again ? `<button class="btn gold endturn" id="again">${esc(r.againLabel || 'Play again')}</button>` : ''}
      <button class="btn" id="home">Title screen</button>
    </div>`;
  document.getElementById('home').onclick = () => { ui.screen = 'title'; render(); };
  const again = document.getElementById('again');
  if (again) again.onclick = r.again;
}

function render() {
  if (ui.screen === 'title') renderTitle();
  else if (ui.screen === 'wardens') renderWardens();
  else if (ui.screen === 'puzzles') renderPuzzles();
  else if (ui.screen === 'draft') renderDraft();
  else if (ui.screen === 'run') renderRun();
  else if (ui.screen === 'relic') renderRelicChoice();
  else if (ui.screen === 'shop') renderShop();
  else if (ui.screen === 'battle') renderBattle();
  else if (ui.screen === 'end') renderEnd();
}

/* ----------------------------------------------------------------- battle */
function logLine(text) { ui.log.push(text); }

function startBattle(mode, warden, opts = {}) {
  ui.mode = mode; ui.warden = warden; ui.selected = null; ui.busy = false;
  ui.banner = ''; ui.log = []; ui.faceUpEnemy = false;
  ui.battle = newBattle({
    seed: opts.seed || seedNow(), warden,
    playerDeck: opts.playerDeck, playerLife: opts.playerLife,
    relics: opts.relics || [],
  });
  ui.screen = 'battle';
  logLine(`${warden.name}, ${warden.title}, blocks the sky-bridge. ${warden.text}`);
  render();
  sfx.turn();
}

function startPuzzle(puzzle) {
  ui.mode = 'puzzle'; ui.puzzle = puzzle; ui.selected = null; ui.busy = false;
  ui.banner = ''; ui.log = [`Puzzle: ${puzzle.name}. ${puzzle.hint}`];
  ui.battle = setupPuzzle(puzzle);
  ui.screen = 'battle';
  render();
}

async function selectCard(i) {
  if (ui.busy || ui.battle.winner) return;
  const card = CARD_BY_ID[ui.battle.player.hand[i]];
  if (!card) return;
  if (card.cost > ui.battle.player.energy) { sfx.error(); logLine(`Not enough energy for ${card.name}.`); render(); return; }
  if (card.type === 'spell') {
    ui.busy = true;
    const res = playCard(ui.battle, 'player', i, 1);
    ui.selected = null;
    render();
    if (res.ok) { sfx.spell(); await animateEvents(res.events); }
    ui.banner = ''; ui.busy = false;
    render();
    checkBattleEnd();
    return;
  }
  ui.selected = ui.selected === i ? null : i;
  sfx.click();
  render();
}

async function playSelected(lane) {
  if (ui.busy || ui.selected === null) return;
  ui.busy = true;
  const res = playCard(ui.battle, 'player', ui.selected, lane);
  ui.selected = null;
  if (!res.ok) { sfx.error(); logLine(res.reason); ui.busy = false; render(); return; }
  sfx.play();
  render();
  await animateEvents(res.events);
  ui.banner = ''; ui.busy = false;
  render();
  checkBattleEnd();
}

async function endTurn() {
  if (ui.busy || ui.battle.winner) return;
  ui.busy = true; ui.selected = null;
  const s = ui.battle;
  render();
  const events = resolveCombat(s, 'player');
  await animateEvents(events);
  render();
  if (checkBattleEnd()) { ui.busy = false; return; }
  if (ui.mode === 'puzzle') {
    ui.busy = false;
    ui.result = {
      win: false,
      text: `The warden survives at ♥ ${s.enemy.life}. Re-read the board — the lethal line is there.`,
      again: () => startPuzzle(ui.puzzle), againLabel: 'Retry puzzle',
    };
    ui.screen = 'end'; sfx.defeat(); render();
    return;
  }
  ui.banner = `${s.enemy.warden?.name || 'Enemy'} takes their turn…`;
  render();
  await sleep(450);
  startTurn(s, 'enemy');
  const aiEvents = aiTakeTurn(s);
  render();
  await animateEvents(aiEvents);
  render();
  if (checkBattleEnd()) { ui.busy = false; return; }
  const roundEvents = endRound(s);
  startTurn(s, 'player');
  ui.banner = `Turn ${s.turn} — terrain shifts!`;
  render();
  await animateEvents(roundEvents);
  await sleep(320);
  ui.banner = ''; ui.busy = false;
  sfx.turn();
  render();
  checkBattleEnd();
}

function checkBattleEnd() {
  const s = ui.battle;
  if (!s.winner) return false;
  const win = s.winner === 'player';
  if (win) sfx.victory(); else sfx.defeat();
  if (ui.mode === 'ladder') {
    if (win) {
      const defeated = JSON.parse(localStorage.getItem('skyforge-defeated') || '[]');
      if (!defeated.includes(ui.warden.id)) defeated.push(ui.warden.id);
      localStorage.setItem('skyforge-defeated', JSON.stringify(defeated));
    }
    const idx = WARDENS.findIndex((w) => w.id === ui.warden.id);
    ui.result = {
      win,
      text: win
        ? `${ui.warden.name} yields the sky-bridge. Ladder progress saved.`
        : `${ui.warden.name} holds the bridge. Fuse earlier, strike harder.`,
      again: win && idx < WARDENS.length - 1
        ? () => startBattle('ladder', WARDENS[idx + 1])
        : () => startBattle('ladder', ui.warden),
      againLabel: win && idx < WARDENS.length - 1 ? `Next: ${WARDENS[idx + 1].name}` : 'Rematch',
    };
    ui.screen = 'end'; render();
  } else if (ui.mode === 'puzzle') {
    if (win) {
      const solved = JSON.parse(localStorage.getItem('skyforge-puzzles') || '[]');
      if (!solved.includes(ui.puzzle.id)) solved.push(ui.puzzle.id);
      localStorage.setItem('skyforge-puzzles', JSON.stringify(solved));
    }
    const idx = PUZZLES.findIndex((p) => p.id === ui.puzzle.id);
    ui.result = {
      win,
      text: win ? `Puzzle solved: ${ui.puzzle.name}. The lethal line was yours.`
        : 'So close — the warden still stands.',
      again: win && idx < PUZZLES.length - 1
        ? () => startPuzzle(PUZZLES[idx + 1]) : () => startPuzzle(ui.puzzle),
      againLabel: win && idx < PUZZLES.length - 1 ? 'Next puzzle' : 'Retry puzzle',
    };
    ui.screen = 'end'; render();
  } else if (ui.mode === 'draft') {
    if (win) {
      ui.draft.wins += 1;
      ui.result = {
        win: true,
        text: `Draft win #${ui.draft.wins}! The next warden is stronger.`,
        again: () => draftBattle(), againLabel: 'Next draft battle',
      };
    } else {
      ui.result = {
        win: false,
        text: `Draft run ends at ${ui.draft.wins} win${ui.draft.wins === 1 ? '' : 's'}. Forge a new fifteen.`,
        again: () => startDraft(), againLabel: 'New draft',
      };
    }
    ui.screen = 'end'; render();
  } else if (ui.mode === 'roguelike') {
    const run = ui.run;
    if (win) {
      run.life = Math.max(1, s.player.life);
      if (run.relics.includes('healWin')) run.life += 3;
      run.gold += 60 + (run.relics.includes('gold40') ? 40 : 0)
        + (run.nodes[run.node].type === 'elite' ? 50 : 0);
      if (run.node >= 11) {
        ui.result = {
          win: true,
          text: `The final boss falls! Run complete with ${run.relics.length} relics and ♥ ${run.life} to spare.`,
          again: () => startRun(), againLabel: 'New run',
        };
        ui.screen = 'end'; render();
      } else {
        const owned = new Set(run.relics);
        run.relicChoices = shuffle(RELICS.filter((r) => !owned.has(r.flag) && !owned.has(r.id)),
          makeRng(seedNow())).slice(0, 3);
        ui.screen = 'relic'; render();
      }
    } else {
      ui.result = {
        win: false,
        text: `The run ends at node ${run.node + 1} with ${run.relics.length} relics. The sky keeps your Colossi.`,
        again: () => startRun(), againLabel: 'New run',
      };
      ui.screen = 'end'; render();
    }
  }
  return true;
}

/* ------------------------------------------------------------------ draft */
function startDraft() {
  ui.draft = { picks: [], choices: [], wins: 0, rng: makeRng(seedNow()) };
  ui.draft.choices = draftChoices();
  ui.screen = 'draft';
  render();
}

function draftChoices() {
  const rng = ui.draft.rng;
  const pool = shuffle(CARDS.map((c) => c.id), rng);
  return pool.slice(0, 3);
}

function pickDraft(i) {
  sfx.play();
  ui.draft.picks.push(ui.draft.choices[i]);
  if (ui.draft.picks.length >= 15) { draftBattle(); return; }
  ui.draft.choices = draftChoices();
  render();
}

function draftBattle() {
  const warden = WARDENS[Math.min(WARDENS.length - 1, ui.draft.wins + 2)];
  const deck = shuffle([...ui.draft.picks, ...ui.draft.picks], makeRng(seedNow()));
  startBattle('draft', warden, { playerDeck: deck });
}

/* -------------------------------------------------------------- roguelike */
function startRun() {
  const rng = makeRng(seedNow());
  const types = ['battle', 'battle', 'shop', 'battle', 'elite', 'rest',
    'battle', 'shop', 'elite', 'battle', 'rest', 'boss'];
  const nodes = types.map((type, i) => ({
    type,
    warden: type === 'shop' || type === 'rest' ? null
      : WARDENS[Math.min(WARDENS.length - 1, i + (type === 'elite' ? 2 : 0))],
  }));
  ui.run = { node: 0, life: 30, gold: 60, relics: [], nodes, rng };
  ui.screen = 'run';
  render();
}

function enterNode(i) {
  const run = ui.run;
  const node = run.nodes[i];
  if (node.type === 'shop') {
    const owned = new Set(run.relics);
    const available = RELICS.filter((r) => !owned.has(r.flag));
    run.shopRelic = available.length
      ? available[Math.floor(Math.random() * available.length)] : null;
    ui.screen = 'shop'; render();
    return;
  }
  if (node.type === 'rest') {
    run.life += 10;
    sfx.turn();
    advanceRun();
    return;
  }
  const relicFlags = [...run.relics];
  const rng = makeRng(seedNow());
  const factions = shuffle(['ember', 'frost', 'storm', 'verdant', 'void', 'tide', 'bone', 'gilded'], rng);
  startBattle('roguelike', node.warden, {
    playerLife: run.life, relics: relicFlags,
    playerDeck: factionDeck(factions.slice(0, 2), rng),
  });
}

function advanceRun() {
  ui.run.node += 1;
  if (ui.run.node >= 12) {
    ui.result = { win: true, text: 'Run complete — the sky islands are yours.',
      again: () => startRun(), againLabel: 'New run' };
    ui.screen = 'end';
  } else {
    ui.screen = 'run';
  }
  render();
}

/* ------------------------------------------------------------------ input */
addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { setMuted(!isMuted()); render(); return; }
  if (ui.screen !== 'battle' || ui.busy) return;
  if (e.key === ' ') { e.preventDefault(); endTurn(); }
  else if (/^[1-9]$/.test(e.key)) selectCard(Number(e.key) - 1);
  else if ('asd'.includes(e.key.toLowerCase())) playSelected('asd'.indexOf(e.key.toLowerCase()));
  else if (e.key === 'Escape') { ui.selected = null; render(); }
});

/* ------------------------------------------------------------ screenshots */
if (shot === 'cover') {
  ui.mode = 'ladder';
  ui.battle = demoCoverState();
  ui.faceUpEnemy = true;
  ui.banner = ui.battle.coverBanner;
  ui.log = ['Turn 7 — the Colossus of Emberforge strikes lane 2 for 16!',
    'Nyxara threatens Eclipse Herald. Terrain shifts next round.'];
  ui.screen = 'battle';
  render();
  requestAnimationFrame(() => {
    for (const f of ui.battle.coverFloats) {
      const laneEl = document.querySelector(
        `[data-lane="${f.lane}"] .lane-side${f.side === 'enemy' ? '.enemy' : ':not(.enemy)'}`);
      const target = laneEl?.querySelector('.creature.colossus') || laneEl?.querySelector('.creature') || laneEl;
      const r = (target || laneEl).getBoundingClientRect();
      const d = document.createElement('div');
      d.className = `float-dmg ${f.big ? 'big' : ''}`;
      d.textContent = f.text;
      d.style.left = `${r.left + r.width / 2}px`;
      d.style.top = `${r.top + 10}px`;
      d.style.animation = 'none';
      d.style.opacity = '1';
      fx.appendChild(d);
    }
  });
} else if (shot === 'title') {
  ui.screen = 'title'; render();
} else if (shot === 'draft') {
  ui.draft = { picks: ['ember-10', 'ember-6', 'storm-5', 'ember-3', 'verdant-7'],
    choices: ['ember-11', 'void-10', 'gilded-9'], wins: 2, rng: makeRng(5) };
  ui.screen = 'draft'; render();
} else if (shot === 'end') {
  ui.result = { win: true, text: 'Midas Prime yields the sky-bridge. Ladder complete: 12/12 wardens defeated.' };
  ui.screen = 'end'; render();
} else {
  render();
}
