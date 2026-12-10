# Premium Physics website

Preview: open `index.html` in a browser. No build step.


Static site, no build step. Open `index.html` in a browser, or upload the whole folder to any static host.

```
index.html        page structure and fixed copy
css/styles.css    design (colours, fonts, layout)
js/config.js      EVERYTHING YOU NORMALLY EDIT
js/main.js        behaviour (no edits needed)
assets/images/    faculty photo (jithender-reddy.jpg / .webp) and logos
```

## Jithender Reddy's photo
The photo is in place: `assets/images/jithender-reddy.jpg` (800 × 1000, 4:5) with a lighter WebP copy, `jithender-reddy.webp`.
To replace it:
1. Save the new photo over those two files (portrait 4:5, about 800 × 1000 px), or under new names.
2. In `js/config.js`, under `faculty.photo`, point `src` at the JPG and `webp` at the WebP (leave `webp: ""` if you only have a JPG).
3. Adjust `focalPoint` (e.g. `"50% 30%"`) to keep the face in frame, and check the `alt` text.
Set `src` to `""` to go back to the physics illustration.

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
  holds it; if the domain ever changes, edit it there, then rerun the build.

## Hosting

Cloudflare Workers (static assets) serves this repository's `main` branch as-is; there is no
build step. `wrangler.jsonc` tells Cloudflare to publish this folder, and `.assetsignore` keeps
`tools/`, the Markdown notes and config files off the public site. Every push to `main` deploys
within a minute or two. The Worker is named `premium-physic-web` (it must match `name` in
`wrangler.jsonc`), and `premiumphysics.in` and `www.premiumphysics.in` are attached as
custom domains under the Worker's Settings, Domains & Routes.

## Analytics and marketing

- Set `analytics.gtmId` in `js/config.js` to your Google Tag Manager id to switch tracking on.
- Events already sent to `window.dataLayer`: `whatsapp_click`, `sim_open`, `sim_interact`,
  `sim_card_click`, `sim_filter`, `sim_search`, `share_whatsapp`, `copy_link`, `view_all_sims`.
- Every page has its own title, meta description, canonical link, Open Graph/Twitter tags and
  schema.org structured data, so links shared on WhatsApp or social media show a proper preview.
