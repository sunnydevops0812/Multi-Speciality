# Premkumar Multi-Speciality Hospital — website

A multi-page, multi-language hospital website (Vite + React + TypeScript + Tailwind).
All content lives in **one file: `src/data/site.json`**. Every page is prerendered to plain HTML, so it loads fast on 4G and Google can read it.

## Commands (PowerShell or cmd)

| What | Command |
|---|---|
| First time only | `npm install` |
| Run locally (live reload) | `npm start` → http://localhost:5178 |
| Build the final site into `dist/` | `npm run build` |
| Preview the built site | `npm run preview` → http://localhost:5178 |
| Build + deploy to Cloudflare | `npm run deploy` (asks you to log in to Cloudflare the first time) |

Port 5178 is used so this never clashes with the clinic demos (5175). If 5178 is busy, the next free port is used, and the terminal shows which one.

## Pages (46 + 404)

| Page | URL |
|---|---|
| Home: animated hero, live search, quick actions, stats, departments, department finder, emergency band, doctors, facilities, packages, insurance, locations, gallery, health tips, FAQ | `/` |
| Departments list (filterable) | `/departments/` |
| A page per department (14): overview, conditions, treatments, doctors, visit steps, articles, FAQ, booking sidebar | `/departments/<slug>/` |
| Find a Doctor: filter by name, department, location, language, gender | `/doctors/` |
| A profile page per doctor | `/doctors/<id>/` |
| Booking wizard: location → department / package → doctor → date & time → patient → review, sent to WhatsApp | `/book/` (links like `/book/?dept=cardiology` pre-fill it) |
| Health check-up packages (filter by group) | `/packages/` |
| Insurance & cashless (4-step process, insurers/TPAs, schemes, documents) | `/insurance/` |
| Locations: open-now badge, timings, tap-to-load maps | `/locations/` |
| About, Health Library (articles), Careers (apply via WhatsApp), Contact, Privacy, Terms | `/about/` `/blog/` `/careers/` `/contact/` `/privacy/` `/terms/` |

On every page:
- 24×7 emergency strip (emergency number + 108).
- Departments mega-menu, site search, and an English / తెలుగు / हिन्दी switch.
- Mobile menu, and a sticky mobile bar (Call · Emergency · Book · WhatsApp).
- Chat assistant, WhatsApp button, back-to-top, and a scroll progress line.

## Editing content (`src/data/site.json`)

- **Unknown facts → `"PLACEHOLDER"`.** In demo mode (`"isDemo": true`) they show as dashed boxes. In live mode (`"isDemo": false`) they are hidden. **Never invent doctors, prices, insurers, ratings or accreditations.**
- `contact.whatsapp`: digits with country code, e.g. `919876543210`.
- `branches[].timings`: e.g. `{ "days": "OPD: Mon – Sat", "hours": "8:00 AM – 8:00 PM" }`. These drive the "Open now / Closed now" badges (India time), the chat's timings answer, and the closed days in the booking calendar.
- `departments[]`: `slug` (URL), `icon`, `hue` (card colour 0–360), English `name`, Telugu `te`, Hindi `hi`, and the text fields.
- `doctors[]`: `department` must be a department slug and `branch` a branch id. `photo`: put the file in `public/doctors/` and write `"/doctors/name.jpg"`.
- `packages[].price`: a number as text, e.g. `"1499"`. It is shown as ₹1499.
- `insurance.insurers` and `insurance.schemes`: names exactly as the hospital confirms.
- `gallery`: `["/gallery/reception.jpg", { "src": "/gallery/icu.jpg", "caption": "ICU" }]`, with the files in `public/gallery/`. Use compressed JPG/WebP, about 1200 px wide.
- `articles[]`: `body` items are `["p", "text"]`, `["h", "heading"]` or `["ul", "item", "item", …]`. Set `reviewedBy` to the doctor who checked the article.
- `siteUrl`: the final web address. It is used for canonical links and `sitemap.xml`.
- **Languages:** menus, buttons, headings and department names switch between English, Telugu and Hindi. Longer descriptions stay in English. Add more translations in `src/lib/i18n.tsx`.

`npm run build` checks the file first (required fields, WhatsApp format, unknown departments or branches) and stops with a clear message if something is wrong.

## Rules this site follows
- NMC: factual content only. No "best", "No.1" or "guaranteed" claims, no testimonials, no before/after photos.
- PC & PNDT notice in the footer, the terms page and the radiology page.
- The chat assistant answers only from `site.json`, never suggests medicines, and sends emergencies to 108.
- Demo mode adds `noindex` and a `robots.txt` that blocks search engines. Live mode adds a sitemap.
- Privacy: booking and contact details go only to the hospital's WhatsApp. Nothing is stored on the site.

## Going live for a real hospital
1. Replace the content in `site.json` with the hospital's confirmed details and photos.
2. Set `"isDemo": false` and `"siteUrl": "https://www.theirdomain.com"`.
3. In `wrangler.jsonc`, set `name` and add `"routes": [{ "pattern": "www.theirdomain.com", "custom_domain": true }]`.
4. Run `npm run deploy`.
