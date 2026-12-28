# Emergency Kit Planner

A static page (`index.html`) plus a few files for offline use, with no build step or dependencies. Open it in a browser to use it.
A two-step quiz (household, then stay home or go-bag) produces one checklist, with optional tips and print.
Answers and ticks are saved in each visitor's browser only.
Available in English, French and Spanish (globe button in the footer); the first visit follows the browser's language.
Spanish is Latin American and always addresses the reader as "usted".
When changing English text, update its French and Spanish versions in `index.html` too.

It works offline after one visit online: `sw.js` saves the page in the browser and serves that copy when the network is
missing or slow, and `manifest.json` and `icons/` let people install it. Each online visit refreshes the saved copy.
This needs HTTPS (or localhost). `index.html` also works alone, opened as a file. The font (Atkinson Hyperlegible Next, SIL OFL 1.1) and icons (mostly Lucide, ISC) are
embedded in `index.html`, with their licences in comments. Nothing is loaded from other servers.

Go-bag weight is split between adults, one backpack each, and each share is compared with 25% of the
lightest adult's bodyweight.
Go-bag items and weights mostly come from the Prepper Evolution bug-out-bag calculator (converted to grams);
weights marked ~ in the app are our own estimates.
In-place calories and shelf-life tiers come from its food-storage calculator. The food mix is our own: up to 5 days,
everything is ready to eat; longer kits add food to cook, and the longer pandemic list stays closest to the calculator's mix.
Items that only pay off after several days (stove, water filter, bucket toilet) appear from 6 days: see `LONG` in `index.html`.
The "Start here" card and the extra home items come from Prepper Evolution's emergency preparedness checklist.

## Hosting

GitHub Pages: repo Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

DigitalOcean Spaces: upload `index.html`, `sw.js`, `manifest.json` and `icons/` together, keeping the same layout, with
public read access. `sw.js` must be served as `text/javascript`. Share the page's file URL
(`https://<bucket>.<region>.digitaloceanspaces.com/index.html`).
