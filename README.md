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
