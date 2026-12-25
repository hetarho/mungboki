---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2]
---
# DESIGN Visual concept and screens
> r2 | Look, tone and screen map of the app.

## decisions
- DESIGN-1 [o] Concept "warm companion": the dog is the main character and the app speaks to the owner in the dog's name. ← it expresses the product concept; a map-first tool look and a dark sport-tracker look were dropped
- DESIGN-2 [o] Color tokens
  | token | value | use |
  |---|---|---|
  | bg | #fbf5ec | page background (cream) |
  | ink | #3b2a20 | text |
  | sub | #9a8676 | secondary text |
  | card | #ffffff | cards |
  | accent | #e9773a | primary action, progress |
  | soft | #fde6d3 | highlighted card background |
  | leaf | #7fa66a | earned stamp, healthy status |
- DESIGN-3 [o] Shape: rounded cards (radius 18-26px) and pill buttons. The primary action is one full-width button per screen.
- DESIGN-4 [o] Tone of voice: friendly informal-polite Korean, addressing the owner about the dog by name. Never scolds for a missed walk.
  - The diary line is the one place the dog itself speaks, in the first person and the same informal-polite Korean. →=MOTIVE-11
- DESIGN-5 [o] Layout: mobile portrait only, one column, content width capped for phones. No desktop layout.
- DESIGN-6 [o] Screens and navigation
  - Bottom tabs: Home, History, My dog.
  - Walking and Walk result are full-screen, without tabs.
  - First visit with no dog saved opens dog setup before Home.
- DESIGN-7 [o] Artwork follows ARCH-8. Until generated artwork exists, a screen shows a plain tinted block in its place, never a hand-drawn SVG illustration.
- DESIGN-8 [o] Not in v1: dark mode, themes, animations beyond simple transitions.

## flow
- first visit: dog setup → Home
- walk: Home → Walking(pause|resume) → Walk result → Home
- review: History → walk detail

## chg
- r1 261224 initial
- r2 261225 DESIGN-4✎ owner-addressed voice only→the diary line speaks as the dog in the first person
