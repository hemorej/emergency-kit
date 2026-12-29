# Review guide

Emergency Kit Planner: a static, offline-capable page (`index.html` and `sw.js`) that builds an emergency checklist.
There are no automated tests, so read behaviour changes carefully.

## What to report

Report **medium severity and above**.

- **High:** unsafe preparedness advice or a badly wrong amount (water, food, medication, weight); lost answers or
  ticks; script injection; a page that fails to load or stays stale offline.
- **Medium:** user-visible wrong behaviour in realistic use. For example: an item missing from or wrongly on a list;
  text left in English in French or Spanish; a control unusable by keyboard or on a phone; a broken print layout.

No nits. Put style and wording issues together in one short lower-priority note at the end, or leave them out.

## Reporting bar

- Give the trigger, the wrong result, its impact and a suggested fix.
- Say what you assumed if you could not verify something.
- Skip speculative refactors and code the change neither touches nor affects. Finding nothing is fine.

## Repo rules

The rules in `CLAUDE.md` under "Rules that are easy to break" all apply. Also:

- Saved state may be old, partial or hand-edited; it must not break the page.
- Insert values as text, never as HTML.
- No new dependencies, build step, tracking or third-party requests.
- A behaviour change updates `README.md`, `CLAUDE.md` or this file in the same pull request.

## Past incidents

Already fixed. Check that a change does not bring one back.

- The go-bag and home lists shared item ids, so ticking one ticked the other.
