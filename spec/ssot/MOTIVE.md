---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2]
---
# MOTIVE Motivation
> r3 | What makes the owner want to walk the dog: goal progress, stamps, streak, greetings, paw steps.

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
- MOTIVE-10 [o] 멍보 (paw steps): the app counts the dog's steps as an estimate from walked distance. ← the app is named after 만보기; a number that belongs to the dog sets it apart from distance trackers
  - 멍보 = walked distance ÷ the paw-step length of the dog's size, rounded down. Four paws: every paw landing is one 멍보.
  - Paw-step length: small 0.10 m, medium 0.16 m, large 0.24 m. Starting estimates.
  - Size comes from the breed the owner entered →~DOG-1: a known breed name gives its size; an unknown or empty breed counts as small.
  - Always shown as an estimate ("약"), never as a measurement. →~VISION-2 No sensor is used.
  - Shown live on the Walking screen, for the walk on the result screen and as today's total on Home. →~WALK-3/8
  - 만보: when today's 멍보 reach 10,000, Home and the result screen celebrate it in one line. Below it nothing is said. →!MOTIVE-1
  - Side by side: the result screen shows the owner's estimated steps for the same walk (distance ÷ 0.65 m, rounded down, "약") beside the dog's 멍보 and says how many times more the dog stepped, to one decimal. Not shown for a walk shorter than 100 m.
  - My dog says which size the count uses, in one line.
  - Past walks are counted from their saved distance with the dog's current size. Nothing new is stored.
- MOTIVE-9 [o] Not in v1: push notifications or reminders, friends, rankings, badges beyond the daily stamp, points.

## chg
- r1 261224 initial
- r2 261225 MOTIVE-10+ 멍보: estimated paw steps from distance and breed size, with the 만보 line
- r3 261225 MOTIVE-10✎ dog's count alone→the result screen also shows the owner's estimated steps and how many times more the dog stepped
