---
gusta-kind: ideation
---
# IDEATION dog-character
> st:open@261225 | stage:1 | Pick one cute dog character for the app's artwork, or drop the artwork.

## vision
The dog is the main character of the app (DESIGN-1). The owner saw the generated artwork of Yammy run muxtlg4p and rejected its look: it reads as AI-made illustration. They want a cute character instead and would rather have no artwork than that style. Audience and protected value: VISION-1..3@1.

## explored
- [o] Whole visual concept is one-line drawing: every picture and the logo look drawn with a single hand-held pen stroke, dark-brown line, one orange accent, no fills ← owner chose the one-line dog (round 3, 09); the reason given across rounds is that it looks hand-drawn
- [o] Several dog breeds drawn in that one hand, instead of a single mascot ← owner asked for the chosen dog as many breeds
- [o] A logo for the product name 멍보기 (mungboki) in the same one-line hand ← owner asked for it
- [o] Breeds kept: maltese, toy poodle, pomeranian, jindo, dachshund, bichon frise, chihuahua, french bulldog (round 4 ids 01-04, 06, 07, 09, 10 on branches ab/dog-character-4/a to e) ← owner adopted all but two
- [x] Welsh corgi and golden retriever drawings (round 4 ids 05, 08) ← owner dropped them
- [o] Logos kept: L1 (dog head whose line writes 멍보기, small mungboki below) and L3 (stacked dog head over 멍보기, for the app icon), on branch ab/dog-character-4/f ← owner adopted both
- [x] Logos L2 (cursive Latin wordmark) and L4 (dog inside the letter) ← owner kept L1 and L3
- [x] Logos M1-M4 (dog joined to block-print 멍보기 by an added underline, branch ab/dog-character-4/f) ← owner: joining dog and Korean letters made the quality drop
- [x] Logos N1-N4, the join kept and the letters as thin pen handwriting in the dog's line weight: N1 (leash writes 멍보기) and N2 (walking dog, tail writes 멍보기) read correctly; N3 (stacked) and N4 (signature) read 엉보기 and are reference only. The Codex session rejected its own takes, so they exist only in the sketch page, not on a branch. Owner asked for Gemini first; it is not installed or signed in on this server
- [o] Logo P3 (branch ab/dog-character-4/f, logo-candidates/P3): the leash line leaves the collar in the accent colour, draws ㅁ of 멍 in that colour and continues in pen brown as 멍보기 with 보 and 기 joined ← owner chose it after asking for joined letters and the leash colour carried to ㅁ
- [x] Logos P1 and P2 (all syllables joined, ㅁ turning brown on its right side) ← owner chose P3
- [o] Primary colour is a green ← owner: the first ten candidates look like default Google apps, not refined
- [x] Primary colour candidates of the first round: orange #e9773a (current), terracotta #c2543a, honey yellow #e2a41f, grass green #5c9a4a, forest green #2f6b4f, sky blue #3a8fd0, sunset coral #ea6a5a, ballpoint blue #2f4fb5, leash red #d2423a, pen brown #3b2a20 ← owner: they look like default Google apps
- [o] Primary colour is matcha green, lighter than the first candidate #8a9f45 ← owner: dark text must read well on it
- [?] How much lighter: #8a9f45 (as shown, brown text 4.6:1), #9db353 (5.9:1, recommended) or #aec466 (7.1:1); lighter steps fade on thin lines over the grey background (2.6, 2.1, 1.7:1)
- [x] Greens moss olive #6b7a3c, sage #5f8468, jade #2f8a70, pine forest #2d5f47, evergreen #1e5952 ← owner chose matcha
- [o] Background is warm grey #f4f2ee ← owner decided
- [o] UI is led by dark brown; hierarchy comes from tonal steps of that brown, not from extra colours ← owner: it should look refined
- [o] The primary colour is used on at most three places per screen unless the case is special; text on it is dark brown ← owner: the primary colour must not be overused
- [x] Cool grey background #eff1f4 and per-colour paper tints ← owner chose warm grey
- [x] Painterly gouache and crayon picture-book illustrations (Yammy muxtlg4p candidates 1, 4, 5, 6, 7) ← owner: they look AI-made
- [x] Flat sticker, pixel art and geometric logo mascots (round 1 a, d, e) ← owner kept only the hand-drawn-looking styles
- [x] Round minimal blobs and clean monoline (round 1 b, f; round 2 01-04, 07-10) ← owner liked only the pen doodles of rounds 1 and 2
- [x] The other pen doodles of round 3 (01-08, 10) ← owner chose 09
- [?] No artwork at all ← not needed if a set is kept; stays open until the owner accepts the breed set

## shape
- flow: six character candidates shown in the real Home and setup screens → owner keeps one or none → artwork tasks redone in the kept style
- v1: one-line style for every picture and the logo; several breeds / not: animation

## views
- -

## prototype
- -

## domains
- [?] DESIGN: character style rule next to DESIGN-7, and what replaces the artwork if none is kept
- [?] ARCH: ARCH-8 says generated high-quality raster; a flat mascot may suit vector output, to be decided with the kept candidate

## open
- Which brown tonal steps become tokens? The mock uses #3b2a20, #5c483b, #7a685b, #b9aca1, #e4ddd5; the owner has not reviewed the values.
- What counts as a special case that may exceed three primary-colour places per screen?
- Does P3 replace L1 as the horizontal logo, and what is the square app icon now: L3 as kept, or a stacked version redrawn in the P3 hand?
- Which primary color is kept? It replaces DESIGN-2 `accent` and decides the accent stroke of every picture and of both logos.
- Which kept breed stands where one picture is needed (default avatar, Home hero, History empty state, stamp)?
- Does the owner's dog breed pick the picture, which would add a breed field to the dog profile (DOG)?
- Is 멍보기 the product name shown in the app? The page title is currently 강아지 산책.
- Is a login page wanted in the product? It was only the canvas for the color comparison; the app has no accounts (ARCH-5).
- Do Yammy candidates 2 (app icon) and 3 (touch states) still land? The icon would be redrawn from logo L3.
