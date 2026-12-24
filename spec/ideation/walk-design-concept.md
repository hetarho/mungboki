---
gusta-kind: ideation
---
# IDEATION walk-design-concept
> st:open@261224 | stage:2 | Pick the visual design concept for a dog-walk web app that measures distance by GPS.

## vision
Dog-walk app. The owner records each walk and sees how far they went. Distance comes from GPS, on the web. Audience, problem and protected value: VISION-1..3@1.

## explored
- [o] GPS-based distance on the web ← owner's choice once step counting turned out unavailable to browsers
- [x] Step counting (pedometer) ← browsers expose no step-counter API, and accelerometer estimates only run while the page is in the foreground
- [x] Flutter mobile app ← owner removed it and restarted with React web + Node.js server
- [?] Native wrapper (Capacitor) for background tracking — not requested; web tracking stops when the screen turns off

## shape
- flow: home → start walk → walking (live distance · time · route) → end walk
- v1: undecided / not: step counting

## views
- [o] warm-companion: cream and orange, rounded cards, the dog as the main character, weekly stamps → walk-design-concept/warm-companion.html
- [x] map-first: full-screen map with a bottom sheet, white and deep green, tool-like ← owner kept warm-companion because it fits the app concept
- [x] bold-tracker: dark with lime accent, oversized distance numbers, sport-tracker feel ← owner kept warm-companion because it fits the app concept

## prototype
- -

## domains
- [?] DESIGN: visual concept, color and type tokens, core screens (home, walking)
- [?] WALK: GPS distance measurement, walk session start · pause · end, route record

## open
- Does the walk need to keep recording with the screen off? On the web it cannot.
