---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1]
---
# DOG Dog profile, daily goal and step ratio
> r3 | The dog the app is about, its daily walk goal and how many steps it takes per step of the owner.

## decisions
- DOG-1 [o] One dog per device in v1. The profile form requires name, breed and weight; birth year and photo are optional.
  - A dog saved without breed or weight stays readable and usable. The form asks for both at its next save.
- DOG-2 [o] The daily goal is a distance in km, set by the owner. Default 2.0 km, adjustable in 0.5 km steps from 0.5 to 10 km.
- DOG-3 [o] The photo is picked from the phone and kept on the device only. →= ARCH-5 Without a photo the profile shows the default artwork. →= DESIGN-7
- DOG-4 [o] Changing the goal applies from that day on. Past days keep the outcome they had.
- DOG-5 [o] Not in v1: several dogs, weight history, health records, breed-based goal suggestions.
- DOG-6 [o] Breed and weight entry
  - Breed is picked from a select box that lists every breed of DOG-7 when pressed. ← a text field with browser suggestions shows no breeds on phone browsers
  - The breeds are in Korean alphabetical order. 믹스견 stands after them, for a mixed or unknown breed, and the hint under the field points to it.
  - The last option, 직접 입력, shows a text field for a breed not in the list. The breed is saved as typed.
  - Until a breed is picked the box shows a prompt to pick one. The prompt is not a breed and cannot be saved.
  - A saved breed that matches a listed one ignoring spaces opens as that listed breed, and the next save writes the list's spelling. Any other saved breed opens as 직접 입력 with its text unchanged.
  - Weight is in kg, 0.5 to 100, with at most one decimal.
- DOG-7 [o] Default step ratio: how many steps the dog takes while the owner takes one, from breed and weight.
  - One dog step is one landing of a front paw, left or right. ← it can be counted by eye the way the owner's own steps are
  - ratio = owner stride ÷ dog step length, rounded to one decimal
  - owner stride = 0.7 m
  - dog step length = 0.15 m × cube root of the weight in kg × leg factor of the breed
  - The breed name is matched ignoring spaces. A breed not in the table has leg factor 1.0.
  - Without a weight there is no default ratio.
  - Every number here is a starting value, not measured.
  | leg factor | breeds |
  |---|---|
  | 0.7 | 닥스훈트, 웰시 코기 |
  | 0.85 | 시추, 페키니즈, 퍼그, 프렌치 불도그 |
  | 1.0 | 말티즈, 포메라니안, 치와와, 요크셔테리어, 비숑 프리제, 토이 푸들, 미니어처 슈나우저, 스피츠, 비글, 시바견, 코커 스패니얼, 골든 리트리버, 래브라도 리트리버, 믹스견 |
  | 1.1 | 진돗개, 보더 콜리, 사모예드, 시베리안 허스키, 스탠더드 푸들 |
  | 1.2 | 이탈리안 그레이하운드 |
- DOG-8 [o] Observed step ratio: the form asks the owner to watch the dog and enter how many steps it takes while the owner takes one.
  - The entry replaces the default ratio. An empty entry leaves the default in force, and the form shows that default.
  - Optional; 0.5 to 10, with at most one decimal.
  - A changed ratio applies to walks finished from then on. Finished walks keep theirs. →= WALK-16

## chg
- r1 261224 initial
- r2 261225 DOG-1✎ breed optional → breed and weight required by the form, older saved dogs stay valid; DOG-5✎ weight records excluded → weight history excluded; DOG-6+ DOG-7+ DOG-8+ breed and weight entry, default and observed step ratio
- r3 261225 DOG-6✎ breed as text with suggestions → select box of the listed breeds plus 직접 입력; list order, prompt and how saved breeds open
