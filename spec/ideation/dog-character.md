---
gusta-kind: ideation
---
# IDEATION dog-character
> st:ready@261225 | stage:3 | Pick one cute dog character for the app's artwork, or drop the artwork.

## vision
The dog is the main character of the app (DESIGN-1). The owner saw the generated artwork of Yammy run muxtlg4p and rejected its look: it reads as AI-made illustration. They want a cute character instead and would rather have no artwork than that style. Audience and protected value: VISION-1..3@1.

## explored
- [o] Whole visual concept is one-line drawing: every picture and the logo look drawn with a single hand-held pen stroke, dark-brown line, one orange accent, no fills ← owner chose the one-line dog (round 3, 09); the reason given across rounds is that it looks hand-drawn
- [o] Several dog breeds drawn in that one hand, instead of a single mascot ← owner asked for the chosen dog as many breeds
- [o] A logo for the product name 멍보기 (mungboki) in the same one-line hand ← owner asked for it
- [o] Breeds kept: maltese, toy poodle, pomeranian, jindo, dachshund, bichon frise, chihuahua, french bulldog (round 4 ids 01-04, 06, 07, 09, 10 on branches ab/dog-character-4/a to e) ← owner adopted all but two
- [x] Welsh corgi and golden retriever drawings (round 4 ids 05, 08) ← owner dropped them
- [x] Logos L1 (dog head whose line writes 멍보기, small mungboki below) and L3 (stacked dog head over 멍보기, for the app icon), on branch ab/dog-character-4/f ← owner later chose P3 as the logo; the app icon is undecided
- [x] Logos L2 (cursive Latin wordmark) and L4 (dog inside the letter) ← owner kept L1 and L3
- [x] Logos M1-M4 (dog joined to block-print 멍보기 by an added underline, branch ab/dog-character-4/f) ← owner: joining dog and Korean letters made the quality drop
- [x] Logos N1-N4, the join kept and the letters as thin pen handwriting in the dog's line weight: N1 (leash writes 멍보기) and N2 (walking dog, tail writes 멍보기) read correctly; N3 (stacked) and N4 (signature) read 엉보기 and are reference only. The Codex session rejected its own takes, so they exist only in the sketch page, not on a branch. Owner asked for Gemini first; it is not installed or signed in on this server
- [o] Logo P3 (branch ab/dog-character-4/f, logo-candidates/P3): the leash line leaves the collar in the accent colour, draws ㅁ of 멍 in that colour and continues in pen brown as 멍보기 with 보 and 기 joined ← owner chose it after asking for joined letters and the leash colour carried to ㅁ
- [x] Logos P1 and P2 (all syllables joined, ㅁ turning brown on its right side) ← owner chose P3
- [o] Primary colour is a green ← owner: the first ten candidates look like default Google apps, not refined
- [x] Primary colour candidates of the first round: orange #e9773a (current), terracotta #c2543a, honey yellow #e2a41f, grass green #5c9a4a, forest green #2f6b4f, sky blue #3a8fd0, sunset coral #ea6a5a, ballpoint blue #2f4fb5, leash red #d2423a, pen brown #3b2a20 ← owner: they look like default Google apps
- [o] Primary colour is matcha green #aec466 (brown text on it 7.1:1; on the warm grey background 1.7:1, so thin lines in it are faint) ← owner chose the lightest of three steps; dark text must read well on it
- [x] Matcha steps #8a9f45 and #9db353 ← owner chose #aec466
- [x] Greens moss olive #6b7a3c, sage #5f8468, jade #2f8a70, pine forest #2d5f47, evergreen #1e5952 ← owner chose matcha
- [o] Background is warm grey #f4f2ee ← owner decided
- [o] UI is led by dark brown; hierarchy comes from tonal steps of that brown, not from extra colours ← owner: it should look refined
- [o] The primary colour is used on at most three places per screen unless the case is special; text on it is dark brown ← owner: the primary colour must not be overused
- [x] Cool grey background #eff1f4 and per-colour paper tints ← owner chose warm grey
- [x] Painterly gouache and crayon picture-book illustrations (Yammy muxtlg4p candidates 1, 4, 5, 6, 7) ← owner: they look AI-made
- [x] Flat sticker, pixel art and geometric logo mascots (round 1 a, d, e) ← owner kept only the hand-drawn-looking styles
- [x] Round minimal blobs and clean monoline (round 1 b, f; round 2 01-04, 07-10) ← owner liked only the pen doodles of rounds 1 and 2
- [x] The other pen doodles of round 3 (01-08, 10) ← owner chose 09
- [x] No artwork at all ← the owner kept the one-line set

## shape
- flow: six character candidates shown in the real Home and setup screens → owner keeps one or none → artwork tasks redone in the kept style
- v1: one-line style for every picture and the logo; several breeds / not: animation

## views
- [o] colour-rule: login canvas and Home example in matcha, warm grey and brown steps, logo candidates below → index.html
- [x] rounds: character sheets of rounds 1-4 and the first logo page ← their kept pictures live on the ab/dog-character branches

## prototype
- [o] maltese: face and walking pictures of the Maltese → ab/dog-character-4/a
- [o] logo-p3: leash logo P3 → ab/dog-character-4/f
- [x] others: remaining variants of rounds 1-4 ← not chosen; breeds 03, 04, 06, 07, 09, 10 stay on ab/dog-character-4/b to e for a later breed choice

## domains
- [o] DESIGN: colour tokens, one-line artwork rule, primary-colour limit, brown hierarchy, name and logo →DESIGN
- [x] ARCH: ARCH-8 stays as it is ← the chosen pictures are generated raster, which ARCH-8 already requires
- [?] DOG: a breed field that picks the dog's picture among the eight kept breeds
- [?] DESIGN: the square app icon

## open
- Square app icon: keep the current one, reuse L3, or draw a stacked mark in the P3 hand? Out of v1 for now (DESIGN-8).
- Does the owner's dog breed pick the picture, which would add a breed field to the dog profile (DOG)? v1 shows the Maltese only (DESIGN-7).
- Do Yammy candidates 2 (app icon) and 3 (touch states) still land?
- The five brown step values in DESIGN-2 are a draft the owner has not reviewed one by one.
