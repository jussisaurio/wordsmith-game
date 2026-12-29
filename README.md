# Wordsmith · For Better or Batter

[Play on GitHub Pages](https://jussisaurio.github.io/wordsmith-game/)

Pip gets married today. You promised to bring the cake.

Walk through town, pick up words and change what they mean. Tap to take, drag to combine or place, and hold to split. You can also select a word and tap a target.

Open **Words** with C to see your discoveries. Each chapter has its own word list. Discoveries stay in this browser across restarts. The puzzle starts fresh.

## Development

Use Node.js 22.12 or newer and Python 3 for the local playtest server.

```sh
npm ci
npm start
```

The public playtest ends after Silver Junction. Add `?venice=1` to play through into Venice. The ship and Venice preview links below also enable it.

Open [the town](http://127.0.0.1:4187/). The local server disables caching. Start at [Silver Junction](http://127.0.0.1:4187/?state=station), take [the ship to Venice](http://127.0.0.1:4187/?state=ship) or go straight to [Venice](http://127.0.0.1:4187/?state=venice). Other checkpoints include `darkroom`, `cinema`, `colour` and `lighthouse`. See [the story treatment](STORY.md) for spoilers and open design questions.

## Music room

Open [the local studio](http://127.0.0.1:4187/studio/) after `npm start`. The default piece is Before the Last Ferry. Choose Peaceful Village to compare its rough transcription with the original MP3 during playback. Pick a track and click a note to change it. Click an empty time slot to insert a note, or the bar ruler to seek. Save JSON downloads the editable score. Export WAV renders the audible tracks. Export MIDI keeps separate tracks for editing in a sequencer. It uses approximate General MIDI instruments and scales note velocity by gain. The editor stays local. The six playable scores are available in the Sound Room.

Open the [Sound Room](https://jussisaurio.github.io/wordsmith-game/?listen=1) or its [local version](http://127.0.0.1:4187/?listen=1) to listen, solo instruments, play the keyboard and save a WAV or MIDI. Select Peaceful Village and switch between the arrangement and the original while playing. The MP3 loads only on request.

Try [the synthesized village soundtrack](http://127.0.0.1:4187/?score=1) for the edited transcription of Peaceful Village or [Before the Last Ferry](http://127.0.0.1:4187/?score=ferry) for an original waltz. Each uses the same editable score and patches as the music room. It renders once in a worker on the first gesture. The village recording stays unloaded in this mode. The normal link still plays the recording. The wedding, station and Venice keep their existing cues.

Run `npm run build:score` for a standalone release in `.local-audit/score-build/` with no recorded music. Run `npm run audit:music` to check pitch, velocity response, loop seams, stereo balance and headroom. It cannot judge the music itself.

Each score contains up to 12 monophonic lanes. A note is `[start step, MIDI pitch, length in steps, velocity]` with an optional initial pitch offset in cents for a scoop on chip, FM and sustained instruments. Use multiple kit lanes for simultaneous hits. Pan runs from -1 to 1, echo send from 0 to 1. Echo repeats are timed from the initial tempo. Optional `tempo` entries are `[step, new BPM]` and apply to sustained notes as well as attacks. MIDI uses channel 10 for percussion and pitch-wheel messages for scoops. The audio export preserves the synth timbres, effects and stereo mix.

To make another draft from a steady-tempo recording, install FFmpeg and Python with NumPy. Rendering an existing score only needs Node. These examples write new files to the ignored local workspace.

```sh
mkdir -p .local-audit
node tools/score.js convert music/peaceful-village.mp3 .local-audit/village.json --meter 3 --division 4 --ensemble
node tools/score.js render .local-audit/village.json .local-audit/village.wav
node tools/score.js midi .local-audit/village.json .local-audit/village.mid
python3 tools/transcribe_test.py
```

For tempo changes, use `--grid anchors.json` instead of estimating one BPM. Supply increasing pairs of grid steps and times in seconds, starting at zero and ending at a whole bar. For example, `[[0,0],[16,2],[32,5]]` at division 4 in 4/4 gives a bar at 120 BPM followed by a bar at 80. The converter samples pitches against that grid without resampling the recording. It produces a draft. The bundled Peaceful Village also has manual edits to articulation, instrumentation and melody.

Without a tempo or grid the converter assumes a whole number of bars and estimates 60–160 BPM from repeated attacks. For an untrimmed piece or a half-time result, supply `--bpm` explicitly. The default mode estimates bass, accompaniment, lead and plucked attacks. The ensemble and grid modes allow up to twelve overlapping voices. Check jumps and overtones by ear. Each track holds one note at a time. Notes are arrays of start step, MIDI pitch, length in steps and velocity. Division counts steps per quarter note. Meter counts quarters per bar.

## Testing and design

`npm run verify` runs the pull request checks locally, including unit tests, puzzle and interaction checks, module boundaries, save replay, a short room render comparison and the production build. It never deploys. The longer audits below are separate.

- `npm test` runs the engine, controller, rendering and route tests.
- `npm run audit` checks advertised interaction outcomes.
- `npm run audit:saves` restores each saveable step on all 59 routes, compares progress, inventory, discoveries and machinery, then plays the remaining moves to the ending. Pass route names for a subset, for example `npm run audit:saves -- village0 ship hand`.
- Before changing save data, run `npm run audit:saves -- --save .local-audit/before.json` in a checkout with a local audit directory. After the change use `npm run audit:saves -- --compare .local-audit/before.json` to test the original passwords and inputs. Use a fresh filename. Intentional migrations can change recorded facts and need individual review. These checks cover scripted positions, excluding pending choices and transient Undo history.
- `npm run audit:recovery` tests whether a player can finish after crafting, dropping or detaching items and reloading. See [recovery checks](FUZZING.md#recovery-after-a-detour) for all 59 routes, replay and coverage limits.
- `npm run audit:modules` reports missing modules, cycles, unused imports, orphan files and unnecessary exports. It rejects view or audio imports reachable from gameplay logic. The name checks are advisory. Namespace imports and dynamic imports can hide unused exports.
- `npm run audit:interactions` checks boundaries between the game and UI.
- `npm run fuzz` explores reachable word combinations and mutates complete playthroughs. See [FUZZING.md](FUZZING.md).
- `npm run audit:combinations` refreshes the journal catalog and generates a local spoiler guide in `combinations.html` and `TOWN_COMBINATIONS.md`.

## Publication

Pushes to main run the tests and deploy the Vite build to GitHub Pages. The Pages artifact includes the game and its Sound Room. Vite hashes the game, dictionary, styles and soundtrack separately. The entry point is `index.html`. Relative URLs allow hosting under a project path.

The [vocabulary](lexicon/README.md) includes data from Princeton WordNet 3.0. Its license and copyright notice are included in [the dictionary](lexicon/wordnet.js) and preserved in the production bundle. The background track is “Peaceful Village”, created with Suno.

## Sharing a playtest

Use the key in Wordsmith to copy a password or a link. On the Wordsmith title screen choose **Password** and paste either. For a fresh staged run enter `WEDDING`, `STATION`, `HOTEL` (Ned) or `BAR` (Nell). Password controls are unavailable as the Swordsmith.

For Venice, send the link and open it directly. It includes `?venice=1`. A bare Venice password works only in a preview session. Venice tracks discoveries separately in this browser.

Passwords snapshot the world, pack, conversation history and word discoveries. Finish a conversation before sharing. They don't resume the current speech page, gesture or animation. Named checkpoints use a temporary journal. Loading a password or link merges the current chapter’s discoveries into your browser’s journal, even when the saved run began at a checkpoint.

W3 saves each machine’s progress separately and keeps photographic subjects inside crafted words. Published W1 and W2 passwords still load. If scenery or a new pickup displaces a floor drop, the game looks for nearby free space. Removing a room in use, changing puzzle rules or leaving no space for displaced items can still make a save incompatible. The link carries the password after the # and needs no server storage.

## Local playtest tools

Run `npm run lab` and open the [playtest desk](http://127.0.0.1:4197/lab/). Port 4197 keeps the lab's game storage separate from the usual port 4187. Stick to that link when recording. These tools stay out of Pages.

- **Start recording** opens a game in the desk. **Bookmark** flags a moment. **Stop & review** opens a searchable timeline of game frames, dialogue, pack changes and gameplay inputs. Use **Export JSON** before closing the tab, then **Open recording** to review it later.
- Recordings are local, in memory, up to 5,000 frames or roughly 96 MiB. The recorder samples the native canvas around actions and during films. It excludes audio, desktop content and password fields. A reload ends the run. Review plays the captured pictures with long pauses shortened. It never executes imported inputs.
- `npm run review:dialogue -- build` then `npm run review:recordings` creates samples in `.local-audit/recordings/`. **Watch ship arrival** opens one directly.

Run `npm run review:routes` for the [route atlas](http://127.0.0.1:4197/lab/routes.html). Search by item and select a step to see the pack, changed items and a link into that position when it can be saved. Lines trace individual items between actions. **Can omit** means the same script still finished with that single step removed. A failed replay only tells you where the remaining inputs stopped working. The atlas contains puzzle spoilers.

After generating routes, open [Screen checks](http://127.0.0.1:4197/lab/layout.html). Run the comparison and select any screen size to try the corresponding save. The checks look for page overflow in either direction, unreachable inventory rows, board movement, blocked tile centers, incorrect inventory counts and fractional enlargement. The pickup column counts simulated additions of the saved word buttons to a copy of the layout. Each step checks the earlier words for movement. The frames use the browser’s actual pixel density and pointer type. A phone-sized frame on a laptop still uses the laptop’s input device.

## Reviewing the adventure

- `npm run audit:dialogue -- nell` prints playable exchange transcripts. See [the review prompt](DIALOGUE_REVIEW.md). Use `-- --check` for structural checks.
- `npm run audit:voyages` drives all 24 Venice crossings and four alternate walks through the UI and checks the captured frames. This takes several minutes. Limit it to one route with `npm run audit:voyages -- voyage3`. Add `--paint` after the separator to compare every captured PNG against a second run with intermediate paints enabled. Use `npm run audit:voyages -- --fps 60 --paint voyage3` to run a route at 60 Hz. Add `--uneven` at 60 Hz or above to drop frames in a repeatable pattern while preserving input deadlines. The default simulator advances at 10 Hz. The full paint run at high frame rates is much slower. Failed runs keep their screenshots in `.local-audit/voyages`.
- `npm run audit:crossings -- --save before` records Venice interactions from 24 routes. Run `npm run audit:crossings -- --compare before` after a refactor to find changes and get replay passwords. Use a fresh name for each baseline. An unchanged outcome can still be bad design.
- `npm run audit:roles` attempts to skip individual rooms and interactions across three Village/Junction paths and the 24 Venice crossings. In Venice the report distinguishes player actions, scripted appearances and residents encountered on the four optional walks. A successful bypass is a reason to assess the story or clue value. A failed bypass only applies to the tested paths.

To probe Venice saves, try `node tools/venice-fuzz.js --seed 73186 --runs 200 --steps 60 > .local-audit/run.json` after creating `.local-audit`. Each detour starts from a real route state and mixes interactions with travel, floor drops, word edits and undo. Every step checks a password round trip. The `resumed` count covers inputs also repeated after reloading to check the resulting state and dialogue. Undo history and open choices belong to the live session, so only their resulting saves are checked. Replay reported failures with `npm run fuzz:venice -- --replay .local-audit/run.json`.

## Reviewing the art

- `npm run audit:rooms` compares a clean render with drawing over the last room and checks for changes to saved state. To sample a full minute per room, run `npm run audit:rooms -- --frames 3600 --fps 60`. PNGs go in `.local-audit/rooms`.
- Before changing art, run `npm run audit:rooms -- --save motion --frames 12 --fps 4` with a fresh name. Run `npm run audit:rooms -- --compare motion` after the edit. The comparison reuses the sample times, exits nonzero for any change and prints a link to a local HTML viewer. Drag the divider to compare pixels or step through the frames. Use short runs for saved baselines since each distinct image takes disk space.
- `npm run review:placements` builds [street and object comparisons](http://127.0.0.1:4187/.local-audit/placements/) with pickup locations, empty fixtures and installed states.
- `npm run review:clips` renders sampled rooms with each live canvas clip removed in turn. Open the [comparisons](http://127.0.0.1:4197/.local-audit/clips/) to check for hard edges in open space. Cached backgrounds and masking by later drawing need separate inspection. Intentional windows and underwater occlusion are included.
- `npm run review:motion` compares consecutive idle frames at 30 Hz over 32 seconds. Open the [motion report](http://127.0.0.1:4197/.local-audit/motion/) to inspect sudden appearances, disappearances or other large jumps. The threshold is a review aid and can flag intentional effects. Both checks accept room names, for example `npm run review:motion -- venice-quay venice-market`.
- `npm run review:sprites` builds a [local inventory gallery](http://127.0.0.1:4187/.local-audit/sprites/) with searchable base words and single modifiers. Use `npm run review:sprites -- --all` to scan stacked modifiers too. This covers one spelling per modifier set in the synthetic vocabulary, including combinations that may be impossible to own simultaneously. It checks the static icon at both sizes without cargo or other state variants. The audit redraws on a padded surface and fails for blank images or painted pixels outside the inventory tile. The gallery can filter for overflow. Content clipped inside an intermediate canvas can still escape detection.
- **Compact matches only** finds different nouns that become identical at 16 pixels. **Matches outside synonyms** excludes known Venice synonym pairs. Unrecognized matches in deeper stacks get their own gallery entries. Intentional matches are possible. Blanks fail the command. The full set of matches and a pixel digest are in `report.json`.

## Editing dialogue

Run `npm run editor` and open [the local editor](http://127.0.0.1:4196/editor/). Search by speaker, scene, item or phrase. Select a line to preview it beside the cast notes. State-dependent replies are labelled by condition. A line used on several routes is edited once. Use **Revert** for a line or **Save changes** (⌘S / Ctrl+S) for the full draft. Reload the local game to play the result.

Choose a conversation from the dropdown or use **Previous** and **Next** to browse. Click a speaker above the conversation to jump to their next turn. Use the speaker menu beside a portrait to change who talks. Choose a speaker beside **+ Add turn** and click the button to insert a reply. **Remove** deletes a turn. An original turn can be restored, and at least one turn remains in each conversation. **Revert** restores the original beat and its replies to the last save. **Undo** and **Redo** revisit edits across conversations, including inserted replies and removed turns. A merge with another tab clears undo history.

Run `npm run review:dialogue -- build` to add captured scenes to the editor. On lines with matching coverage, expand **In-game context** and use **Before** to see how the scene began. The panel hides if the script changes. Rebuild and reopen the editor to see new captures.

The editor stores edits in `dialogue.json`. An expanded beat has `text`, an optional `speaker` override and optional `after` pairs of speaker ID and text. The original beat stays in place for timing, conditions and handoffs. Replies hold the same scene. Asides and the baker’s substitution line are text-only. First meetings show one starting state. Other conditions can change which fragments play together. Keep the baker’s `{ingredients}` placeholder. For new scenes, update the matching structure in `dialogue-shape.json` as well. A 1 marks a text field, a speaker string is fixed, and the ingredients marker requires exactly one substitution. The game, editor and build check the same format. Independent edits in other tabs merge on save. Conflicting edits to the same beat are refused. The write endpoint runs only on the local editor server.

Run `npm run audit:dialogue` and `npm test` after edits. Some narrative tests check specific wording. Check longer lines in the game for fit and reading time.
