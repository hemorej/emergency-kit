# CLAUDE.md

Guidance for Claude Code in this repository. See `README.md` for what the app does and where its figures come from.

## Shape

A static, single-user page with no build step, dependencies, tests or server. Keep it that way.

- `index.html`: the whole app (styles, markup, script, embedded font and icons).
- `sw.js`: offline copy. `manifest.json` and `icons/`: installing.
- `handoff/`: archived design notes. `index.html` is the reference.

## Checking a change

There is nothing to install or build. Syntax-check the script, then open `index.html` in a browser:

```bash
awk '/<script>/{f=1;next}/<\/script>/{f=0}f' index.html | node --check
python3 -m http.server   # needed for the service worker
```

Look at phone and desktop widths, light and dark, all three languages, and print.

## Rules that are easy to break

- **Saved data.** State lives in `localStorage` under `emergency-kit-v2`. Returning visitors keep their answers and
  ticks: don't rename the key or item ids, and give new fields a default in `DEFAULTS`.
- **Ticks** are saved as the amount text from `line()[0]`. Changing that text shows the tick as out of date.
  Display wording belongs in `NAMES`, `amountText` and `nameText`.
- **Item ids** are unique across the home (`PLACE`, `FOOD`) and go-bag (`BAG`) lists, or ticks are shared.
- **Three languages.** English is the source. Update French and Spanish (`T`, `ITEM`, `SUB_ITEM`, inline `L()`) in
  the same change. Spanish is Latin American and uses "usted". New static HTML text must also be matched by the
  selector in `translatePage()`.
- **Nothing loads from other servers.** Embed assets. Outbound links are fine.
- **Offline.** A new file the page needs goes in `FILES` in `sw.js`.
- **Re-rendering.** Don't rebuild `#app` while someone is typing or dragging, and return focus after a re-render.
- **Figures** (weights, calories, amounts) come from the sources in the README. Don't invent them; mark estimates.

## Git

`main` is protected: work on a branch and open a pull request. Commits must be signed. The repo is public.
