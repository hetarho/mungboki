---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2, 3]
---
# WALK Walk session and records
> r6 | Recording a walk by GPS, keeping its record, the dog's steps and the territory the walks add up to.

## decisions
- WALK-1 [o] A walk is one session: start → walking → (paused ↔ walking) → finished. Only one session runs at a time.
- WALK-2 [o] Distance is the sum of GPS position changes while walking.
  - Paused time adds no distance and no duration.
  - A position reading too inaccurate, or a jump no dog walk could make, is ignored instead of added.
  - Standing still adds no distance (small GPS drift is ignored).
- WALK-3 [o] The Walking screen shows the route on the map, distance (km, two decimals), elapsed time, pace per km, the dog's steps so far →= WALK-16 and progress toward the daily goal.
- WALK-4 [o] Location permission
  - Asked when the owner starts the first walk, with one line saying why.
  - Refused or unavailable: the walk does not start; the screen says how to allow location. No fake distance.
- WALK-5 [o] GPS signal state is always visible while walking (good / weak / lost). When lost, the timer keeps running and distance waits for the signal.
- WALK-6 [o] The screen stays awake while walking where the browser allows it. The owner is told once that recording stops if the screen turns off or the app is left. →= ARCH-3
- WALK-7 [o] A walk interrupted by a reload or a closed tab is offered back on next open: continue or finish with what was recorded. Never silently lost.
- WALK-8 [o] Finishing a walk saves a record: start time, duration, distance, route, the owner's steps and the step ratio →= WALK-16. The result screen shows them with the goal outcome, today's stamp →= MOTIVE-2 and the territory the walk added →= WALK-14.
  - While the dog profile cannot be read, the walk is not saved yet and stays unfinished. The owner tries again, or chooses to save it without the dog's steps and with the default goal →= DOG-2.
  - A saved walk whose unfinished copy is still offered back →= WALK-7 can be finished again. It stays one record and keeps the goal and the step ratio of its first finish. It never loses route or gets shorter, unless the owner chooses so below.
  - Continuing such a walk goes on from everything already walked: the saved record and what only the copy holds. While it cannot be checked whether the walk was saved, it can be finished but not continued. ← the copy may lack the last seconds of the record
  - When the record and the copy each hold route the other lacks, they are joined into one walk before it is offered: the record's route, then the copy's own part. The part they share counts once.
  - A joined walk takes the longer of the two walking times, so no time is counted twice. ← nothing tells how much of the record's last seconds the copy holds too, so a few seconds (normally up to 5 s) can be missing
  - They are joined only when the length of the shared part is certain: both begin with the same route, the copy's own part was walked after the record ended, and the record ran without a break (pause, hidden page, jump). Otherwise, also when they share no beginning at all, the owner is asked which of the two to keep. ← a guess would record distance nobody walked
  - The question shows for each of the two its distance, its time and roughly how much route only it holds, and says that the other one's own part is lost. Neither is preselected, and both stay stored until the owner continues or finishes with the chosen one.
- WALK-9 [o] A walk shorter than the minimum counted distance is saved to History but earns nothing. →= MOTIVE-2
- WALK-10 [o] History opens with the territory card →=WALK-14 and lists finished walks, newest first: date, distance, duration. A walk opens to its route on the map.
- WALK-11 [?] Deleting a walk record. Not offered in v1 until the owner decides how deletion affects stamps and streaks.
- WALK-12 [o] Route data stays on the device. →= ARCH-5 Map tiles are requested from the map provider, which sees the viewed area.
- WALK-13 [o] Not in v1: background recording, manual distance entry, sharing a route.
- WALK-14 [o] Territory (영역): all saved routes together are the dog's territory, and ground walked for the first time is called out. ← a dog knows its neighbourhood as territory; growing it rewards a new street, not more distance
  - Ground is counted in square cells of about 25 m, the same cells on every walk. A cell belongs to the territory once a saved route passes through it.
  - Between two consecutive route points at most 60 m apart the cells on the straight line count too; a longer gap counts its two ends only.
  - Lengths are approximate: number of cells × cell size, rounded down to 10 m, always shown with "약".
  - Result screen: one line when the walk added 50 m or more of new territory; the first walk ever is worded as the start of the territory. Below 50 m nothing is said. →!MOTIVE-1
  - History opens with a territory card: every saved route on one map fitted to all of them, with the territory size so far. No card before the first route.
  - Derived from the saved routes each time; nothing is stored and nothing leaves the device. →=WALK-12
  - The size of what a walk added is always given in metres. A walk of an earlier day is worded with 이날 instead of 오늘. →= MOTIVE-7
  - While a saved walk cannot be read, the result screen says nothing about territory. ← ground of the unreadable walk would be announced as new
- WALK-15 [o] Owner's steps of a walk are supplied by the step source of ARCH-3 and saved with the walk.
  - v1 derives them: walked distance ÷ owner stride (0.7 m, the same value as in DOG-7), rounded down. Ignored readings, drift and pauses therefore add no steps. →= WALK-2
  - They are treated as the owner's step count everywhere. While they are derived, step numbers are shown with "약".
  - A walk saved without steps stays readable and shows none. Steps are never filled in afterwards.
- WALK-16 [o] Dog's steps (멍보) = owner's steps × step ratio, rounded to a whole step. The ratio is the observed one, else the default. →! DOG-7 DOG-8
  - The ratio in force when the walk finishes is saved with the walk, so a later profile change leaves past walks alone.
  - Shown live on Walking, on the walk result together with the owner's steps and the ratio they were multiplied by, and as today's total on Home →= MOTIVE-8. Not shown in History.
  - The number carries the unit 멍보 and, where there is room, the dog's name.
  - With no ratio (no weight and no observed entry) no dog's steps are shown; Walking stays silent, and the result and Home invite the owner to add the weight on My dog.
  - The dog's steps never count toward goal, stamp or streak. →= MOTIVE-2 MOTIVE-3

## flow
- walk: start → permission(granted|refused) → walking(pause|resume) → finish → result
- recover: open app → unfinished walk found → (record and copy cannot be joined: choose one) → (continue|finish)

## chg
- r1 261224 initial
- r2 261225 WALK-14+ territory from all saved routes; WALK-15+ WALK-16+ owner's steps and dog's steps; WALK-3✎ + dog's steps live; WALK-8✎ goal outcome and stamp → also added territory, steps and ratio; WALK-10✎ list only → territory card above the list; WALK-13✎ step counting no longer excluded
- r3 261225 WALK-8✎ finishing always saves and replaces → not saved while the profile cannot be read, and a second finish keeps the first goal and ratio
- r4 261225 WALK-8✎ a saved walk offered back continues from its unfinished copy → from the saved record
- r5 261225 WALK-8✎ a saved walk offered back continues from its saved record → from the record joined with what only the copy holds; the owner chooses when they cannot be joined
- r6 261225 WALK-8✎ time of a joined walk: what cannot be told apart is left out → the longer of the two times; no shared beginning: covered by "both begin with the same route" → named as a case for asking
