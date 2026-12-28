# Dialogue review prompt

Review the playable dialogue as a skeptical first-time player. Use only what the player can see or has necessarily witnessed. Treat each skippable line as potentially unread. Read each exchange in isolation and again in sequence.

Run `npm run audit:dialogue -- --all` and filter by speaker, room, action or text, e.g. `npm run audit:dialogue -- nell`. Each heading gives a checkpoint and replayable inputs. Slashes separate pages. Brackets show choices. The default groups identical transcripts. The automated checks catch malformed output and missing travel choices. They cannot judge meaning.

For each changed conversation and its neighbors, try these orders in the real game or replay harness. Add missing routes to the audit when relevant.

- Meet A first, B first, both orders, neither before acting. Touch the prop first. Show the wrong item and the right item before introductions.
- Read everything, skip at the first page, return immediately, talk three times, leave and revisit. Compare first contact after a change with a repeat visit after that change.
- Check before, during and after each relevant trade, repair, transformation or journey. Try the loop and the direct route. Remove or reverse the change when possible.
- Compare every factual claim with the actual frame, inventory, clothing, location and available actions. Verify both speaker knowledge and player knowledge. Identify who each pronoun could mean. Check what happened since the speaker's last line.
- Check the implied connection between true statements. Ask why this speaker would put them together before knowing the solution. “I showed the pier, but the train came back” implies the projectionist expected a picture to steer a train. He can explain the tunnel show and remember the slide's original colours. The conductor can describe the route. Let the player connect their observations.
- Retell the incident from the other person's perspective. What did each person want, what did they actually agree to, and why would they act that way? Flag any missing motive that you supplied yourself. For instance, Nell might send a spiteful storage bill, but Ned wants his trousers back. What would make him pay to leave them with her?
- Flag invented visible people or props, impossible sightings, unexplained names, missing answers, false objectives, stale requests, jokes that require remembering setup, and transitions that ignore the conversation just held. If a line makes you look for something, go look for it.
- Report the shortest input sequence, exact offending line, observed contradiction and smallest fix. Prefer removing a weak aside. Never patch a contradiction by explaining the puzzle. Retest each counterexample and the reverse order. State what was not exercised.

Read several neighbours in a row. Flag repeated sentence fragments used as a setup and punchline. Ask what the speaker wants this particular listener to understand. Preserve short answers, interruptions and startled reactions when the exchange earns them. Give an eccentric speaker a distinct outlook and vocabulary rather than a recurring punctuation pattern.

### Evidence required for a changed scene

1. Give a fresh reader one screenshot and one visible speech page at a time. Withhold the full script and solution. Ask who is speaking, what happened, and what the player would try next. Record the prediction before revealing the next page.
2. Actually press Skip on the first page in the UI and talk again. For example, run `node playtest.js ned-review --state=hotel 'click 672 288' skip 'click 672 288'` with a fresh session name. A full engine transcript does not exercise Skip.
3. Check every claim about a visible object against the frame where it is spoken. Compare before, during and after a handover. Repeat this after an art change. If a reader invents a task, test what suggested it.
4. Run `npm run audit:dialogue -- --check --gaps`. Report unvisited branches and incomplete routes. Gaps concern static NPC scripts, keyed by line text. Cutscenes are replayed separately in the same audit. Register new scenes and alternate branches in tools/cutscene-audit.js. Dynamic NPC text, item descriptions and repeated lines in different situations still need separate review.

Run `npm run review:dialogue -- list cutscene` for spoken beats. Check the preceding shots, including silent ones. For chapter transitions, read the incoming journey as well as trying the scene in isolation. Record a `source` alongside cause, inference and risk for every cutscene contact. Cite what the speaker actually saw, heard or already knew at that moment. A later revelation or another character’s private knowledge cannot justify a line. Check when any letters were written.
5. For each optional room or character flagged by `npm run audit:roles`, record a unique inference or comic consequence a reader actually observed. Do not equate the designer’s intended purpose with evidence the reader understood it.

### Review queue

