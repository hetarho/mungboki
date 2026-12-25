---
gusta-kind: review
---
# REVIEW yammy-territory
> st:ready@261225 | scope:spec/ssot web/src/domain web/src/features web/src/ui | at:82dcbbb | base:ARCH@3

## summary
Yammy run mb7k2q9x, candidate 3 (level product). The owner asked what sets 멍보기 apart from other walk apps. A dog knows its neighbourhood as territory, but the app shows routes one walk at a time and nothing rewards a new street. This candidate draws every walk together as the dog's territory and calls out ground walked for the first time.

## findings
- F1 [o] P3 web/src/ui/RouteMap.tsx:33: a route can only be seen one walk at a time and a new street earns nothing ← "the territory got bigger" is a reason to go out that belongs to a dog, not to a fitness tracker, and it rewards variety without asking for more distance (VISION-3) →T025

## notes
- Invocation: `/gusta-yammy 8h level:product`, interest "what sets our app apart from other walk apps". Adoption is delegated to the Yammy coordinator for this run; the owner selects candidates afterwards.
- Evidence: scout (claude/sonnet) at 82dcbbb: `RouteMap` takes one `route` and draws one `Polyline` (web/src/ui/RouteMap.tsx:33-51); `walks.list()` already returns every saved route (web/src/data/storageWalkRepository.ts); routes stay on the device (WALK-12).
- Allowed change: WALK-14 (new), WALK-8✎, WALK-10✎; pure logic in web/src/domain/walk, a map of several routes in web/src/ui, display in features history and walk.
- Not allowed: storing territory, changing stored data, a new tab, sharing or uploading routes.
- Expected effect (inference, not measured): owners try another street to grow the territory. No usage data exists to measure it.
- Known limits: GPS accuracy up to 30 m against 25 m cells can count ground the dog did not walk, so lengths are approximate and small amounts are not mentioned. The combined map shows the home area to anyone looking at the screen.
- Verification: unit tests for the cell logic, component tests for the result line and the History card, ARCH-9 task checks. The look of the map on a phone is not checked in this session. Independent review by another session before saving.
- Time left when adopted: about 7h 30m of 8h.
