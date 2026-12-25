---
gusta-kind: review
---
# REVIEW yammy-paw-steps-duel
> st:ready@261225 | scope:spec/ssot web/src/domain web/src/features/walk | at:9e7674c | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 6 (level product). It contains candidate 1 (멍보, review/yammy-paw-steps, T023, saved as 9e7674c) and adds one thing on top: the result screen puts the owner's estimated steps beside the dog's and says how many times more the dog stepped. Candidates 1 and 6 are alternatives: select one of them, not both.

## findings
- F1 [o] P3 web/src/features/walk/WalkResultScreen.tsx:82: the dog's 멍보 stand alone, so the owner has nothing to read them against ← "the dog took about 6.5 times as many steps as I did on the same walk" is the fact that makes the count funny and worth telling someone, and it is the estimate-as-fun the owner asked for →T028

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps, e.g. counting steps even as an estimate". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Base: this candidate starts from candidate 1's saved commit 9e7674c, which was built and independently reviewed in this run (worker claude/opus, reviewer codex/gpt-6.1-terra). Only T028 is new here; the final checks run over the whole tree.
- Allowed change: MOTIVE-10✎; pure logic in web/src/domain/pawSteps, display on the result screen.
- Not allowed: any stored data change, sensors, asking the owner's height or stride.
- The owner's step length (0.65 m) is a starting estimate for an adult walking, not a measured value. Both counts come from the same GPS distance, so the ratio is a constant per dog size (about 6.5, 4.1 and 2.7): it is a fun fact, not a measurement.
- Expected effect (inference, not measured): the comparison is what the owner repeats to others. No usage data exists to measure it.
- Verification: unit tests for the owner's steps and the ratio, component tests for the result screen, ARCH-9 task checks. Independent review by another session before saving.
- Result: T028 built by worker claude/opus and approved by reviewer codex/gpt-6.1-terra in the first round at 1f1b9c4, integrated as f12b2cf. T023 underneath is candidate 1's reviewed work, unchanged.
- Checks at the integrated tree: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js` passed, Vitest 22 files / 222 tests. No file under `web/src/data/` changed.
- Not verified: how the comparison reads on a real phone (no browser is run in this session).
