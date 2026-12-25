---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2]
---
# MOTIVE Motivation
> r2 | What makes the owner want to walk the dog: goal progress, stamps, streak, greetings.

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
- MOTIVE-8 [o] Home shows this week's total distance, the best single-walk distance and the dog's steps today.
  - The dog's steps today are the sum over the walks of the day →= MOTIVE-7 that have them →= WALK-16.
  - Before the first such walk of the day the card invites to walk; it never shows a zero. →! MOTIVE-1
- MOTIVE-9 [o] Not in v1: push notifications or reminders, friends, rankings, badges beyond the daily stamp, points.

## chg
- r1 261224 initial
- r2 261225 MOTIVE-8✎ week total and best walk → plus the dog's steps today
