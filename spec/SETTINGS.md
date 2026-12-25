---
gusta-kind: settings
---
# SETTINGS
> Show or change settings with /gusta config (`vibe settings`). Decide unset (?) keys with /gusta init. Missing keys inherit global settings, then package defaults.

- land: main  # branch finished work lands on (gusta-start session end, gusta-self-improve-remote, work groups); current = stay on the branch the work was done on
- land-via: merge  # merge = merge into land (on the remote when push is true); pr = push the work branch and open a PR into land
- deploy: -  # branch the deploy command (vibe deploy, '배포해줘') fast-forwards to land; - = land is the release branch
- push: true  # true = push land to the remote once at session end or loop stop (every push runs remote CI)
- version: off  # auto = when vibe push or vibe deploy moves the release branch (deploy, else land) it adds a commit raising the root package.json version: minor when a SSOT decision is new, else patch; a version a person changed stands (the only way to a major); never with land-via pr; off = the CLI never touches the version
- agent-block: true  # true = gusta keeps its managed block (between the gusta:begin/gusta:end comments) in this project's CLAUDE.md/AGENTS.md — run gusta agent-block after setting it; false = it never writes those files (gusta agent-block --remove deletes an existing block)
