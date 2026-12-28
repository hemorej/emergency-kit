# Emergency Kit Planner redesign: implementation handoff

> **Archived 28 December 2026.** The app has moved on since this was written, in its items, amounts, wording and languages. Treat `index.html` as the reference.

Goal: restyle and restructure `index.html` to match the new design, keeping its calculations, item data and storage, apart from the changes in section 2.

- **Pictures:** `images/`. They show the example household used throughout: 2 adults, 1 kid, 1 pet, prescriptions, 7 days, 75 kg. The phone list is a shortened sample, so its "3 of 15" is not a real count.
- **Exact markup:** `screens/*.dc.html`. Copy sizes, spacing and structure from the inline styles. These files depend on the design tool's runtime, so they don't run on their own, and the `{{…}}` parts are placeholders. Don't port their JavaScript.
- **Design canvas** (private to its owner): https://claude.ai/artifact/94Bmvi1VfAoaL9w8ZrxnuV

When sources disagree: this file, then `screens/`, then `images/`. For item data, tips and source links, use `index.html` unless this file says otherwise, because the screens shorten some tips.

## 1. Constraints

- Keep it a single static `index.html` with no build step or dependencies. The README's DigitalOcean route uploads only that file.
- Apart from the backpacks in section 2, don't change quantities, weights, `TAGS` filtering or the source URLs.
- Keep `localStorage` key `emergency-kit-v2`. Returning visitors must keep their answers and ticks, apart from the go-bag exceptions in section 7 (items 1 and 9).
- No emoji anywhere in the UI.

## 2. Decisions made by the owner

1. **Split the go-bag weight per person.** Only adults carry bags; kids and elders don't. Compare each adult's share, not the household total, with the limit.
2. **Digital disruption uses the "how many days" answer.** Show the day slider for every Stay home scenario.
3. **Dark mode uses the colours in section 3.**

