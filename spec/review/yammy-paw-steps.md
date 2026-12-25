---
gusta-kind: review
---
# REVIEW yammy-paw-steps
> st:ready@261225 | scope:spec/ssot web/src/domain web/src/features | at:82dcbbb | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 1 (level product). The owner asked what makes 멍보기 different from other walk apps and named an estimated step count as the kind of answer wanted. The app is named after 만보기 (pedometer) yet shows only what every tracker shows: km, time, pace. This candidate makes the name true: the dog's own estimated paw steps ("멍보") become a number of the app.

## findings
- F1 [o] P3 web/src/features/walk/LiveWalkView.tsx:41: no number on any screen belongs to the dog; Walking, Result and Home show distance, time and pace only ← the product name promises a pedometer for the dog, and VISION-3 puts motivation first; a small dog's 1 km is about 10,000 paw steps, so "만보" becomes reachable on an ordinary walk →T023

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps, e.g. counting steps even as an estimate". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Evidence: spec/ssot/VISION.md VISION-2 excludes step counting because browsers expose no step sensor; the owner's request asks for an estimate instead. `Walk.distanceMeters` (web/src/domain/walk/walk.ts) and `Dog.breed` (web/src/domain/dog.ts) already hold everything the estimate needs.
- Allowed change: MOTIVE-10 (new), WALK-3✎, WALK-8✎, WALK-13✎, MOTIVE-9 unchanged; pure logic in web/src/domain, display in features home, walk and dog.
- Not allowed: any change to stored data (dog record, walk record, schema version), sensors or permissions. Dog size comes from the breed text already saved; a size field of its own is a storage-format decision left to the owner.
- VISION-2 and ARCH-3 keep "no step counting": 멍보 is derived from GPS distance and is always labelled an estimate. If the owner reads VISION-2 as excluding estimates too, this candidate is not selectable.
- Expected effect (inference, not measured): a number that is the dog's own and grows fast gives a reason to open the app and to walk a little further. No usage data exists to measure it.
- Paw-step lengths (0.10 / 0.16 / 0.24 m) are starting estimates from typical walking stride lengths divided by four paws; they are not measured values.
- Verification: unit tests for the estimate and the breed-to-size mapping, component tests for the three screens, ARCH-9 task checks. Independent review by another session before saving.
- Time left when adopted: about 7h 30m of 8h.
- Result: T023 built by worker claude/opus, reviewed by reviewer codex/gpt-6.1-terra in three rounds. Round 1 (P2 ×3: Home first day showed no count, 만보 line tied to the shown walk's day, floating-point loss at step boundaries) and round 2 (P2 ×2: tolerance rounded unfinished steps up, breed table tests incomplete) were fixed; round 3 approved at 497ed9b, integrated as 97446fe.
- Checks at the integrated tree: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js` passed, Vitest 22 files / 204 tests. No file under `web/src/data/` changed.
- Not verified: how the count reads on a real phone (no browser is run in this session), and whether the paw-step lengths feel right for a real dog. The owner should check both in a preview.
- Left to the owner: a size choice of its own in the dog profile (storage-format decision); whether a mixed or unlisted breed should default to small.
