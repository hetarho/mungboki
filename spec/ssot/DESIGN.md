---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2]
---
# DESIGN Visual concept and screens
> r4 | Look, tone and screen map of the app.

## decisions
- DESIGN-1 [o] Concept "warm companion": the dog is the main character and the app speaks to the owner in the dog's name. ← it expresses the product concept; a map-first tool look and a dark sport-tracker look were dropped
- DESIGN-2 [o] Color tokens ← warm grey and a brown-led UI read as refined; the earlier cream and orange looked like a default app
  | token | value | use |
  |---|---|---|
  | bg | #f4f2ee | page background (warm grey) |
  | card | #ffffff | cards, input fields |
  | ink | #3b2a20 | titles, body text, text on primary |
  | ink-2 | #5c483b | secondary buttons, checks, earned marks |
  | sub | #7a685b | secondary text |
  | line | #b9aca1 | borders, disabled state, placeholder text |
  | fill | #e4ddd5 | tracks, chips, highlighted card background |
  | primary | #aec466 | matcha green, used only as DESIGN-9 allows |
  - No other hue. The tokens accent, soft and leaf no longer exist.
- DESIGN-3 [o] Shape: rounded cards (radius 18-26px) and pill buttons. The primary action is one full-width button per screen.
- DESIGN-4 [o] Tone of voice: friendly informal-polite Korean, addressing the owner about the dog by name. Never scolds for a missed walk.
- DESIGN-5 [o] Layout: mobile portrait only, one column, content width capped for phones. No desktop layout.
- DESIGN-6 [o] Screens and navigation
  - Bottom tabs: Home, History, My dog.
  - Walking and Walk result are full-screen, without tabs.
  - Login is full-screen, without tabs, and comes before every other screen while signed out. →= AUTH-2
  - Signed in with no dog saved opens dog setup before Home.
- DESIGN-7 [o] Artwork is one-line pen drawing, produced as →!ARCH-8 requires. ← it looks hand-drawn; painterly, sticker, pixel and geometric styles read as machine-made
  - Every picture looks drawn with one hand-held pen stroke: a slightly wobbly ink line with rounded ends, no fills, no shading, no texture.
  - A picture has exactly one coloured part, in primary: the dog's collar or leash. The rest of the line is ink.
  - Pictures have no background of their own; the page or card shows through.
  - Dog pictures in v1 show the Maltese: its face as the default dog avatar, the walking dog on the History empty state.
  - The earned stamp is a UI mark in ink-2, not a picture.
  - Where a picture is missing, the screen shows a plain fill block, never a hand-drawn SVG illustration.
- DESIGN-8 [o] Not in v1: dark mode, themes, animations beyond simple transitions, a picture that follows the dog's breed, a new app icon.
- DESIGN-9 [o] Primary colour use ← the owner's rule: the primary colour must not be overused
  - At most 3 places per screen carry primary. Order of claim: the screen's primary action button, goal progress, the coloured part of one picture or the logo.
  - Exception: a reward moment (the goal reached on Walk result) may use more.
  - Text and icons on primary are ink. No white text on primary.
  - Primary is never a text colour.
- DESIGN-10 [o] Hierarchy comes from the brown steps of DESIGN-2 (ink → ink-2 → sub → line → fill), never from a second hue. Selected, earned and healthy states use ink or ink-2.
- DESIGN-11 [o] Name and logo
  - The product name shown to the owner is 멍보기, including the page title.
  - Logo: the dog head whose collar line runs on as a leash and writes 멍보기 by hand. Collar, leash and the consonant ㅁ are primary; the rest is ink.
  - The logo appears on the login page only, never on another screen. Elsewhere nothing replaces it: the screen title leads.
- DESIGN-12 [o] Login page layout, top to bottom: logo, one friendly line, ID field, password field, 로그인 button. Only the empty-field message of AUTH-1 may join them, and the page has no picture besides the logo.
  - The button sits directly under the password field, full width.
  - The group starts in the upper part of the screen and the free space is left below the button. ← the on-screen keyboard covers the lower part; a vertically centred group floats
  - Each field has a visible label above it, and is card-coloured with a brown border. Primary stays on the logo and the button only.

## flow
- first visit: login → dog setup → Home
- log out: My dog → login
- walk: Home → Walking(pause|resume) → Walk result → Home
- review: History → walk detail

## chg
- r1 261224 initial
- r2 261225 DESIGN-2✎ cream #fbf5ec, accent #e9773a, soft, leaf → warm grey #f4f2ee, brown steps, primary #aec466; DESIGN-7✎ warm-companion generated artwork → one-line pen drawing; DESIGN-8✎ more exclusions; DESIGN-9+ DESIGN-10+ DESIGN-11+
- r3 261225 DESIGN-11✎ logo on the dog setup screen → on the login page only; DESIGN-6✎ dog setup first → login first, then dog setup; DESIGN-7✎ walking dog on History → on History and the login page
- r4 261225 DESIGN-7✎ walking dog on History and the login page → on History only; DESIGN-12+
