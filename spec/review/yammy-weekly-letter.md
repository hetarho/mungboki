---
gusta-kind: review
---
# REVIEW yammy-weekly-letter
> st:ready@261225 | scope:spec/ssot web/src/domain/motivation web/src/features/home | at:82dcbbb | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 7 (level product). The owner asked what sets 멍보기 apart from other walk apps. Every Monday the weekly stamps and the week's distance start again from empty and nothing looks back at the week that ended. This candidate has the dog write a short letter about last week, shown on Home during the new week.

## findings
- F1 [o] P3 web/src/features/home/useHome.ts:11: `summarize()` covers today and the current week only; on Monday the stamps and the week's distance are empty and the finished week is gone from Home ← an empty week reads as progress lost (MOTIVE-1), and a weekly report in the dog's voice instead of a chart is something a tracker does not have (DESIGN-1) →T029

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Evidence: scout (claude/sonnet) at 82dcbbb: `summarize()` in web/src/features/home/useHome.ts returns today, week, weekMeters, bestMeters and streak; MOTIVE-5 and MOTIVE-8 cover the current week only.
- Allowed change: MOTIVE-13 (new), DESIGN-4✎; pure logic in web/src/domain/motivation, one card on Home.
- Not allowed: storing the letter or a "read" state, notifications, any sentence about a week without walks or about walking less than before.
- Expected effect (inference, not measured): Monday opens with a reward instead of an empty row. No usage data exists to measure it.
- Overlap: candidates 2 (diary) and 4 (wish) also speak in the dog's voice. Each stands alone; taking all three makes Home and History text-heavy, which the owner should weigh.
- Verification: unit tests for the week summary and the closing line, component tests for Home, ARCH-9 task checks. Independent review by another session before saving.
- Result: T029 built by worker claude/opus, reviewed by reviewer codex/gpt-6.1-terra in two rounds. Round 1 (P2 ×2): the letter left out the stamp count when last week earned none, and Home kept the old letter when left open over Sunday midnight. Fixed; approved at 88a3f65, integrated as f9c765a.
- Checks at the integrated tree: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js` passed, Vitest 22 files / 182 tests. No file under `web/src/data/` changed.
- Not verified: how the letter reads on a real phone (no browser is run in this session). The texts in `web/src/domain/motivation/letterTexts.ts` should be read by the owner.
