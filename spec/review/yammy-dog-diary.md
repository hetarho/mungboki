---
gusta-kind: review
---
# REVIEW yammy-dog-diary
> st:ready@261225 | scope:spec/ssot web/src/domain web/src/features | at:82dcbbb | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 2 (level product). The owner asked what sets 멍보기 apart from other walk apps. DESIGN-1 makes the dog the main character, yet a finished walk is kept as date, km and duration, exactly like a tracker log. This candidate lets the dog write one diary line for every walk, so History reads as the dog's diary.

## findings
- F1 [o] P3 web/src/features/history/HistoryScreen.tsx:49: a History row holds the date, km and duration only, and the dog never speaks about a walk it took ← the record is where the owner looks back; a page in the dog's voice gives a reason to add the next one (VISION-3) and no distance tracker has it →T024

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Evidence: scout (claude/sonnet) read HistoryScreen.tsx, WalkDetailScreen.tsx and WalkResultScreen.tsx at 82dcbbb: each renders formatDate, formatKm and formatDuration; the dog's voice exists only in the Home greeting and the result headline. A walk record keeps startedAt, durationMs, distanceMeters, goalMetersAtFinish and route (web/src/domain/walk/walk.ts), enough to choose a line.
- Allowed change: MOTIVE-11 (new), DESIGN-4✎, WALK-8✎, WALK-10✎; pure logic in web/src/domain/motivation, display in features history and walk.
- Not allowed: storing the line, changing stored data, inventing facts the record does not hold (other dogs, weather, sniffing).
- Expected effect (inference, not measured): looking back becomes pleasant instead of numeric. No usage data exists to measure it.
- Known limit: the line is derived on every view, so a later change of the line table rewrites old pages.
- The copy decides the value. The owner should read every line in the table before selecting.
- Verification: unit tests for the choice of line, component tests for the three screens, ARCH-9 task checks. Independent review by another session before saving.
- Time left when adopted: about 7h 45m of 8h.
- Decision during the run: the reviewer found that a line derived without storage can change when a saved record becomes unreadable or the phone's time zone changes. The coordinator decided not to store the line: MOTIVE-11 now says the line is the same for the same saved records and time zone, may differ after those change, and no walk is called first ever or farthest while any saved walk is unreadable. Storing the line would remove the limit and is a storage-format decision for the owner.
- Result: T024 built by worker claude/opus, reviewed by reviewer codex/gpt-6.1-terra. Round 1 (P2 ×3: claims from an incomplete history, no line when the list fails on the walk detail, copy asserting events the record does not hold) and round 2 (P2 ×2: line stability against unreadable records and time zone) were resolved; approved at c392205, integrated as a8a238a.
- Checks at the integrated tree: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js` passed, Vitest 22 files / 196 tests. No file under `web/src/data/` changed.
- Not verified: how the lines read on a real phone (no browser is run in this session). The copy in `web/src/domain/motivation/diaryLines.ts` should be read by the owner; the reviewer had the worker remove lines that asserted weather or surroundings.
