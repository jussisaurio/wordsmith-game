"""Rebuild the checked-in browser vocabulary from the pinned WordNet zip. No third-party modules."""
from collections import defaultdict
from pathlib import Path
import hashlib
import json
import re
import sys
import zipfile

archive = Path(sys.argv[1])
if hashlib.sha256(archive.read_bytes()).hexdigest() != 'cbda5ea6eef7f36a97a43d4a75f85e07fccbb4f23657d27b4ccbc93e2646ab59':
    raise ValueError("Expected WordNet 3.0 from NLTK. See lexicon/README.md")
wn = zipfile.ZipFile(archive)
license_text = wn.read("wordnet/LICENSE").decode()

# WordNet noun synsets, grouped by the properties of their referents.
# A label can describe several senses. The player can exploit any of them.
families = {
    'living': '00004258',
    'insect': '02159955',
    'bird': '01503061',
    'tree': '13104059',
    'shelter': '03544360 04191595',
    'vessel': '04530566',
    'fuel': '14875077',
    'heat': '07302836 13480848 03404449 03508628 04330267 04330340 14930989',
    'luminous': '11473954 03665366 03636248',
}
specific = {
    'heat': '02855390 03356559 03666591 03728437 03728982 04456115 09279986 03343560 14686186 07264725',
    'portable-light': '02168245 02176747 02168427 02948072 03359137 03503997 03640988 04456115',
    'maritime-signal': '02814860 03375171 03668488 04041930 07264213 07264725 07265381 03357893 04160847',
    'audible': '03375171 07265381 04224395 03536761 02917377',
    'luminous': '02814860 03668488 03357893 07264213 07264725 07302836 13480848 07303585 07303335',
}
categories = {
    '05':'animal', '06':'artifact', '13':'food', '17':'natural-object', '19':'phenomenon',
    '20':'plant', '27':'substance',
}
roots = set()
entries = defaultdict(list)
parents = defaultdict(list)
descriptions = {}
types = {}
for part in ('noun', 'adj', 'verb'):
    for raw in wn.open('wordnet/data.' + part):
        if raw.startswith(b' '):
            continue
        data, desc = raw.decode().split('|', 1)
        fields = data.split()
        ref, cat = fields[:2]
        stop = 4 + 2 * int(fields[3], 16)
        for lemma in fields[4:stop:2]:
            if re.fullmatch('[a-z]{3,}', lemma):
                roots.add(lemma)
            if part == 'noun' and re.fullmatch('[a-z]+(?:[_-][a-z]+)?', lemma):
                entries[lemma.replace('_', ' ')].append(ref)
        if part == 'noun':
            descriptions[ref] = desc.strip().split(';')[0]
            types[ref] = cat
            for i in range(stop+1, len(fields), 4):
                if fields[i] == '@':
                    parents[ref].append(fields[i+1])

# A compound's spelling can be closed, open, or hyphenated. Keep one spelling per
# boundary. Closed spellings take precedence when both variants occur.
pairs = {}
for lemma in sorted(entries):
    if ' ' in lemma or '-' in lemma:
        left, right = re.split('[- ]', lemma)
        if left in roots and right in roots:
            pairs[left, right] = lemma

for lemma in sorted(entries):
    if not lemma.isalpha():
        continue
    for i in range(3, len(lemma)-2):
        left, right = lemma[:i], lemma[i:]
        if left in roots and right in roots:
            pairs[left, right] = lemma

# Restrict definitions to the lexical graph used by the game. Order senses
# using the corpus ordering in index.noun, favouring concrete game objects.
ranking = {}
for line in wn.open('wordnet/index.noun'):
    if not line.startswith(b' '):
        fields = line.decode().split()
        ranking[fields[0].replace('_',' ')] = fields[-int(fields[2]):]

def tags_for(ref):
    seen = {ref}
    queue = [ref]
    for node in queue:
        for parent in parents[node]:
            if parent not in seen:
                queue.append(parent)
                seen.add(parent)
    tags = {key for key, ids in families.items() if not seen.isdisjoint(ids.split())}
    tags.update(key for key, ids in specific.items() if ref in ids.split())
    if types[ref] in categories:
        tags.add(categories[types[ref]])
    if 'portable-light' in tags:
        tags.add('luminous')
    return tags

words = set(pairs.values()) | {piece for key in pairs for piece in key}
words.update(word for word, refs in entries.items() if any(
    ref in ids.split() for ref in refs for ids in specific.values()
))
records = {}
for word in sorted(words):
    order = ranking.get(word, [])
    refs = sorted(set(entries[word]), key=lambda r: (r not in order, order.index(r) if r in order else r))
    if not refs:
        records[word.upper()] = []
        continue
    # Prefer the physical senses of a word over idioms or abstract descriptions.
    refs.sort(key=lambda r: types[r] not in categories)
    tags = set().union(*(tags_for(r) for r in refs))
    records[word.upper()] = [' '.join(sorted(tags)), descriptions[refs[0]]]

def pack(data):
    return json.dumps(data, ensure_ascii=True, separators=(',',':'))

with Path(__file__).with_name('wordnet.js').open('w') as f:
    f.write('/*! Generated with build.py.\n'+license_text+'*/\n')
    f.write('export const senses = {\n')
    for word, data in records.items():
        f.write(pack(word)+':'+pack(data)+',\n')
    f.write('}\n')
print(f'{len(records):,} entries, {sum(bool(v) for v in records.values()):,} with definitions')
