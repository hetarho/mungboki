---
gusta-kind: review
---
# REVIEW yammy-dog-wish
> st:ready@261225 | scope:spec/ssot web/src/domain web/src/features | at:82dcbbb | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 4 (level product). The owner asked what sets 멍보기 apart from other walk apps. Other walk apps give the owner a target; here the only daily ask is the same distance goal every day (DOG-2). This candidate lets the dog ask for one small thing each day ("오늘의 소원"), small enough that a reluctant owner can grant it.

## findings
- F1 [o] P3 web/src/features/home/HomeScreen.tsx:57: every day asks the same thing, the distance goal, in the app's voice; nothing changes from day to day and nothing is asked by the dog ← the audience finds walking a chore (VISION-1); a small, different wish from the dog each day is easier to say yes to than a fixed target, and being asked by one's own dog is what a tracker cannot do →T026

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Evidence: spec/ssot/MOTIVE.md at 82dcbbb has goal progress, stamp, streak and greeting; the greeting varies by time and progress but asks nothing concrete (MOTIVE-6). `summarize()` in web/src/features/home/useHome.ts returns only those.
- Allowed change: MOTIVE-12 (new), WALK-3✎, WALK-8✎; pure logic in web/src/domain/motivation, display in features home and walk.
- Not allowed: storing wishes or their outcomes, a count or history of granted wishes (MOTIVE-9: no points or badges), any wording about a wish that was not granted, notifications.
- Expected effect (inference, not measured): a small ask that differs each day lowers the bar to going out. No usage data exists to measure it.
- Known limit: the wish list is short (five), so it repeats within a week.
- Decision during the run: "a little more than yesterday" was dropped. It could ask more than the daily goal and, with nothing stored, a walk saved late could change the wish during its day.
- Verification: unit tests for the choice and the granting of each wish, component tests for Home, Walking and the result screen, ARCH-9 task checks. Independent review by another session before saving.
- Result: T026 built by worker claude/opus, reviewed by reviewer codex/gpt-6.1-terra in three rounds. Round 1 (P2 ×5): the "more than yesterday" wish could ask more than the daily goal and could change during its day; the wish followed the walk's start date across midnight; Home kept yesterday's wish when left open over midnight; a walk with no distance granted the unhurried wish. Round 2 (P2 ×1): the task text still described six wishes. All resolved; approved at 56b7581, integrated as 4389e0b.
- Checks at the integrated tree: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js` passed, Vitest 22 files / 185 tests. No file under `web/src/data/` changed.
- Not verified: how the wish reads on a real phone (no browser is run in this session). The texts in `web/src/domain/motivation/wishes.ts` should be read by the owner.
