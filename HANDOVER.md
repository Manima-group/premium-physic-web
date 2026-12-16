# Premium Physics website: editing note

Static site, no build step needed to view it. Open `index.html` in a browser, or upload the whole folder to any static host.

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
1. Save the new photo over those files (portrait 4:5, about 800 × 1000 px), or under new names.
   `jithender-reddy-480.webp` is a 480 × 600 copy that phones load instead (faster on mobile data).
2. In `js/config.js`, under `faculty.photo`, point `src` at the JPG, `webp` at the WebP and
   `webpSmall` at the small WebP (leave either WebP as `""` if you don't have it).
3. Adjust `focalPoint` (e.g. `"50% 30%"`) to keep the face in frame, and check the `alt` text.
Set `src` to `""` to go back to the physics illustration.
4. Run `python3 tools/build.py` so the home page preloads the new photo (it still works without this, just a little slower).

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

## Student conversation scenes
The "Sound familiar?" section in `index.html` (between Batch options and Faculty) holds two animated scenes.
- **Speech text:** edit the `<p class="bubble">` paragraphs. `<strong class="hl-...">` marks highlighted words. The text is real HTML, so it is readable by search engines and screen readers.
- **Drawings:** the inline `<svg class="pp-art">` illustrations (no image downloads). Each bubble's `data-speaker` names the student who "talks" while the words fill in; `--tail` / `--tail-m` set where the bubble's tail points on desktop / phone.
- A scene plays every time it scrolls into view and resets once it leaves the screen. Visitors who prefer reduced motion still see the words type in, without body movement.
- **Voice:** the "Voice off / Voice on" button plays recorded lines from `assets/audio/talk-*.mp3` (made with an open-source text-to-speech voice); each bubble's `data-audio` names its file, and the words follow the recording. Replace a file with a real student's recording (same name) to change a voice. Browsers only allow sound after the visitor taps something, so voice starts off; the choice is remembered on that device.

## Trademark
The logo images carry the ™ mark, and the name shows "Premium Physics™" in the header and footer. The footer note reads "TM registration 2024"; change it in the `foot-legal` line of `index.html`, then run `python3 tools/build.py` to copy it to every page.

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
`tools/`, the Markdown notes and config files off the public site. Every push to `main` is
deployed by the **Site checks** GitHub workflow (`deploy` job, `npx wrangler deploy`) within a
few minutes. It needs two repository secrets, `CLOUDFLARE_API_TOKEN` (a Cloudflare API token
made from the "Edit Cloudflare Workers" template) and `CLOUDFLARE_ACCOUNT_ID`. The Worker is named `premium-physic-web` (it must match `name` in
`wrangler.jsonc`), and `premiumphysics.in` and `www.premiumphysics.in` are attached as
custom domains under the Worker's Settings, Domains & Routes.

## Favicon and app icons

Made from the Premium Physics logo: `favicon.ico` (16/32/48 px) at the top of the site, and
`assets/icons/` (32 px, 180 px Apple touch icon, 192/512 px and a maskable 512 px for Android
"Add to home screen", listed in `site.webmanifest`). To change them, replace those files with the
same names and sizes. The `<link>` tags live once in `index.html` between `HEAD-ASSETS:START/END`;
`tools/build.py` copies that block to every simulation page.

## Speed

- Fonts (Inter, Source Serif 4) are self-hosted in `assets/fonts/`: no Google Fonts requests.
- `_headers` sets Cloudflare caching: CSS, JS and fonts are cached for a year, images and icons
  for a week, and HTML and `js/config.js` are always checked for updates, so edits to text,
  contact details and fees show up immediately.
- CSS/JS links carry `?v=<hash>` so visitors always get the newest file. You don't need to do
  anything for this: on every push to `main`, GitHub (`.github/workflows/site.yml`) runs
  `tools/build.py` and, if any page was out of date, commits the rebuilt pages automatically.

## Automatic checks on GitHub

Every push to `main` (and every Monday morning) runs **Site checks** in the repository's
Actions tab:
1. rebuilds the pages if needed and runs the full test suite;
2. waits for Cloudflare to deploy, then runs Lighthouse (mobile and desktop) and a short load
   test against the live site, and shows the scores on the run's Summary page. The run fails
   (and GitHub emails you) if performance drops below 90 or accessibility below 95.
The live address it checks is `LIVE_URL` at the top of that file; switch it to
`https://premiumphysics.in` once the domain points at Cloudflare.

## Tests

```
pip install pytest playwright && python3 -m playwright install chromium   # once
python3 -m pytest tests -q
```

185 checks: every internal link, anchor and image; WhatsApp numbers and prefilled messages;
favicon files and sizes; no PhET links or iframes; no sideways scrolling and key content visible at
375, 390, 768 and 1280 px; mobile menu by keyboard; tap target sizes; every simulation's sliders
change what's on screen; no JavaScript errors, including with reduced motion.

## Analytics and marketing

- Set `analytics.gtmId` in `js/config.js` to your Google Tag Manager id to switch tracking on.
- Events already sent to `window.dataLayer`: `whatsapp_click`, `sim_open`, `sim_interact`,
  `sim_card_click`, `sim_filter`, `sim_search`, `share_whatsapp`, `copy_link`, `view_all_sims`.
- Every page has its own title, meta description, canonical link, Open Graph/Twitter tags and
  schema.org structured data, so links shared on WhatsApp or social media show a proper preview.
