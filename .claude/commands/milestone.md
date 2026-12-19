---
description: Start or continue a roadmap milestone (e.g. /milestone M1)
argument-hint: <M0|M1|M2|M3|M4|M5>
---

Work on milestone $ARGUMENTS from `docs/ROADMAP.md`.

1. Re-read `CLAUDE.md`, `docs/GAME_RULES.md` and the milestone section in `docs/ROADMAP.md`.
2. Tell me (in Vietnamese) your plan in 3–6 bullets and which files you will create or change. Wait for my OK.
3. Implement it. Write tests alongside the code.
4. Run `npm run build && npm run test` (and `npm run verify:levels` if the engine changed). Fix until green.
5. Summarize in Vietnamese: what was done, what I should test by hand, and anything left open.
