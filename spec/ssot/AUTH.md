---
gusta-kind: ssot
gusta-parent: VISION
gusta-first: [1, 2, 3, 7]
---
# AUTH Login and logout
> r2 | How the owner enters and leaves the app while there is no account behind it.

## decisions
- AUTH-1 [o] Signing in is a state of this device: the login page asks for an ID (아이디) and a password (비밀번호), and pressing 로그인 with both filled always succeeds. ← there is no backend to check an account against →= ARCH-5
  - Any text is accepted. No length, character or match rule applies to either field.
  - With an empty field it does not sign in: the page names the first empty field in one friendly line and puts the cursor there. An ID of spaces only counts as empty. ← fields that may be skipped look broken
  - The 로그인 button is never disabled. ← a greyed-out button does not say what is missing
- AUTH-2 [o] While signed out every address opens the login page. While signed in the login page leads to Home.
  - The signed-in state is kept on the device until logout, across reloads and closed tabs.
  - State that cannot be read counts as signed out. State that cannot be saved still signs in, until the app is closed.
  - After login an unfinished walk is offered first →= WALK-7, else dog setup when no dog is saved, else Home.
- AUTH-3 [o] Logout is a secondary button at the bottom of My dog and returns to the login page.
  - It deletes no dog, walk or unfinished walk; all of it is there after the next login.
  - It asks for no confirmation. ← nothing is lost
  - When the signed-in state cannot be cleared the owner stays signed in and is told so.
- AUTH-4 [o] Login protects nothing in v1: anyone holding the phone can sign in. The app never claims that it keeps the data private.
- AUTH-5 [o] Not in v1: accounts, checking the ID or password, sign-up, finding a lost ID or password, social login, several users on one device, sync between devices.
- AUTH-6 [?] Real authentication, accounts and the personal-data policy that comes with them.
- AUTH-7 [o] What is typed on the login page never leaves that page. ← nothing checks it, so keeping it would only be a risk
  - The app does not store, send, log or put into the address the ID or the password, and forgets both once signed in.
  - The password is masked. Its placeholder says that any text will do. ← a field that checks nothing invites a real password
  - The page asks the browser not to fill in or remember either field. The browser may still offer to.

## flow
- enter: open app → signed in(yes|no → login) → unfinished walk(offer|none) → dog saved(Home|dog setup)
- leave: My dog → log out → login

## chg
- r1 261225 initial
- r2 261225 AUTH-1✎ a lone 로그인 button, no input → ID and password fields, both filled, any text accepted; AUTH-5✎ password login → checking the ID or password, + sign-up and account recovery; AUTH-7+
