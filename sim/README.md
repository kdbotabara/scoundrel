# Scoundrel engine: simulator, tuning, and build

The auto-mode engine in `../index.html` is generated from the files here. Edit these, never the generated block.

| File | What it is |
|---|---|
| `core.js` | Headless rules, identical to the game (checked by `xcheck.js`) |
| `policies.js` | Fast "instinct": scores each way to finish a room with weighted features |
| `engine.js` | Monte Carlo engine: samples the unseen deck, plays futures out with the instinct |
| `tuned.json` | Instinct weights (`mu`), found by `tune.js` |
| `engine-config.json` | `budget` (playouts per decision, background thread), `fallbackBudget` (main thread), `topK` (plans kept) |

## Retune

1. Change weights/features/settings, e.g. `node tune.js 40 32 6000` (writes `tuned2.json` with the richer features; copy what you want into `tuned.json`).
2. Compare on identical deals: `node cmp.js 1000 '[{"kind":"mc","budget":1600,"topK":4}]'` (add `5e7 eq` for the equal-kill house rule).
3. `node build.js` writes the engine into `index.html`.
4. `node xcheck.js && node test_build.js` confirm the rules still match and the embedded engine plays exactly like the simulator.

## Results at build time (standard rules)

| Strategy | Win rate |
|---|---|
| Random / simple greedy | 0% |
| Tuned instinct (one room ahead) | 6.0% |
| Engine, 400 playouts | 48% |
| Engine, 1,600 playouts, top 4 plans | 56.5% |
| Engine, 4,000 playouts, top 4 plans | 56.4% |
| Engine with equal-kill house rule | 72.4% |

Honesty check (400 playouts): no memory of the bottom 43.9%, honest 47.7%, oracle that knows the order 65.3%.

## Endgame solver (live in the game)
`engine-config.json`: `"endgame":10` means once 10 or fewer cards are left in the deck (rooms start at 13, 10, 7, 4, 1),
auto mode stops sampling and solves the rest (`endgame.js`), averaging over every possible order of the unknown cards.
Two passes: `solveExact` (up to `egCap` states), then the near-exact `solveApprox` (up to `egCap2`), which treats
future rooms drawn while unknown cards remain as unordered sets; if both give up, the engine samples as before.
`fallbackEndgame` (8) is used by the main-thread fallback so the page never stalls long.
Measured (1,000 paired deals, budget 400): solver at 8 -> 55.2%, at 10 -> 58.0% (+2.8 +/- 1.0; 28 extra wins, 0 losses).
Speed at 10 cards in Chromium: median 0.15 s, worst seen 2.4 s. 13 cards is still too slow (many positions exceed 2M states).
Tools: `egab.js N budget a b [cap2]` compares two thresholds on the same deals; `endgame_v1.js` is the original exact solver.

## NEAT results
`neat.js` (state in `neat_state.json`, log in `neat.log`) evolved the instinct network for 55 generations.
Final judging (`final.js`, 2,000 fresh deals at full strength): no agent beat the current AI beyond the margin
of error (best +1.5 +/- 2.5 pts), so the game keeps the hand-tuned instinct (`tuned.json`). To ship an evolved net,
add `"net": <genome>` to the engine config and rebuild.
