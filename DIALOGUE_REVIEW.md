# Dialogue review prompt

Review the playable dialogue as a skeptical first-time player. Use only what the player can see or has necessarily witnessed. Treat each skippable line as potentially unread. Read each exchange in isolation and again in sequence.

Run `npm run audit:dialogue -- --all` and filter by speaker, room, action or text, e.g. `npm run audit:dialogue -- nell`. Each heading gives a checkpoint and replayable inputs. Slashes separate pages. Brackets show choices. The default groups identical transcripts. The automated checks catch malformed output and missing travel choices. They cannot judge meaning.

For each changed conversation and its neighbors, try these orders in the real game or replay harness. Add missing routes to the audit when relevant.

- Meet A first, B first, both orders, neither before acting. Touch the prop first. Show the wrong item and the right item before introductions.
- Read everything, skip at the first page, return immediately, talk three times, leave and revisit. Compare first contact after a change with a repeat visit after that change.
- Check before, during and after each relevant trade, repair, transformation or journey. Try the loop and the direct route. Remove or reverse the change when possible.
- Compare every factual claim with the actual frame, inventory, clothing, location and available actions. Verify both speaker knowledge and player knowledge. Identify who each pronoun could mean. Check what happened since the speaker's last line.
- Flag invented visible people or props, impossible sightings, unexplained names, missing answers, false objectives, stale requests, jokes that require remembering setup, and transitions that ignore the conversation just held. If a line makes you look for something, go look for it.
- Report the shortest input sequence, exact offending line, observed contradiction and smallest fix. Prefer removing a weak aside. Never patch a contradiction by explaining the puzzle. Retest each counterexample and the reverse order. State what was not exercised.

### Evidence required for a changed scene

1. Give a fresh reader one screenshot and one visible speech page at a time. Withhold the full script and solution. Ask who is speaking, what happened, and what the player would try next. Record the prediction before revealing the next page.
2. Actually press Skip on the first page in the UI and talk again. For example, run `node playtest.js ned-review --state=hotel 'click 672 288' skip 'click 672 288'` with a fresh session name. A full engine transcript does not exercise Skip.
3. Check every claim about a visible object against the frame where it is spoken. Compare before, during and after a handover. Repeat this after an art change. If a reader invents a task, test what suggested it.
4. Run `npm run audit:dialogue -- --check --gaps`. Report unvisited branches and incomplete routes. Gaps concern static NPC scripts, keyed by line text. Dynamic text, cutscenes, item descriptions and the same line in different situations need separate review.
5. For each optional room or character flagged by `npm run audit:roles`, record a unique inference or comic consequence a reader actually observed. Do not equate the designer’s intended purpose with evidence the reader understood it.

### Review queue

Run `npm run review:dialogue -- build` after game or route changes. Open [the local review](http://127.0.0.1:4187/.local-audit/dialogue/) while the development server is running. It presents one speech page at a time. Evidence includes other route examples, prior exchanges where captured, the state password, inventory, scene frames and reviewer notes. Keep the evidence panel closed during a blind read.

- `npm run review:dialogue -- list pending` and `npm run review:dialogue -- list stale` identify outstanding work. Use a speaker ID in place of a status to narrow a list.
- `npm run review:dialogue -- show KEY` prints all recorded contexts. `npm run review:dialogue -- sheet nell,ned` generates a contact sheet of representative frames.
- `npm run review:dialogue -- mark KEY issue NAME "Observed mismatch and shortest replay"` records a verdict. Use `pass` or `blocked` as appropriate. Run `npm run review:dialogue -- report` to refresh the page after entering verdicts.
- On rebuild a changed exchange gets a new card. Changed examples, prerequisite states, prior dialogue or rendered pixels reopen an existing card. Never copy a previous verdict without rechecking. Files are local to this checkout under `.local-audit/dialogue`.

A verdict covers an exchange in one scene with the same choices and outcome. It does not certify every permutation. Frames use the game renderer at a fixed time with dialogue presented separately. Check motion, portrait, touch targets, text layout and Skip in the playable UI. Static gaps are counted by wording, so identical lines in separate branches and new dynamic conditions need dedicated probes in tools/village-probes.js or tools/rail-probes.js.
