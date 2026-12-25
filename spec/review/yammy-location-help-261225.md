---
gusta-kind: review
---
# REVIEW yammy-location-help-261225
> st:converted@261225 | scope:web/src/features/walk web/src/ui web/src/assets | at:648d15a | base:ARCH@3

## summary
Yammy run muxtlg4p, candidate 7 (level product, focus: visual completeness with Codex image generation). The location help is a block of unnumbered paragraphs at the moment the owner is stuck. This candidate builds on candidate 6 and contains candidates 1, 4, 5 and 6: choose one of 1, 4, 5, 6 or 7.

## findings
- F1 [o] P3 web/src/features/walk/LocationHelp.tsx:24-38: the permission steps for both phones render as plain paragraphs under a bold title ← a blocked owner who cannot read the fix quickly gives up on the walk (VISION-3) →T018 →T019
- F2 [?] P3 web/src/features/history/HistoryScreen.tsx: load-failure and missing states on Home, History, walk detail, walk result and My dog are single sentences in white cards ← a shared notice with a picture would touch five screens; left as a suggestion for the owner

## notes
- Approval: direct gusta-self-improve invocation by the owner ("raise visual completeness, use Codex image generation actively", 2h, level product). The coordinator adopts F1 for this run; F2 stays open. Source: scout proposal 6 (claude sonnet, read-only, base 648d15a), narrowed to the location help.
- Stacked on candidate 6 because it must hide candidate 6's ready-to-go picture while the help is shown.
- Allowed change: T018 touches.
- Checks: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`; independent review of the final SHA. The look on a phone with location denied stays with the owner.
- Measurement: not a performance change. Recorded instead: pixel size and bytes of the image, build output size.
- Result: T018 and T019 done. T018: worker codex/gpt-6.2-sol@high generated the image with Codex image generation, reviewer claude/opus approved 200d7d4 and noted that numbering the iPhone and Android instructions reads as a sequence. T019 turned the list into an unnumbered one: worker claude/opus, reviewer codex/gpt-6.1-terra approved 384e1f2. The candidate 1, 4, 5 and 6 parts are the trees approved at c0aa625, ea4c86f, 39e6a84 and 2113e90. Later commits change only spec files.
- Measured on the candidate head: location-help 1200x600 px 59,890 B (cap 131,072 B). Build against base 648d15a: JS 449.82 → 451.85 kB, CSS 22.24 → 23.14 kB, images 0 → 811.6 kB in eleven files. One build each.
- Checks on the candidate head, whole branch from the same base: lint, build, 177 tests in 24 files and the server syntax check pass.
- Left for the owner: the look on a phone with location denied (no browser was run here); F2.
