---
gusta-kind: review
---
# REVIEW yammy-touch-states-261225
> st:converted@261225 | scope:web/src/ui web/src/features | at:648d15a | base:ARCH@3

## summary
Yammy run muxtlg4p, candidate 3 (level product, focus: visual completeness). Controls give only the browser's default feedback and the secondary action is a feature-local class that reads as grey text.

## findings
- F1 [o] P3 web/src/ui/Button.module.css:1-16: no `:active`, `:focus-visible` or transition in the shared styles, and `.secondary` lives in web/src/features/walk/WalkingScreen.module.css:37 with five call sites ← taps feel unanswered and "end walk" does not look like a button, so the app feels unstyled →T013 →T015
- F2 [?] P3 web/src/ui/tokens.css: small `sub` text on `bg` and white text on `accent` may have low contrast (inferred from the hex values, not measured) ← changing a token needs a DESIGN-2 update, which is the owner's decision
- F3 [?] P3 web/src/ui/RouteMap.tsx: the map library animates zoom for 250 ms even when the phone asks for reduced motion (raised by the T013 reviewer; behaviour predates this run) ← switching it off changes how the map feels for everyone unless it follows the motion setting, which is the owner's call

## notes
- Approval: direct gusta-self-improve invocation by the owner ("raise visual completeness", 2h, level product). The coordinator adopts F1 for this run; F2 stays open for the owner. Source: scout proposal 5 (claude sonnet, read-only, base 648d15a).
- Allowed change: T013 touches. Independent of T009 and of the other candidates of this run.
- Expected effect: visible response to touch, a clear secondary button, tappable-looking history rows, a smooth goal bar.
- Checks: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`; independent review of the final SHA. The look and feel on a phone stays with the owner.
- Measurement: not a performance change. Recorded instead: CSS bundle size before and after.
- Result: T013 and T015 done. T013: worker codex, reviewer codex/gpt-6.1-terra in a separate session (two change requests, then approved e841f22). The reviewer read the 200 ms limit as covering the map library, and the worker switched the map's zoom animation off to satisfy it. That was not the intent of this candidate, so T015 restored `RouteMap.tsx` to the base file: worker claude/opus, reviewer codex/gpt-6.1-terra approved b094c63. Later commits change only spec files.
- Measured on the candidate head: CSS 22.24 → 23.05 kB (gzip 8.14 → 8.40 kB), JS 449.82 → 450.17 kB. One build each.
- Checks on the candidate head: lint, build, 161 tests in 21 files and the server syntax check pass; `RouteMap.tsx` and `RouteMap.module.css` are identical to base.
- Left for the owner: the feel of presses and focus on a phone (no browser was run here); F2 (contrast of `sub` and of white on `accent`) and F3 (map zoom under reduced motion).
