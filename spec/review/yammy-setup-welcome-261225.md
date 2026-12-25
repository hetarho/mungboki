---
gusta-kind: review
---
# REVIEW yammy-setup-welcome-261225
> st:converted@261225 | scope:web/src/features/dog web/src/ui web/src/assets | at:648d15a | base:ARCH@3

## summary
Yammy run muxtlg4p, candidate 5 (level product, focus: visual completeness with Codex image generation). The first screen of a new user is a title, one grey sentence and a form. This candidate builds on candidate 4 and contains candidates 1 and 4: choose one of 1, 4 or 5.

## findings
- F1 [o] P3 web/src/features/dog/DogSetupScreen.tsx:8-10: setup renders a title, a note paragraph and the form only ← DESIGN-1 makes the dog the main character, and nothing introduces it before the owner starts typing →T016

## notes
- Approval: direct gusta-self-improve invocation by the owner ("raise visual completeness, use Codex image generation actively", 2h, level product). The coordinator adopts F1 for this run. Source: scout proposal 4 (claude sonnet, read-only, base 648d15a).
- Depends on the shared `Artwork` component of candidate 1, and is stacked on candidate 4 so the three artwork candidates form one chain without overlapping edits. The whole branch is verified again from the same base.
- Allowed change: T016 touches.
- Expected effect: the dog greets a new owner above the setup form; the opening sentence sits in a soft bubble.
- Checks: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`; independent review of the final SHA. The look on a phone stays with the owner.
- Measurement: not a performance change. Recorded instead: pixel size and bytes of the image, build output size.
- Result: T016 done. Worker codex/gpt-6.2-sol@high generated the image with Codex image generation, using `default-dog.webp` as the character reference; reviewer claude/opus approved 39e6a84. The candidate 1 and 4 parts are the trees the same reviewer role approved at c0aa625 and ea4c86f. Later commits change only spec files.
- Reviewer note left open (P3, optional): the welcome picture has square corners while the other wide pictures use the card radius; its backdrop is slightly peachier than the page, so the edge may show.
- Measured on the candidate head: setup-welcome 1200x600 px 50,376 B (cap 131,072 B), shown at most 320x160 CSS px. Build against base 648d15a: JS 449.82 → 451.11 kB, CSS 22.24 → 22.61 kB, images 0 → 571.7 kB in eight files. One build each.
- Checks on the candidate head, whole branch from the same base: lint, build, 174 tests in 24 files and the server syntax check pass.
- Left for the owner: the look on a phone with the keyboard open (no browser was run here).
