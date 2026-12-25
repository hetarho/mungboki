---
gusta-kind: review
---
# REVIEW yammy-app-icon-261225
> st:converted@261225 | scope:web/index.html web/public | at:648d15a | base:ARCH@3

## summary
Yammy run muxtlg4p, candidate 2 (level product, focus: visual completeness with Codex image generation). The app has no identity outside its own screens: no favicon, no home-screen icon, no theme colour.

## findings
- F1 [o] P3 web/index.html:3-7: the head links no icon, apple-touch-icon, theme-color or manifest and `web/public` does not exist ← the tab and a saved shortcut show a generic icon, which reads as unfinished and gives the owner no reminder of the dog →T012

## notes
- Approval: direct gusta-self-improve invocation by the owner ("raise visual completeness, use Codex image generation actively", 2h, level product). The coordinator adopts F1 for this run. Source: scout proposal 3 (claude sonnet, read-only, base 648d15a).
- Allowed change: web/index.html and web/public only. Independent of T009 and of the other candidates of this run.
- Held back for the owner: standalone display mode (an iOS home-screen web app keeps storage apart from Safari, so saved walks could look lost — from platform knowledge, not checked here) and social preview images (no hosting yet, ARCH-11).
- Expected effect: dog icon in the tab and on the home screen; cream browser bar.
- Checks: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`; independent review of the final SHA. Add-to-home-screen on a real phone stays with the owner.
- Measurement: not a performance change. Recorded instead: pixel size and bytes per exported file.
