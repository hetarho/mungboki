---
gusta-kind: review
---
# REVIEW yammy-touch-states-261225
> st:ready@261225 | scope:web/src/ui web/src/features | at:648d15a | base:ARCH@3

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