How to split the weight (the owner chose who carries; the rest is the designer's reading):

- `carriers = adults`. Supplies for kids and elders still count towards the total.
- With no adults, such as an elder living alone, don't split: use 1 backpack, compare the whole load with the limit as today, and label the field "Your bodyweight".
- Each carrier needs a bag, so the backpack quantity becomes `carriers`, and so does its weight.
- `each = total ÷ carriers`. The app asks for one bodyweight, so ask for the lightest adult's. The limit is 25% of that.
- Decide whether it is over the limit from unrounded grams. For display, round `each` to 0.1 kg, round the limit *down* to 0.1 kg, and subtract those two, so the figures on screen add up.

## 3. Design tokens

Replace the current `:root` variables. Text pairs were calculated to be at least 4.5:1, and control borders at least 3:1, in both themes.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F1F5F3` | `#111815` | Page, ticked rows |
| `--card` | `#FFFFFF` | `#1A2420` | Cards, header, inputs |
| `--ink` | `#12211B` | `#E8EFEB` | Main text |
| `--mute` | `#46564E` | `#A9B8B0` | Hints, tips, long shelf life |
| `--line` | `#CBD6D0` | `#33423B` | Card borders |
| `--line-soft` | `#DFE7E3` | `#293630` | Row dividers |
| `--edge` | `#7E9489` | `#6F857A` | Button, input and radio borders |
| `--accent` | `#00694A` | `#6FCBA6` | Amounts, icons, links, primary button |
| `--on-accent` | `#FFFFFF` | `#0B1F17` | Text on `--accent` |
| `--tint` | `#DDEFE7` | `#1F3A30` | Icon tiles, selected scenario |
| `--warn` | `#7A4B00` | `#F0B95E` | Short shelf life, changed amounts |
| `--panel` | `#00694A` | `#00583E` | Summary panel, white text in both themes |
| `--panel-line` | `#4D9680` | `#3C7F69` | Dividers in the panel |
| `--panel-track` | `#003D2B` | `#00301F` | Progress track in the panel |
| `--over` | `#A3271C` | `#A3271C` | Panel background when over the weight limit |

Also set `color-scheme: light dark`, and `accent-color: var(--accent)` on checkboxes and the slider.

**Type:** Atkinson Hyperlegible Next (SIL Open Font License), falling back to `system-ui, sans-serif`. Embed a Latin subset of the variable WOFF2 in `index.html` as a base64 `@font-face` with `font-display: swap`. Don't load it from Google Fonts: this app should work offline. Its zeros are slashed by design.

| Style | Size / weight |
|---|---|
| Page title | `clamp(30px, 4vw, 40px)` / 800, line height 1.15 |
| Question heading | 22px / 700 |
| Section heading | 20px / 700 |
| Panel figure | 32px / 800 |
| Body | 17px, line height 1.5 |
| Item name | 17px / 600 |
| Hints and tips | 15px, never smaller |

Use `font-variant-numeric: tabular-nums` for amounts, weights and counts.

**Shape:** cards 14px radius, controls 10px. Controls are at least 44px high, and primary buttons 52px. Focus outline is 3px solid `--ink`, offset 2px (white on the panel).

## 4. Layout

- Header, main and footer share one container: `max-width: 1120px; box-sizing: border-box; padding-inline: clamp(16px, 4vw, 32px)`. Their left and right edges must line up.
- Main has two columns, content and summary panel, with a 32px gap. The panel is at least 300px wide.
- Below about 880px, use one column. On the list page the panel goes above the list. On quiz pages it goes below the questions.
- On phones, the household step puts the summary and Next button in a green bar at the bottom (`PhoneHousehold`).
- Optional, not drawn: `position: sticky; top: 24px` for the desktop panel.

## 5. Screens

### Step 1, household (`Main.dc.html`)
- Rows for Adults, Kids, Elders and Pets: icon tile, label, hint, stepper (0 to 20). Minus is disabled at 0. Prescriptions is a No/Yes switch.
- Panel, per day: water (`people × 4` L), calories (`kcalPerDay`), and pet water (1 L per pet, hidden with no pets).
- With 0 people, disable Next and show "Add at least one person" in the panel.

### Step 2, plan (`Plan.dc.html`)
This merges the current steps 2 and 3.
- Two cards: **Stay home** (`goal: 'place'`) and **Go-bag** (`goal: 'bag'`). The canvas uses `home` internally; keep the stored value `place`.
- Until a goal is chosen, show only the cards. Changing the goal clears `sub`, as today.
- Scenarios come from `SUBTYPES`, as full-width rows with a radio mark.
- Stay home shows the day slider (3 to 14) once a scenario is chosen, including digital disruption. Go-bag shows "Bodyweight of the lightest adult" (20 to 300 kg).
- Panel for home: water, calories and cash for the chosen days. Digital: cash only, for the chosen days. Go-bag: weight limit per bag, starting water and energy bars.
- "Show my list" stays disabled until the goal, the scenario and, for a go-bag, a valid weight are set.

### List (`ListHome.dc.html`, `ListBag.dc.html`, `PhoneList.dc.html`)
- Reading and Checklist modes merge: every item always has a checkbox. **Show tips** hides or shows the notes.
- Title: "Your 7-day home kit" (with the chosen days, in every scenario) or "Your 72-hour go-bag". Below it, one line with the scenario and household.
- Toolbar: Edit answers (back to step 1), Print, Show tips, Open/Close all sections, Clear ticks (keep the confirmation).
- Sections collapse and show "5 of 17". Open the first section by default. Skip empty sections.
- For the go-bag, move the Flooding or Wildfire extras up to fourth, after Health and hygiene.
- Row columns: checkbox 24px, amount 74px, name and tip (flexible), shelf life 138px, weight 74px right-aligned (go-bag only). On phones, shelf life moves under the name.
- Ticked rows get the `--bg` background. Don't strike through or fade them, because people reread them at yearly checks.
- "Show contents (19)" expands an item's `SUBS`. As today, these don't count towards progress.
- When a ticked amount has changed, show it as unticked with the old and new amounts in `--warn`.
- Home panel: progress, water, food weight (all `FOOD` and `STAPLES`), cash. Leave out any that aren't on the list.
- "Keep it fresh" card: a 6-month line if any `mo6` item is listed, and a yearly line with the number of `chk` items. Hide each when it doesn't apply.
- Go-bag panel: progress, weight each ("split between 2 adults"), and weight to spare each with the limit. With one carrier or no adults, drop the word "each" and the split. Put the household total in the Heaviest items card. **Over the limit (not drawn):** use the `--over` background, change "to spare" to "over the limit", and add "Leave out what you can, or share the load with more people."
- Go-bag cards: the three heaviest items, worked out from the list, and "Grab on the way out".

Shelf-life labels:

| `LIFE` key | Label | Icon | Colour |
|---|---|---|---|
| `ind` | Indefinite | clock | `--mute` |
| `y30`, `y10`, `y5` | 20–30 / 5–10 / 2–5 years | clock | `--mute` |
| `y2` | 1–2 years | again | `--warn` |
| `mo6` | Every 6 months | again | `--warn` |
| `chk` | Check yearly | again | `--warn` |

### Footer and sources (`SourcesFooter.dc.html`)
- Left: "Your answers and ticks stay in this browser." Right: a 44px book button labelled "Sources".
- The panel opens on hover, click or tap, and keyboard. Click pins it open. Escape or a second click closes it, and Escape returns focus to the button.
- The pointer must be able to move from the button into the panel without it closing. Use padding between them, not a gap.
- Keep all 16 links from the current footer in real HTML, grouped as Amounts and weights, Canada, and Other countries. Keep it outside `#app`, so re-rendering doesn't close it.
- Set `aria-expanded` and `aria-controls`. On phones the panel fills the container width and scrolls inside.

## 6. Icons

Inline SVG, `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, round caps and joins. Mark decorative icons `aria-hidden="true"`, and give icon-only buttons an `aria-label`. Most paths come from Lucide (ISC licence: keep its notice in a comment). `elder` and `virus` were drawn for this design.

```js
const ICONS = {
  drop: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z', // water
  fork: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2 M7 2v20 M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7', // food
  zap: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z', // light and power, outage
  cross: 'M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h5v5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z', // health
  file: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z M14 2v4a2 2 0 0 0 2 2h4 M16 13H8 M16 17H8', // documents
  paw: 'M9 4a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M16 8a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M18 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z', // pets
  tent: 'M3.5 21 14 3 M20.5 21 10 3 M15.5 21 12 15l-3.5 6 M2 21h20', // shelter
  lock: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z M7 11V7a5 5 0 0 1 10 0v4', // digital readiness
  cash: 'M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M6 12h.01 M18 12h.01',
  clock: 'M12 6v6l4 2 M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', // long shelf life
  again: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16 M8 16H3v5', // replace or check
  tool: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z', // tools
  pack: 'M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M8 10h8 M8 18h8 M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6 M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2', // go-bag
  wave: 'M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 M2 12c.6.5 1.2 1 2.5 1C7 13 7 11 9.5 11c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 M2 18c.6.5 1.2 1 2.5 1C7 19 7 17 9.5 17c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1', // flooding
  scale: 'M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z M2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z M7 21h10 M12 3v18 M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2', // weight
  adult: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0', // adults
  kid: 'M9 12h.01 M15 12h.01 M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5 M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1', // kids
  elder: 'M7.5 4.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M10 9.5v6l-3 6 M10 15.5l3.5 2.5v3.5 M10 10.5l3 3h4.5 M17.5 12.5v9', // elders
  home: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8 M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', // stay home
  tornado: 'M21 4H3 M18 8H6 M19 12H9 M16 16h-6 M11 20H9', // natural disaster
  virus: 'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M12 7V3 M12 21v-4 M7 12H3 M21 12h-4 M8.5 8.5 5.6 5.6 M18.4 18.4l-2.9-2.9 M8.5 15.5l-2.9 2.9 M18.4 5.6l-2.9 2.9 M10.5 3h3 M10.5 21h3 M3 10.5v3 M21 10.5v3', // pandemic
  offline: 'M12 20h.01 M8.5 16.429a5 5 0 0 1 7 0 M5 12.859a10 10 0 0 1 5.17-2.69 M19 12.859a10 10 0 0 0-2.007-1.523 M2 8.82a15 15 0 0 1 4.177-2.643 M22 8.82a15 15 0 0 0-11.288-3.764 M2 2l20 20', // digital disruption
  layers: 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z M2 12l9.17 4.17a2 2 0 0 0 1.66 0L22 12 M2 17l9.17 4.17a2 2 0 0 0 1.66 0L22 17', // all scenarios
  flame: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z', // wildfire
  kit: 'M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2 M12 11v6 M9 14h6', // app logo
  pill: 'M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z M8.5 8.5l7 7', // prescriptions
  book: 'M12 7v14 M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z', // sources
  pencil: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z M15 5l4 4',
  printer: 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 9V3h12v6 M6 14h12v8H6z',
  chevron: 'M6 9l6 6 6-6',
  right: 'M5 12h14 M12 5l7 7-7 7',
  left: 'M19 12H5 M12 19l-7-7 7-7',
  plus: 'M5 12h14 M12 5v14',
  minus: 'M5 12h14',
  check: 'M20 6 9 17l-5-5',
};
```

The existing `el()` helper uses `createElement`, which can't make SVG. Add a small helper using `document.createElementNS('http://www.w3.org/2000/svg', …)`.

## 7. Code changes and traps

1. **Existing bug, fix it first.** The go-bag and home lists share the ids `docs`, `radio` and `powerbank`. Ticking documents or radio in one list ticks it in the other, and in Checklist mode the go-bag shows the *home* contents for documents and power banks. Rename the three in `BAG` to `bag-docs`, `bag-radio` and `bag-powerbank`. Saved ticks for those three go-bag items will reset.
2. **Don't change the tick value.** A tick is saved as the amount text from `line()[0]`, such as `3 flashlights`. If that text changes, every saved tick looks out of date. Keep `line()` for ticks and add separate display fields for the amount and name (section 8).
3. **Saved step.** Steps go from 3 to 2, so clamp a saved `step` of 2 to 1. Ignore the old `checklist` field. Add `tips: true` and `open: {}` to `DEFAULTS`.
4. **Don't re-render while someone is typing or dragging.** `patch()` rebuilds `#app`, which would interrupt the slider and the weight field. On `input`, update only the panel, the day count and the button.
5. **Keep focus.** After a re-render, return focus to the control that was used, including steppers, scenarios, section headings and "Show contents".
6. **Printing.** Always render closed sections and hide them with a class, so print CSS can show every section. In print, hide the header, toolbar, panels, footer and "Show contents" buttons. Keep checkboxes, and avoid page breaks inside rows.
7. **Tips.** Use the current Checklist-mode logic: the leftover hint from `SUBS` when there is one, otherwise the item's note. Keep the "Calories are planned at…" line at the top of Water and food, as a tip.
8. **Days for digital disruption.** Drop the `sub !== 'digital'` test from `needsDays()`. The chosen days then also show in the list title, and drive the cash and prescription amounts.
9. **Backpacks.** In `BAG`, `pack` is fixed at 1. Make its amount and grams depend on `carriers` (at least 1). Also change the `bottle` tip to start "Water weighs 1 kg per litre.", since water is no longer always the heaviest item. Ticks saved for 1 backpack will rightly show as changed when there are 2 or more carriers.

## 8. Display names

Default rule: amount is `line()[0]`; name is `line()[1]` without a leading "of ", with a capital first letter. These need their own text:

| Item | Amount | Name |
|---|---|---|
| `water` | `84 L` | Water for drinking, cooking and washing |
| `food-bars`, `food-mre` | as is | Energy bars, about 7 / MREs, about 1 meal |
| `dishes` | `3 sets` | Plates, cups and utensils, plus 1 manual can opener |
| `torch`, `towel`, `masks` | number only | Flashlights / Towels / N95 or surgical masks |
| `batteries` | `2 sets` | Spare batteries for each device |
| `powerbank` | number only | Power banks with phone cables, charged |
| `glasses` | `1 pair` | Backup glasses for each person who wears them |
| `sanitizer` | as is | Hand sanitizer, plus 3 packs of wet wipes |
| `cash` | `$750` | Cash, in small bills and coins |
| `blanket` | number only | Sleeping bags or warm blankets |
| `bags` | number only | Garbage bags, plus 1 roll each of duct tape and plastic sheeting |
| `keys` | `1 set` | Spare house and car keys |
| `pack` | number only | Backpacks, 30–55 L, one per adult |
| `bottle` | number only | Refillable 1 L water bottles, filled |
| `bars` | number only | Energy bars |
| `gloves` | `1 box` | Nitrile gloves, 10 |
| `lamp`, `whistle`, `mylar`, `rain` | number only | Rechargeable headlamps / Whistles / Mylar emergency blankets / Rain jackets |
| `n95` | as is | N95 respirators, 10 per pack |
| `goggles`, `bandana` | `3 pairs` / number only | Sealed safety goggles / Cotton bandanas |

Use the singular when the count is 1. Items with no amount leave that column empty, so names still line up.

## 9. Acceptance checks

The home values, and the go-bag item and yearly counts, come from running the current `index.html` code. The go-bag weights add the extra backpack from section 2. The household is 2 adults, 1 kid, 1 pet, prescriptions, 7 days and 75 kg:

| List | Items | Water | Food | Cash | Check yearly |
|---|---|---|---|---|---|
| Power outage | 46 | 84 L | 18.0 kg | $750 | 13 |
| Natural disaster | 47 | 84 L | 18.0 kg | $750 | 12 |
| Pandemic | 31 | 84 L | 18.0 kg | $750 | 7 |
| Digital disruption | 11 | none | none | $750 | 3 |
| All of the above | 50 | 84 L | 18.0 kg | $750 | 14 |

| Go-bag | Items | Total, 2 backpacks | Each | Limit | To spare each | Check yearly |
|---|---|---|---|---|---|---|
| Flooding | 29 | 16,491 g | 8.2 kg | 18.7 kg | 10.5 kg | 8 |
| Wildfire | 29 | 16,703 g | 8.4 kg | 18.7 kg | 10.3 kg | 7 |

One adult, no pets or prescriptions, 3-day outage: 40 items, 12 L, 4.6 kg of food, $110.

- [ ] Ticks saved by the old version are still there, apart from the three renamed go-bag items. With 2 or more adults, the backpack shows the changed-amount message.
- [ ] Ticking documents or radio in one list doesn't tick it in the other.
- [ ] A saved `step: 2` opens the plan step without errors.
- [ ] Going from 2 to 3 people shows the changed-amount message on affected ticks.
- [ ] A 30 kg bodyweight shows the flooding go-bag 0.7 kg each over its 7.5 kg limit.
- [ ] Swapping the kid for an elder leaves every go-bag figure the same, still with 2 backpacks.
- [ ] One elder and no adults gives 1 backpack, no split, and no errors.
- [ ] Digital disruption shows the day slider: 14 days gives $1,500 in cash and 14 days of prescriptions.
- [ ] The slider drags smoothly, and typing a weight keeps focus.
- [ ] Sources work by mouse, touch and keyboard, and all 16 links open.
- [ ] Printing with sections closed still prints every item.
- [ ] No sideways scrolling at 320px, or at 200% zoom.
- [ ] Light, dark and offline all look right.
- [ ] The README describes one list, not "reading or checklist mode".
