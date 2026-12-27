# Wordsmith · For Better or Batter

[Play on GitHub Pages](https://jussisaurio.github.io/wordsmith-game/)

Pip gets married today. You promised to bring the cake.

Walk through town, pick up words and change what they mean. Tap to take, drag to combine or place, and hold to split. You can also select a word and tap a target.

Open **Words** with C to see your discoveries. The word list expands when you reach Silver Junction. Discoveries stay in this browser across restarts. The puzzle starts fresh.

## Development

Use Node.js 22.12 or newer and Python 3 for the local playtest server.

```sh
npm ci
npm start
```

Open [the town](http://127.0.0.1:4187/). The local server disables caching. To start at [Silver Junction](http://127.0.0.1:4187/?state=station), use `?state=station`. Story checkpoints include `darkroom`, `station`, `cinema`, `colour`, `lighthouse` and `ship`. See [the story treatment](STORY.md) for spoilers and open design questions. Checkpoints replay player actions and leave saved discoveries alone. To test the production build, run `npm run build` then `npm run preview`.

## Testing and design

- `npm test` runs the engine, controller, rendering and route tests.
- `npm run audit` checks advertised interaction outcomes.
- `npm run audit:interactions` checks boundaries between the game and UI.
- `npm run fuzz` explores reachable word combinations and mutates complete playthroughs. See [FUZZING.md](FUZZING.md).
- `npm run audit:combinations` refreshes the journal catalog and generates a local spoiler guide in `combinations.html` and `TOWN_COMBINATIONS.md`.

## Publication

Pushes to main run the tests and deploy the Vite build to GitHub Pages. Only the game goes into the Pages artifact. Vite hashes the game, dictionary, styles and soundtrack separately. The entry point is `index.html`. Relative URLs allow hosting under a project path.

The [vocabulary](lexicon/README.md) includes data from Princeton WordNet 3.0. Its license and copyright notice are included in [the dictionary](lexicon/wordnet.js) and preserved in the production bundle. The background track is “Peaceful Village”, created with Suno.
