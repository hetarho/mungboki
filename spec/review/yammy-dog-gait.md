---
gusta-kind: review
---
# REVIEW yammy-dog-gait
> st:ready@261225 | scope:spec/ssot web/src/domain/walk web/src/features/walk | at:82dcbbb | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 5 (level product). The owner asked what sets 멍보기 apart from other walk apps. The Walking screen shows pace per km, a runner's measure: a dog walk that stops and wanders reads as a poor number. This candidate replaces the pace number with the dog's gait in a word (느긋느긋 · 총총총 · 우다다), so a slow walk reads as a good one.

## findings
- F1 [o] P3 web/src/features/walk/LiveWalkView.tsx:42: the third live number is pace per km ("페이스 (/km)"), which grows worse the more the dog lingers ← it is the one number on the screen taken from fitness trackers; the project principle design/concept-fit keeps what expresses the product's own concept over a tracker look, and the audience needs no number that grades a slow walk (VISION-3, MOTIVE-1) →T027

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Evidence: web/src/features/walk/LiveWalkView.tsx:39-46 builds the stats `거리 (km)`, `시간`, `페이스 (/km)`; web/src/domain/walk/pace.ts computes minutes per km over the whole walk. WALK-3 lists "pace per km". Confirmed project principle in spec/TASTE.md: design/concept-fit.
- Allowed change: WALK-3✎; a pure function in web/src/domain/walk; the Walking screen's third stat.
- Not allowed: changing distance, time or goal rules; storing anything; touching the result or History screens (they show no pace today).
- Expected effect (inference, not measured): the live screen stops grading the walk. No usage data exists to measure it.
- Owner decision carried by selecting this candidate: the pace number leaves the Walking screen. An owner who wants the number keeps the current screen by not selecting it.
- Verification: unit tests for the gait limits, component test for the Walking screen, ARCH-9 task checks. Independent review by another session before saving.
- Result: T027 built by worker claude/opus, reviewed by reviewer codex/gpt-6.1-terra in three rounds. Rounds 1 and 2 (P2 each): a pace of exactly 12 or 20 minutes per km fell on the wrong side of its limit through floating-point error, first for whole and then for fractional distances. Fixed; approved at deb55eb, integrated as c8afcf5.
- Checks at the integrated tree: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js` passed, Vitest 22 files / 168 tests. `formatPace` was removed with its only caller. No file under `web/src/data/` changed.
- Not verified: how the word reads on a real phone, and whether 12 and 20 minutes per km separate real dog walks well (no browser or outdoor walk in this session).
- Time left when adopted: about 7h of 8h.
