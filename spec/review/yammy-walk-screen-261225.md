---
gusta-kind: review
---
# REVIEW yammy-walk-screen-261225
> st:converted@261225 | scope:web/src/features/walk web/src/ui web/src/assets | at:648d15a | base:ARCH@3

## summary
Yammy run muxtlg4p, candidate 6 (level product, focus: visual completeness with Codex image generation). The walking screen, the core of the app, is text cards before the start and three equal numbers during the walk. This candidate builds on candidate 5 and contains candidates 1, 4 and 5: choose one of 1, 4, 5 or 6.

## findings
- F1 [o] P3 web/src/features/walk/WalkingScreen.tsx:65-112: the idle and requesting states are one sentence card and a button, and web/src/ui/Stats.module.css gives distance, time and pace the same size ← DESIGN-1 rejects the generic tracker look, and this is the screen the owner sees right before deciding to go out →T017

## notes
- Approval: direct gusta-self-improve invocation by the owner ("raise visual completeness, use Codex image generation actively", 2h, level product). The coordinator adopts F1 for this run. Source: scout proposal 2 (claude sonnet, read-only, base 648d15a), narrowed: the empty-map picture is left out to keep the shared map untouched.
- Stacked on candidate 5 so the artwork candidates form one chain. It edits `WalkingScreen.tsx` and `LiveWalkView.tsx`, which candidate 3 also edits (button markup): applying 3 and 6 together may need a manual merge.
- Allowed change: T017 touches.
- Checks: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`; independent review of the final SHA. The look on a phone stays with the owner.
- Measurement: not a performance change. Recorded instead: pixel size and bytes per image, build output size.
- Result: T017 done. Worker codex/gpt-6.2-sol@high generated two WebP images with Codex image generation, using `default-dog.webp` as the character reference; reviewer claude/opus approved 2113e90 with no finding. The candidate 1, 4 and 5 parts are the trees approved at c0aa625, ea4c86f and 39e6a84. Later commits change only spec files.
- Measured on the candidate head: walk-ready 1200x600 px 82,072 B; walk-finding 1200x600 px 97,932 B (cap 131,072 B). Distance is 3rem on its own row during a walk, time and pace 1.5rem below. Build against base 648d15a: JS 449.82 → 451.52 kB, CSS 22.24 → 22.93 kB, images 0 → 751.7 kB in ten files. One build each.
- Checks on the candidate head, whole branch from the same base: lint, build, 176 tests in 24 files and the server syntax check pass.
- Left for the owner: the look on a phone, in particular whether the start button stays in view under the picture (no browser was run here); a manual merge may be needed when this is applied together with candidate 3.
