# SKYFORGE COLOSSI

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Gyokuen01/skyforge-colossi/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Gyokuen01/skyforge-colossi/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**120 cards · 20 keywords · 12 wardens · 4 modes — fuse three creatures of one
faction into a board-shaking COLOSSUS.**

A complete, original card game that plays offline in a desktop browser from its
own static files. No network requests, no external assets: every card's art is
seeded procedural SVG, every sound is synthesized with WebAudio.

## The signature mechanic: FUSION

Play creatures into three floating lanes. The moment your board holds **three
creatures of the same faction** (Titanborn counts as two), they merge into one
**Colossus** — combined Attack and Health, every keyword unioned, giant art —
and it strikes immediately. Building toward a fusion while your opponent races
to shatter, freeze or out-tempo the pieces is the heart of every match.

## Content (all numbers literal, verified by tests)

- **120 unique cards** — 8 factions × 15 (96 creatures + 24 spells), 16 legends
- **20 implemented keywords** — Guard, Swift, Venom, Lifesteal, Shield, Rage,
  Thorns, Flying, Pierce, Burn, Frost, Surge, Rally, Drain, Shatter, Growth,
  Revive, Titanborn, Ward, Echo — every one appears on real cards and works
  in the engine
- **12 wardens** with rule-bending passives (burn aura, armor, extra draw,
  starting Golden Colossus, …)
- **4 modes** — Warden Ladder (12 bosses), Draft Arena (pick 15 of 120,
  escalating wins), Roguelike Run (12-node map, 16 relics, shops, elites,
  boss), Lethal Puzzles (10 preset one-turn boards)
- **6 rotating lane terrains** — Volcano, Frostfield, Stormspire, Verdant
  Hollow, Void Rift, Skyforge — shifting every round
- Readable enemy intent, combat animation (lunges, damage floats, fusion
  burst, screen shake), procedural audio, keyboard + mouse

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts          # http://localhost:8077/
```

Keys: `1–9` select card · `A/S/D` play to lane · `Space` end turn · `M` mute.

## Structure

- `game/` — the playable game (`index.html`, `styles.css`, `src/*.js`:
  `cards.js` pool/wardens/relics/puzzles, `engine.js` deterministic battle
  engine, `art.js` seeded SVG art, `audio.js` synth, `main.js` UI)
- `main.ts` — hand-in entry: copies `game/` + `screenshots/` to the output
  directory and writes the dossier (byte-identical across runs)
- `serve.ts` — tiny stdlib static server for local play
- `shots.json` + `screenshots/` — cover (Colossus mid-clash), title, draft,
  victory — real renders of the game's own code
- `vendor/makefun-game.ts` — kit vendor file, copied unchanged

Engine verification: 120-match greedy simulation across all 12 wardens
completes with no stuck games and hundreds of fusions; all 10 puzzles are
brute-force verified solvable.

## License

MIT — see `LICENSE`.
