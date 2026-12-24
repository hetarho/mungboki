---
gusta-kind: ssot
gusta-parent: none
gusta-first: [1, 2, 3, 9]
---
# ARCH Architecture
> r2 | Stack, structure, conventions and verification for the dog-walk web app.

## decisions
- ARCH-1 [o] Product stage and support scope
  - product-stage: prototype
  - supported-browsers: latest stable Chrome on Android and latest stable Safari on iOS
  - supported-platforms: mobile web only
  - supported-app-versions: none (no installed app client)
  - excluded-support: desktop layouts, other mobile browsers, older OS and browser versions, native apps
  - support-review: before the first outside user
  - validation-baseline: unresolved until the actual Chrome and Safari versions are checked
- ARCH-2 [o] Stack ← the owner restarted from React web + Node.js server
  - web: React 19 + TypeScript + Vite, in `web/`
  - server: Node.js (ESM) + Express 5, in `server/`
  - package manager: npm, one lockfile per package
- ARCH-3 [o] Location and distance: browser Geolocation API (`watchPosition`) only.
  - No step counting.
  - Tracking runs only while the page is open and the screen is on. No background tracking.
- ARCH-4 [o] Map: Leaflet with OpenStreetMap tiles. The map must cost nothing. ← free and needs no API key; Kakao/Naver maps show Korean alleys in more detail but need a key and quota
- ARCH-5 [?] Data storage and sign-in. Recommended: Supabase free tier (Postgres + Auth) reached through the server. Alternative: no sign-in, records kept on the device only.
- ARCH-6 [o] Folder structure
  - `web/src/`: UI and browser I/O
  - `server/src/`: HTTP API
  - `spec/`: planning source of truth
- ARCH-7 [o] Module boundaries
  - Pure logic (distance math, walk-session state, goal and streak rules) takes plain data and returns plain data.
  - I/O (Geolocation, network, storage, clock) lives at the edge and is passed in.
  - Dependencies point one way: UI → logic → nothing. The server never imports from `web/`.
- ARCH-8 [o] Image assets ← owner's rule
  - Illustrations, characters and decorative art are generated through Codex as high-quality raster assets.
  - No crude hand-drawn SVG artwork. Plain UI icons may come from an icon library.
- ARCH-9 [o] Verification
  - task, before each done commit: `npm --prefix web run lint && npm --prefix web run build && node --check server/src/index.js`
  - batch, before code push or final completion: `npm --prefix web run lint && npm --prefix web run build && node --check server/src/index.js`
  - prepare: `npm --prefix web ci && npm --prefix server ci`
  - No automated E2E before production.
- ARCH-10 [o] Test policy: add a unit test only where pure logic can be wrong in a way lint and type checks miss (distance math, streak rules). No test runner is installed until the first such test.
- ARCH-11 [o] Deployment: no hosting for the MVP. Testers open a GUSTA hyper preview of the branch under test.
  - The preview is served over HTTPS, which the Geolocation API requires.
  - Hosting is chosen before the first user outside the team.
- ARCH-12 [o] CI/CD: none for the prototype.

## constraints
- Web only: anything a browser cannot do (step counter, health data, background location) is out of scope.

## chg
- r1 261224 initial
- r2 261224 ARCH-1 supports both Chrome on Android and Safari on iOS; ARCH-2 drops the no-paid-service rule (the free requirement covers the map only, ARCH-4); ARCH-11 decided: preview-only testing for the MVP