Run `npm run review:dialogue -- build` after game or route changes. Open [the local review](http://127.0.0.1:4187/.local-audit/dialogue/) while the development server is running. It presents one speech page at a time. Evidence includes other route examples, prior exchanges where captured, the state password, inventory, scene frames and reviewer notes. Keep the evidence panel closed during a blind read.

- `npm run review:dialogue -- list pending` and `npm run review:dialogue -- list stale` identify outstanding work. Use a speaker ID in place of a status to narrow a list.
- `npm run review:dialogue -- show KEY` prints all recorded contexts. `npm run review:dialogue -- sheet nell,ned` generates a contact sheet of representative frames.
- `npm run review:dialogue -- mark KEY issue NAME "Observed mismatch and shortest replay"` records a verdict. Use `pass` or `blocked` as appropriate. Run `npm run review:dialogue -- report` to refresh the page after entering verdicts.
- On rebuild a changed exchange gets a new card. Changed examples, prerequisite states, prior dialogue or rendered pixels reopen an existing card. Never copy a previous verdict without rechecking. Files are local to this checkout under `.local-audit/dialogue`.

A verdict covers an exchange in one scene with the same choices and outcome. It does not certify every permutation. Frames use the game renderer at a fixed time with dialogue presented separately. Check motion, portrait, touch targets, text layout and Skip in the playable UI. Static gaps are counted by wording, so identical lines in separate branches and new dynamic conditions need dedicated probes in tools/village-probes.js or tools/rail-probes.js.

Read blind first. Then open the cast brief in Evidence or use `show KEY`. Compare the scene with ENCOUNTERS.md and the relevant row of VILLAGE_CAST.md, JUNCTION_CAST.md or VENICE_CAST.md. What does the speaker want now? What do they stand to lose? What in their background explains this reaction? Which words sound like this particular person? Could they know that fact on this route? A brief cannot supply missing player context. Flag a contradiction even when the line is funny. Record the observed motive or conflict in the verdict.

For each transfer compare the pack before, on and after the cue. Check the first reaction, why they let go and what happens next. Skip before the handoff and check the visible receipt and pack. Repeat the exchange. The audit checks the cue against the inventory change without prescribing the words or page order.

For every surprised reaction, name the new fact and check it against what that speaker has already seen. Replay the scene a second time and after alternate routes. The first mate can recognise a familiar lighthouse, but grey stripes are ordinary after a whole town in greyscale.

### First contact gate

Read the first page before revealing anything else. Why would this speaker make this disclosure, demand or concession to this stranger **now**? If the action is touching property, is the response proportional? What is at stake for both parties? What player inference is still required? Flag an instruction that already does the thinking. Also flag an inference with no visible support, including synonymous items the game treats differently.

Review direct, object-first and offered-item approaches separately even if the spoken words match. The queue checks the saved conversation history and the current route for prior contact. It lists first actions on each card. A pass requires separate evidence per listed action. The script enforces coverage, not judgement. Keep scripted review separate from a blind session. A blind result applies only to the route actually played and the pages the reader saw. Never count a later replay as their first reaction.

Use `node tools/review-dialogue.js batch` with a JSON object on standard input keyed by card key. Each value takes the following form, with one entry per first action in contacts. Use the same contacts object as a final JSON argument for mark. An issue may be reported without completing the evidence.

    {"reviewer":"initials","verdict":"pass","note":"Observed scene and motive","contacts":{"tap desk":{"cause":"Why speak now","inference":"What the player must deduce","risk":"Plausible false lead or overreach tested"}}}

The first actions shown by `list` follow the exchange. Use `show KEY` to see the matching example indices. Check verdicts in the evidence panel. Old passes missing these fields reopen as contact. For an ongoing exchange also record any free solution, prerequisite or promise already fulfilled.

### Plain-language pass

Read every page as if the previous page had been skipped. Say what happened in one ordinary sentence. If a reader has to invent a missing cause or combine several implicit premises to explain what the character wants, rewrite it. Give the immediate motive directly and let the player discover the method. Use distinct names for things that play different roles. For example, Ned wants spare pants before signing and his own wedding trousers afterward. Never replace that distinction with a comment about his dignity. Test temporary reactions with both successful and unsuccessful outcomes before promising what happens next.

## Venice

Start a fresh browser session at [the incoming journey](http://127.0.0.1:4187/?state=ship). Leave the player’s session alone. Read blind before opening scripts, cast briefs, sheets or verdicts. Watch at normal speed with audio, through the handoff to control. For each page record what just changed, what each person saw or heard and what you expect next. Continue south from the quay for the palace encounter. Repeat from [direct entry](http://127.0.0.1:4187/?state=venice) and try Skip separately. Record the route actually played. If you cannot see motion or hear the game, mark the review blocked.

`npm run review:dialogue -- build` captures the arrival (`ship`), a full crossing (`voyage`) an alternate path with optional conversations (`visits`) and three ways to deliver the pie (`hand`, `post`, `share`). To regenerate one replay run `npm run review:context -- visits`. Each uses the visible inventory, room geometry, controllers and painted canvases. PNGs in `.local-audit/context` include silent shots. They cannot establish sound or a live first impression. Check the original game before signing off.

Filter the review page by route for chronological order. **Before action** jumps to the interaction that triggered the current scene. **Edit line** opens the matching turn in the local dialogue editor when the source is unambiguous. **Next card** continues from the last frame on the same timeline. The route checks compare commands, destinations, visible inventory, intervening films, speakers and dialogue order. They do not prove that the story or clues make sense.

Run `npm run review:dialogue -- list ship` and `npm run review:dialogue -- show KEY` after the blind read. In addition to cause, inference, risk and source, each passing contact needs the current `card.context.token` in `token`, plus these observations in the same contact object.

- `continuity` describes the preceding action and how it led to this exchange. Cite the relevant frame numbers.
- `motion` describes the action in live play and whether it read at speed.
- `audio` describes what was audible during the action, including unexpected silence.

Run `npm run review:dialogue -- check ship` to verify arrival signoff. Repeat for `voyage`, `visits`, `hand`, `post` and `share`. A script-only branch, stale build, missing frame or mismatched route cannot pass. `list missing-context` shows absent coverage. Register each additional route with ordered pages and incoming scenes alongside its UI replay before claiming coverage. A changed capture token reopens the verdict. The token links observations to a build and route. Only the reviewer can attest to watching and listening.

For Venice, `npm run review:dialogue -- list missing-context` also probes the player positions from every crossing and optional walk. Check whether the speaker is present when the reply is selected and what actually happens on a tap. A suggested approach is a place to try in live play. An absent match only describes those sampled positions. When scenes share an authored beat, each appearance still needs its own context.

Check the Venice script inventory with `npm run audit:dialogue`. Static permutations alone cannot establish that a scene is reachable. Try both the train arrival and direct entry. Try skipping the royal offer, inspecting each king first, talking to the master before and after abdication, speaking to every palace resident before visiting the hall and leaving the quay in both ways. Verify that nobody supplies the solution or refers to an optional observation the player may have missed.

### Circumstances first

Before writing, give each speaker a reason to speak at that precise instant. For a scripted encounter write the situation and turns in venice-briefs.js and read the output of `node tools/scene-briefs.js arrival` (substitute the encounter name). Draft the most direct exchange that would make sense without any joke. Check the emotional transition on every change of subject. Then decide how this character would express it. Cut a line whose sole purpose is delivering a fact for later.

For review, open the live route with sound in a separate playtest. Watch the incoming sequence without skipping or opening Evidence. Record **feeling**, **aim**, **voice** and **plain** for each turn in addition to source, continuity, motion, audio, cause, inference, risk and token. What emotion did you observe? What does the speaker need now? Say the meaning in ordinary words. Could someone else have said it unchanged? Quote the specific sign of this speaker’s voice, including during emergencies, repetitions and changed states. Compare with the hidden situation and cast voice only after recording the blind reading. A missing cause or a speaker who knows the future is a failure even if the script matches its brief. Stills cannot verify motion or sound. Leave those verdicts pending until witnessed.
