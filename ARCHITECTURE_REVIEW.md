# Code sharing across chapters

TownSession handles the village and Silver Junction. ChapterSession handles Venice. Both extend PlaySession, which owns movement timing, paths, targeting, approaches, pickups and drags. Chapter rules decide what an action does on arrival.

## Checks at the chapter boundary

- **Travel.** A long frame advances one animated town step. Venice interpolates movement. Test held directions and key releases across thresholds so one sustained input cannot cross several rooms.
- **Gestures.** Walk to a drag source and verify the original item before picking it up. Dialogs and loss of focus must cancel holds. Check the rack after interruptions and after an uninterrupted split.
- **Feedback.** Check rejected actions with audio muted. In Silver Junction the Fauxnograph should sound once when a record flips, even if the player offered no word.
- **Entry.** Compare the ship checkpoint with direct entry into Venice. Both should leave the player able to walk from the quay to the baths and back. Silver Junction’s two Hotels Venice remain railway rooms.
- **Persistence.** The village and railway share the password system. Venice has its own local discovery journal. Test restart and chapter transitions independently of password restore.

## Verification

Run `npm test`, `npm run audit:interactions`, `npm run review:placements`, `npm run audit`, `npm run fuzz` and `npm run build`. The town fuzzer covers the village and part of Silver Junction. Synthetic inventory probes cannot establish that the player can reach a fixture with the required ingredients. Play Venice through the ship crossing as well as directly. Real-device sound and touch still require a human pass.
