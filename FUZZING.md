# Testing the town

Run `npm run fuzz` for both checks. Run `npm test` for regression tests including deliberately invalid states.

## Level routes

`npm run fuzz:town -- --seed 4187 --runs 1000 --steps 32` plays 30 complete routes, then 1,000 variations. The routes combine two drives, three honey scents and five ways to transport the cake. Each continues into Silver Junction. Six finish by tinting the cinema slide with dye from a press placed on the nightstand. The others cover the loop back to the station, Lighthouse Pier, Gull Rock and the voyage to the ship. The off-platform checks require the matching slide and a return trip from both intermediate stops. Additional controller tests cover the other joins, including HONEY CAKE as both scent and transport. Mutations skip, repeat, reorder or insert inputs. Random walks start at spawn or after a real route prefix. Steps controls the random walk length. Milestones include the baselines.

The runner uses TownSession, skips dialogue and advances time in 100 ms ticks. It checks inventory conservation, location, production and delivery after actions. An unfinished random walk is expected. This cannot prove every reachable position is solvable or test browser gestures and animation.

A failure exits nonzero. Each finding includes an input trace. For non-baseline errors the runner tries to shorten it while preserving the error code. Replay the first finding with the same game revision.

```sh
node tools/town-fuzz.js --seed 4187 --runs 1000 --steps 32 --json > report.json
node -e 'console.log(JSON.stringify(require("./report.json").findings[0].trace))' > trace.json
node tools/town-fuzz.js --replay trace.json
```

Replay accepts partial routes. For a baseline failure also check whether the reported progress includes ending.

Scripts may name an inventory word when it is unique. Recorded traces bind the item ID, spelling and any photographic subject. Replay skips a stale reference even when another item shares its spelling. Use fixture names or tile numbers to distinguish duplicate objects on the ground.

## Recovery after a detour

The password checks can show that a load preserved the state. This check also requires a way to finish from that state. It runs locally and uses no browser storage.

```sh
npm run audit:recovery
npm run audit:recovery -- --replay .local-audit/recovery/latest.json
npm run audit:recovery -- village6 ship visits
npm run audit:recovery -- --all
```

The default runs `village0`, `ship` and `voyage`. The full sweep takes several minutes. It includes `village0` through `village29` ending at the wedding, `ship` through Silver Junction to the ship, and all 28 Venice routes ending at the chapter finale. Use `--output PATH` to keep a report separately. The default report is replaced on each run.

At stops along each route the runner loads a password and tries alternative inventory edits, including splitting a word and spending a piece on another recipe. It also tries drops and detachment in the first two chapters and splitting objects in place in Venice. Use `--single` to omit the second craft. Only changes visible in the pack enter the search. Repeated combinations of room, pack and detour are sampled once per route. A different story state with the same pack may behave differently.

The runner reloads each changed game without undo history and tries the original remaining inputs. If they fail, it searches for a short repair, then plays the repair and remaining route continuously from that same password. Only the engine reaching the ending counts. The counts in each row start with zero repairs and continue through the search depth. The default is two. Use `--depth 0` to test only the remaining route, or retry a report with `--depth 3`.

The report keeps one verified example per repair length per route and every inconclusive case. Each has the route name, number of completed steps, starting password, detour and resulting password. Replay checks that the original route and detour still yield those passwords. For a verified example it executes the recorded solution. For an unresolved case it searches again. The reported blocked step is where the original continuation first failed, which may be well after the detour.

An inconclusive run exits nonzero. Inspect the password in the game before calling it a softlock. The search favours restoring missing inventory, opening newly built words and retrieving parts at the scene. It does not explore arbitrary travel, all possible uses of every item, UI hit areas or every ordering of story events. A verified route proves one way out of that particular situation. It says nothing about whether a player can discover it.

## Words

`npm run fuzz:words` tries ordered pairs that can coexist given the town supply and prints example derivations. The pool abstracts away walking and physical placement. Use `-- --general` to also scan the wider lexicon without supply constraints, or `-- BUTTERFLY FISH` to try a custom pool.

The town search groups inventories by production phase. It tracks the source pieces consumed by each spelling and counts disjoint partitions. Identical spellings reached in different orders count once. The controller checks both split histories separately. Custom inputs and repeated sources use bounded enumeration.

The scanner uses local system dictionaries when available. Specify `--dict PATH` once per newline-separated word list for reproducible comparisons. Use `--json` for structured output. Review rejected spellings, reverse-order matches and changed splits by hand. A dictionary may contain names, obsolete spellings or highly specialized terms. A match never adds a recipe.

## Action contract

Run `npm run audit:outcomes` to enumerate every offered action for portable town words at fresh fixtures and all distinct ordered inventory pairs. Each result gets its own fresh state. The audit fails on a rejected commit or a preview that changes ownership. It is also part of `npm test`. This is a synthetic compatibility check. It ignores walking, so use the route fuzzer for reachability and timed events.
