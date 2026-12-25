---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2]
---
# MOTIVE Motivation
> r2 | What makes the owner want to walk the dog: goal progress, stamps, streak, greetings, the dog's weekly letter.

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
- MOTIVE-13 [o] Weekly letter (지난주 편지): during a week, Home shows a short letter from the dog about the week before. ← on Monday the week's stamps and distance start empty; a letter turns the reset into something received
  - Weeks run Monday to Sunday by local date. →=MOTIVE-5 →=MOTIVE-7
  - The letter states last week's facts: how many walks, the total distance, how many stamps, and the weekday of the longest walk.
  - It closes with one line, the first that applies: a stamp on all seven days · more distance than the week before that (only when that week has a walk) · otherwise an invitation to this week.
  - No letter when last week has no walk. Nothing is ever said about a week without walks or about walking less than before. →!MOTIVE-1
  - The card sits below the weekly stamps for the whole week. It cannot be dismissed and nothing is stored.
- MOTIVE-9 [o] Not in v1: push notifications or reminders, friends, rankings, badges beyond the daily stamp, points.

## chg
- r1 261224 initial
- r2 261225 MOTIVE-13+ weekly letter from the dog about the week before
