# Wordsmith vocabulary

The checked-in ES module works offline. Production bundles carry the complete spelling index from `words.js`, including additions and exclusions in `extra.js`. Definitions and semantic properties remain available through `engine.js` for authoring. Import `spelling.js` for word operations alone. The Pages check imports the generated dictionary chunk and verifies every spelling. The browser does not download anything from a dictionary service. Run `node --test engine.test.js` to check the engine, including a round trip over every supported boundary.

## How it works

The dictionary stores spellings and meanings. The engine needs no list of crafting recipes. `join(left, right)` looks for the selected order in closed, spaced and hyphenated forms, in that order. `splits(word)` tries every boundary and retains pairs which join back to the same spelling. A compound can be either ingredient. For example, `LIGHTHOUSE` and `KEEPER` produce `LIGHTHOUSE KEEPER`. Some spellings have several valid readings. `BUTTERFLYFISH` can release either `BUTTERFLY` and `FISH` or `BUTTER` and `FLYFISH`.

This is a spelling puzzle. The engine admits accidental word boundaries as well as etymological ones. It only accepts vocabulary entries. It does not interpret arbitrary English phrases.

Each word gets its own properties. `FIRE` produces heat, but `FIREFLY` earns light from its beetle sense. The builder derives broad categories and properties from groups of noun meanings in WordNet. Some apply to all descendants, such as insects. Other properties apply to particular senses, such as portable lights. The game allows properties from any recognized noun sense and displays one representative gloss. An entry in `extra.js` can narrow an ambiguous word to a particular reading or extend the world with a new word.

## Adding words

Add an uppercase key in `extra.js` with a pair of strings containing space-separated properties and a short definition. Include the two constituents if either is missing. Every matching join and split becomes available automatically. World obstacles should test a property with `hasTrait(word, trait)`. Use `combinations(words)` to check which joins an inventory permits. These queries leave the inventory untouched.

## Rebuilding the data

The source is [Princeton WordNet 3.0](https://wordnet.princeton.edu/license-and-commercial-use), distributed by [NLTK](https://github.com/nltk/nltk_data/tree/gh-pages/packages/corpora). The full copyright and license are at the top of `wordnet.js`. Keep that notice with any copy or modified distribution.

The builder extracts noun compounds with two known English roots of at least three letters, including verbs and adjectives as possible roots. It also retains words associated with selected properties. Entries used only as verb or adjective components can lack a noun definition. Lowercase source lemmas exclude most proper names. This is a subset of WordNet, and the engine can discover additional splits among the retained spellings.

Run from the project root with Python 3 and Node.js. The builder verifies the archive digest before generating the data.

```sh
curl -L --fail -o /tmp/wordsmith-wn.zip https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip
python3 lexicon/build.py /tmp/wordsmith-wn.zip
node --test engine.test.js
```
