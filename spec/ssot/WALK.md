---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2, 3]
---
# WALK Walk session and records
> r2 | Recording a walk by GPS and keeping its record.

## decisions
- WALK-1 [o] A walk is one session: start → walking → (paused ↔ walking) → finished. Only one session runs at a time.
- WALK-2 [o] Distance is the sum of GPS position changes while walking.
  - Paused time adds no distance and no duration.
  - A position reading too inaccurate, or a jump no dog walk could make, is ignored instead of added.
  - Standing still adds no distance (small GPS drift is ignored).
- WALK-3 [o] The Walking screen shows the route on the map, distance (km, two decimals), estimated paw steps →=MOTIVE-10, elapsed time, pace per km and progress toward the daily goal.
- WALK-4 [o] Location permission
  - Asked when the owner starts the first walk, with one line saying why.
  - Refused or unavailable: the walk does not start; the screen says how to allow location. No fake distance.
- WALK-5 [o] GPS signal state is always visible while walking (good / weak / lost). When lost, the timer keeps running and distance waits for the signal.
- WALK-6 [o] The screen stays awake while walking where the browser allows it. The owner is told once that recording stops if the screen turns off or the app is left. →= ARCH-3
- WALK-7 [o] A walk interrupted by a reload or a closed tab is offered back on next open: continue or finish with what was recorded. Never silently lost.
- WALK-8 [o] Finishing a walk saves a record: start time, duration, distance, route. The result screen shows them with the walk's estimated paw steps →=MOTIVE-10, the goal outcome and today's stamp. →= MOTIVE-2
- WALK-9 [o] A walk shorter than the minimum counted distance is saved to History but earns nothing. →= MOTIVE-2
- WALK-10 [o] History lists finished walks, newest first: date, distance, duration. A walk opens to its route on the map.
- WALK-11 [?] Deleting a walk record. Not offered in v1 until the owner decides how deletion affects stamps and streaks.
- WALK-12 [o] Route data stays on the device. →= ARCH-5 Map tiles are requested from the map provider, which sees the viewed area.
- WALK-13 [o] Not in v1: step counting by sensor (the estimate of MOTIVE-10 is not a measurement), background recording, manual distance entry, sharing a route.

## flow
- walk: start → permission(granted|refused) → walking(pause|resume) → finish → result
- recover: open app → unfinished walk found → (continue|finish)

## chg
- r1 261224 initial
- r2 261225 WALK-3✎ adds estimated paw steps to the Walking screen; WALK-8✎ adds them to the result screen; WALK-13✎ step counting→step counting by sensor
