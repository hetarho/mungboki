---
gusta-kind: ssot
gusta-parent: none
gusta-first: [1, 2, 3, 5, 7, 13, 9]
---
# ARCH Architecture
> r5 | Stack, structure, conventions and verification for the dog-walk web app.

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
  - server: Node.js (ESM) + Express 5, in `server/`. It serves the built web app →= ARCH-11. No v1 feature calls its API; that stays for the later Supabase-backed API.
  - routing: React Router
  - package manager: npm, one lockfile per package
- ARCH-3 [o] Location and distance: browser Geolocation API (`watchPosition`) only.
  - Owner's steps come from one step-source interface in `web/src/domain/`, handed out by the composition point. ← browsers expose no step-counter API; a real counter must be able to replace the stand-in without touching screens or records
  - v1 implements it by deriving steps from the walked GPS distance. →= WALK-15
  - Tracking runs only while the page is open and the screen is on. No background tracking.
- ARCH-4 [o] Map: Leaflet with OpenStreetMap tiles. The map must cost nothing. ← free and needs no API key; Kakao/Naver maps show Korean alleys in more detail but need a key and quota
- ARCH-5 [o] Data storage: on the device, behind repository interfaces. No accounts; signing in is a state of the device →= AUTH-1. ← no Supabase URL or key is configured for this project
  - Each kind of data (dog, walks, active walk session, signed-in state) has one repository interface in `web/src/domain/`.
  - v1 implements them with browser storage in `web/src/data/`. Stored values carry a schema version.
  - UI and logic depend on the interfaces only, and receive the implementation from one composition point. Moving to Supabase means adding implementations and changing that point, nothing else.
  - Clearing browser data erases the records. The app says so on the My dog screen.
- ARCH-6 [o] Folder structure
  - `web/src/domain/`: types, repository interfaces, pure logic
  - `web/src/data/`: repository implementations and browser I/O adapters (storage, geolocation, clock)
  - `web/src/features/<name>/`: one folder per screen group (login, home, walk, history, dog)
  - `web/src/ui/`: shared presentational components and design tokens
  - `web/src/app/`: routing, composition point, app shell
  - `server/src/`: HTTP API and delivery of the built `web/dist/`
  - `spec/`: planning source of truth
- ARCH-7 [o] Module boundaries
  - Pure logic (distance math, walk-session state, goal and streak rules) takes plain data and returns plain data.
  - I/O (Geolocation, network, storage, clock) lives at the edge and is passed in.
  - Dependencies point one way: app → features → domain, and data → domain. `domain` imports nothing from the other folders. Features never import `data` directly or each other.
  - The server never imports from `web/`.
- ARCH-8 [o] Image assets ← owner's rule
  - Illustrations, characters and decorative art are generated through Codex as high-quality raster assets.
  - No crude hand-drawn SVG artwork. Plain UI icons may come from an icon library.
- ARCH-9 [o] Verification
  - task, before each done commit: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`
  - batch, before code push or final completion: `npm --prefix web run lint && npm --prefix web run build && npm --prefix web test && node --check server/src/index.js`
  - CI, after code push: none
  - prepare: `npm --prefix web ci && npm --prefix server ci`
  - No automated E2E before production.
- ARCH-10 [o] Test policy: Vitest unit tests for pure logic that lint and type checks cannot prove (distance math, walk-session transitions, stamp and streak rules, stored-data versioning). No tests that only mirror markup or source strings.
- ARCH-11 [o] Deployment: the GUSTA server hosts the product live from the release branch. ← the owner asked to run it live
  - One process, the server of ARCH-2, serves `web/dist/` and answers every app address with the app's page. It listens on 127.0.0.1 at `$PORT`, behind the host's HTTPS proxy.
  - Live is served over HTTPS, which the Geolocation API requires.
  - Each publishing is approved by the owner. Branches under test are still opened as GUSTA previews.
- ARCH-12 [o] CI/CD: none for the prototype.
- ARCH-13 [o] Code conventions
  - TypeScript strict; no `any`, no non-null assertion on external data. Data read from storage or the browser is validated before use.
  - One responsibility per module; a component renders, a hook wires, domain functions decide.
  - Named exports. File names: `PascalCase.tsx` for components, `camelCase.ts` otherwise.
  - Tunable numbers are named constants in one config module per domain area, never inline literals.
  - Expected failures (permission refused, storage full, no signal) are returned as typed results, not thrown.
  - No dead code, no commented-out code, no speculative abstraction beyond the repository interfaces of ARCH-5 and the step source of ARCH-3.

## constraints
- Web only: anything a browser cannot do (health data, background location) is out of scope. The missing step counter is stood in for by ARCH-3.

## chg
- r1 261224 initial
- r2 261224 ARCH-1 supports both Chrome on Android and Safari on iOS; ARCH-2 drops the no-paid-service rule (the free requirement covers the map only, ARCH-4); ARCH-11 decided: preview-only testing for the MVP
- r3 261224 ARCH-5 decided: device storage behind repository interfaces, Supabase later; ARCH-2 adds routing and marks the server unused in v1; ARCH-6 ARCH-7 folder layout and dependency direction; ARCH-9 adds unit tests; ARCH-10 Vitest; ARCH-13+ code conventions
- r4 261225 ARCH-3✎ no step counting → owner's steps from one replaceable step source, derived from distance in v1; ARCH-5✎ no sign-in → no accounts, signed-in state on the device; ARCH-6✎ + login feature folder; ARCH-13✎ abstraction exception + step source; constraint on the step counter follows ARCH-3
- r5 261229 ARCH-11✎ preview only, no hosting → hosted live by the GUSTA server; ARCH-2✎ ARCH-6✎ the server serves the built web app
