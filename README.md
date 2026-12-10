# Premium Physics website

Preview: open `index.html` in a browser. No build step.


Static site, no build step. Open `index.html` in a browser, or upload the whole folder to any static host.

```
index.html        page structure and fixed copy
css/styles.css    design (colours, fonts, layout)
js/config.js      EVERYTHING YOU NORMALLY EDIT
js/main.js        behaviour (no edits needed)
assets/images/    put the faculty photo here
```

## Add Jithender Reddy's photo
1. Save the photo as `assets/images/jithender-reddy.jpg` (portrait 4:5, at least 1000 × 1250 px).
2. In `js/config.js`, under `faculty.photo`, set `src: "assets/images/jithender-reddy.jpg"`.
3. Adjust `focalPoint` (e.g. `"50% 30%"`) to keep the face in frame, and check the `alt` text.
Leave `src` empty to keep the physics illustration.

## Update contact details
In `js/config.js`, under `whatsapp`:
- `number` (digits with country code) and `display` (how it is written on the page)
- `showNumber: false` hides the number but keeps all WhatsApp buttons
- `defaultMessage`, `courseMessage`, `batchMessage` are the prefilled messages
- set `approvedForLaunch: true` once the number is approved for public use
Location is under `business`.

## Other updates (also in `js/config.js`)
- Courses: `courses` list. The SAT replacement waits in `pendingCourses` and is not shown.
- Fees, timings, batch size, format: fill in each item in `batches`; empty fields stay hidden.
- IIT Madras affiliation: `faculty.iitMadras.text` plus `confirmed: true` to display it.

## Simulations library

- Library page: `simulations/index.html`. One page per simulation: `simulations/<slug>.html`.
- Each simulation's code is its own small file in `js/sims/`, loaded only on the page that uses it.
  `js/sim-engine.js` is the shared engine (canvas, sliders, play/pause, pausing when off-screen,
  reduced-motion support, analytics events).
- **To add a simulation:** write `js/sims/<slug>.js` (copy any existing one as a starting point),
  add its text to `tools/sim_data.py` (and a thumbnail to `tools/thumbs.py`), then run
  `python3 tools/build.py`. That regenerates every simulation page, the library, the featured cards
  on the home page, `sitemap.xml` and `robots.txt`. No database is needed.
- **Domain:** the site lives at https://premiumphysics.in. `SITE["url"]` in `tools/sim_data.py`
  holds it; if the domain ever changes, edit it there and in the `CNAME` file, then rerun the build.

## Hosting

GitHub Pages serves the `main` branch of this repository. Every push to `main` goes live within
a few minutes. The `CNAME` file tells GitHub Pages to answer on premiumphysics.in, so keep it.
DNS at the registrar: four A records for `@` (185.199.108.153, 185.199.109.153,
185.199.110.153, 185.199.111.153) and a CNAME record `www` pointing to `manima-group.github.io`.

## Analytics and marketing

- Set `analytics.gtmId` in `js/config.js` to your Google Tag Manager id to switch tracking on.
- Events already sent to `window.dataLayer`: `whatsapp_click`, `sim_open`, `sim_interact`,
  `sim_card_click`, `sim_filter`, `sim_search`, `share_whatsapp`, `copy_link`, `view_all_sims`.
- Every page has its own title, meta description, canonical link, Open Graph/Twitter tags and
  schema.org structured data, so links shared on WhatsApp or social media show a proper preview.
