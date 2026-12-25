---
gusta-kind: ssot
gusta-parent: none
gusta-first: [1, 2, 3]
---
# VISION Product purpose
> r2 | Who this product serves, what it does and what must survive every trade-off.

## decisions
- VISION-1 [o] Audience: people who love their dog but find walking it a chore. Problem: they lack the motivation to go out.
- VISION-2 [o] A dog-walk web app that measures walk distance by GPS, counts the dog's steps from the owner's steps, and motivates the owner to walk the dog.
  - Browsers expose no step-counter API, so the owner's steps are a stand-in until a real counter exists. →= ARCH-3
- VISION-3 [o] The owner must end up wanting to walk the dog. When goals conflict, motivation wins.

## chg
- r1 261224 Initial purpose confirmed by the owner.
- r2 261225 VISION-2✎ no step counting → the dog's steps are counted from the owner's steps
