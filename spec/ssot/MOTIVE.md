---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2]
---
# MOTIVE Motivation
> r2 | What makes the owner want to walk the dog: goal progress, stamps, streak, greetings, the dog's diary.

## decisions
- MOTIVE-1 [o] Every motivation element rewards going out, never punishes staying in. ← VISION-3: the owner must want to walk
  - No guilt wording, no red warnings, no lost-progress alarms.
- MOTIVE-2 [o] Daily stamp: a day earns its stamp once the walks finished that day add up to the minimum counted distance (0.3 km). The goal need not be met. ← a low bar keeps a short walk worth starting
- MOTIVE-3 [o] Goal progress: today's total distance against the daily goal, shown as distance and percent. Meeting the goal is celebrated on the result screen and on Home. →= DOG-2
- MOTIVE-4 [o] Streak: the number of consecutive days with a stamp, ending today or yesterday.
  - A day without a stamp ends the streak; the next stamp starts a new one at 1.
  - Today not yet stamped does not break the streak until the day ends.
  - A broken streak is shown as a fresh start, with the best streak kept visible.
- MOTIVE-5 [o] Weekly stamps: Home shows Monday to Sunday of the current week with earned stamps, and today marked.
- MOTIVE-6 [o] Greeting: Home opens with one line in the dog's name that fits the moment (time of day, today's progress, streak). It invites; it does not instruct.
- MOTIVE-7 [o] Days follow the phone's local date. A walk counts for the day it started.
- MOTIVE-8 [o] Home shows this week's total distance and the best single-walk distance.
- MOTIVE-11 [o] Dog's diary: every finished walk has one diary line written by the dog about that walk. ← a record in the dog's voice is what a distance tracker does not have; the dog is the main character →~DESIGN-1
  - The line is chosen from the facts of the walk, the first that applies: first walk ever · farthest walk so far · the walk that completed the day's goal · a second or later walk of the day · shorter than the minimum counted distance · before dawn · at night · long · unhurried · otherwise the time of day.
  - It states only what the record shows. No invented events.
  - Every line is glad about the walk, also a short one. →!MOTIVE-1
  - A situation has more than one line. With the same saved records and the same phone time zone a walk shows the same line on every view: no randomness, no clock.
  - The line may differ after a saved record becomes unreadable or readable again, or after the phone's time zone changes. Accepted, because nothing is stored.
  - While any saved walk cannot be read, no walk is called the first ever or the farthest so far; the other rules apply as usual.
  - Shown on the result screen, on each History row and on the walk detail. History is titled as the dog's diary.
  - Nothing is stored: the line is derived from the saved walk each time.
- MOTIVE-9 [o] Not in v1: push notifications or reminders, friends, rankings, badges beyond the daily stamp, points.

## chg
- r1 261224 initial
- r2 261225 MOTIVE-11+ dog's diary: one line in the dog's voice for every finished walk
