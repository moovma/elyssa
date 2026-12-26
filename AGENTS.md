# Moovma website — guide for AI assistants and developers

Read this file completely before changing anything. It is the single source of truth for how this project
works and for the decisions the owner has already made. **Do not re-litigate decisions listed here.**

- Owner / founder: **Bejaoui Hamza** (Moovma). Contact e-mail used on the site: `moovmabh@gmail.com`.
- Stack: **Next.js 15 (App Router, React 19) + TypeScript + plain CSS** (`src/app/globals.css`), deployed on **Vercel**.
- Database: **Supabase** (table `preorders`). Analytics: **Vercel Web Analytics + Speed Insights**.
- Live URL: **`https://www.moovma.tn`** (`moovma.tn`, printed as the QR code on the back of Elyssa, and the Vercel address `https://moovma-git-main-moovma.vercel.app` both redirect permanently to www: `redirects()` in `next.config.mjs`). The QR code on the back of Elyssa points to `https://moovma.github.io/elyssa/`: GitHub Pages serves the repo's `docs/` folder, which only holds a redirect page (`index.html` + `404.html`) to `https://www.moovma.tn/elyssa`. Keep it.
- Sister project: the **Moovma Athir** mobile app lives in a separate folder (`../moovma-athir`). It reuses this
  site's design identity. Do not put app code in this repo.

---

## 1. Commands

```bash
npm install            # once
npm run dev            # http://localhost:3000
npm run build          # production build (must pass before every push)
npm run images         # make web-sized copies of photos/posters (see §7)
npm run graphics       # rebuild the vector decorative shapes (see §8)
npm run schematic      # repair + brand the schematic PDF after a new KiCad export (see §9)
npm run firmware       # compile firmware/<name>/<name>.ino for Elyssa into public/flash/<name>/ (browser upload, see §2 /projects)
                       # ELYSSA_VARIANT=<path to Elyssa-dev-board/platform/variants/elyssa> to build with an unreleased pins_arduino.h
node scripts/resync-preorders.mjs          # dry run: orders in the local backup missing from Supabase
node scripts/resync-preorders.mjs --apply  # push them
```

Stop `npm run dev` before `npm run build` (they share the `.next` folder).
Deploy = push to `main` on GitHub; Vercel builds automatically.

## 2. Pages (routes)

| Route | File | What it is |
|---|---|---|
| `/` | `src/app/page.tsx` | **Moovma home** (the main page): hero, "where to start" cards, about (founder, slogan, live GitHub stats), services, products, poster gallery ("our work"), community/socials, contact form |
| `/elyssa` | `src/app/elyssa/page.tsx` | **Elyssa overview**: hero, interactive 3D board, the idea (mission), **comparison** with ESP32-S3-DevKitC-1 and Arduino Uno R3 (the only spec list on the page, see §9), quick start, docs teaser, pre-order banner + FAQ |
| `/shop` | `src/app/shop/page.tsx` | Elyssa product page: photo gallery, benefits, how pre-ordering works, links to Overview / Pre-order / Docs. **No price shown here** (owner decision) |
| `/preorder` | `src/app/preorder/page.tsx` | Pre-order form (quantity 1–10, desired price pills, student switch) → black "wipe" transition → inverted confirmation that reveals the price (70 DT), over a "warp speed" streak background (`WarpBackground.tsx`, canvas, grayscale + acid). Dev only: `/preorder?preview=confirm` shows the confirmation without ordering |
| `/docs` | `src/app/docs/page.tsx` | Technical docs. Order (owner, 19 Dec 2026, for easy finding): hero with "What are you looking for?" cards (Find a pin, Meet a part, Power it safely, Download files, Use it in code, Ask us) → sticky section menu (`DocsNav.tsx`, marks the current section) → 01 Explore → 02 Pins (the header J12 list folded under "Show all 22 pins", `#pinout`, at the top, then the pin finder) → 03 Power (4 rules, the number table folded under "Show all power numbers") → 04 Code: **every built-in function** (`#functions`, one folding group per `elyssa-api.ts` group, "Learn it in project NN" links; owner, 19 Dec 2026: anything about Elyssa lives in the docs, so the full list is here and NOT on /elyssa/projects) → 05 Downloads & source (PDFs + GitHub links) → 06 Questions → disclaimer last. Parts: **Explore the board** (`ElyssaExplorer.tsx`, data in `src/lib/explorer-parts.ts`: front + back images `elyssa_images/elyssa-front-cut.webp` / `elyssa-back-cut.webp` are Blender renders on a transparent background (owner, 19 Dec 2026: the cut-outs looked cut from another picture), `poster/blender/explorer.py` (same model, materials and lights as the product sheet; holes and edges are real), trimmed to the board, 900 px wide, same proportions as the old 450 × 936 grid so the part and pin positions still match; no circles drawn on the board picture; ONE board shown at a time with a "Flip to the back" button (owner, 19 Dec 2026: more room for the card; picking a back part flips it); invisible part areas measured in cut-out pixels; **every header pin is tappable** (owner, 19 Dec 2026): `PIN_SPOTS` in `explorer-parts.ts` (pad centres measured on the cut-outs, pitch ~33.9 px, 3-pitch gap after pin 11) (no ring drawn, the name shows on hover), pin card with GPIO, analog/touch, safety, code names, a short sketch and ←/→ to step pins; pin data shared with the pin finder in `src/lib/pin-entries.ts`; pointing shows the name beside the part, never on it; click/tap opens a card with three tabs (owner, 19 Dec 2026): What it does / Code (built-in names, a sketch) / Specs, the card is as tall as its content (long tabs scroll inside on computers) and slides down beside the part you pick, then the page scrolls so the part and the card show together (owner, 20 Dec 2026; phones: the part buttons are one swipeable row and the page shows as much of both as fits); code lines have no box around them; AMBOUBA and project links stay hidden until `PROJECTS_PUBLIC`), downloads (schematic, **pin card** PDF only = `public/elyssa_images/elyssa-pin-card.pdf`, made from `poster/pinout-source/pin-card.html`; owner decision: no separate top/back pinout PNGs, CSV or pin card PNG), pinout, **pin finder** (`PinFinder.tsx`: type a pin name to see all its data; the pin safety and "what each pin can do" tables open in a pop-up via "Show full table"), power rules + table, disclaimer, contact |
| `/elyssa/projects`, `/elyssa/projects/<slug>` | `src/app/elyssa/projects/page.tsx`, `[slug]/page.tsx` | **Elyssa projects, LIVE since 15 Dec 2026** (owner decision): short lessons that teach the built-in Moovma functions (01 AMBOUBA = blink the red LED (GPIO 39, from board package 1.1.4), 02 three-lights = LED_RED/GREEN/BLUE + LED_BUILTIN, 03 rainbow = setLedColor + ELYSSA_ colours, 04 any-colour = setLedRGB, 05 press-me = BOOT_BUTTON, 06 touch-me = touchRead(T0), 07 touch-switch = a bool flipped with !, 08 two-touch = T0 on / T3 off, 09 hold-boot = while + counter, 10 both-or-one = && and ||, 11 light-quest = recap of 01-10 (intermediate), 12 mystery-1 = hard challenge; owner plan, 21 Dec 2026: projects come in blocks: 10 beginner projects with simple, easy-to-remember syntax, then 1 intermediate recap, then 1 hard mystery. Block 1 = BOOT, RGB LED, touch. Block 2 = Serial print, analog, PWM. The motion projects (motion-numbers, which-side, tap-tap, step-counter, step-buddy) are parked in PARKED_PROJECTS (projects.ts) for a later block, their old links redirect to /elyssa/projects (temporary); touch sketches measure the untouched value at start and count +20% as touched. **Mystery projects** (Hard, red card): the page never shows code (MysteryPage.tsx: only the intro and the upload on the photo; owner, 23 Dec 2026: keep it simple, no clues, notebook, hints, steps, questions or next link, no answer on the site; every mystery plays one red-green-blue sequence, students collect them all and the joined sequences mean something: the code is private, see the git-ignored firmware/mystery-secret/, never write it on the site or in this repo; behind the upload box a 1985 photo of Tunis, Rue Ibrahim Riahi, from the André Raymond archive on Wikimedia Commons, Licence Ouverte, credit line required, old colours kept: owner exception to grayscale, 21 Dec 2026); their sketch folders firmware/mystery-*/ are git-ignored (public repo), only public/flash/mystery-*/ is committed, so build them on the owner computer) on IO0, 07 motion-numbers = elyssa_imu_begin + accel/gyro/temperature, 08 which-side = elyssa_imu_orientation + pitch/roll, 09 tap-tap = tap/double tap, 10 step-counter = steps + BOOT reset, 11 light-quest = recap of 01-05 in one sketch (intermediate), 12 step-buddy = recap of 06-10 (intermediate); owner plan, 18 Dec 2026: one project per group of Moovma functions until every function in elyssa-api.ts is used; owner, 21 Dec 2026: 10 beginner projects, then an intermediate one; touch sketches measure the untouched value at start and count +20% as touched), the built-in functions and names they teach (`src/lib/elyssa-api.ts`, from `pins_arduino.h`: keep in sync) are listed in full on /docs#functions, not on the projects page. Lesson data in `src/lib/projects.ts`. Code in Arduino IDE colours, read from `firmware/<sketch>/<sketch>.ino` (comments in English + Tunisian). "Upload to Elyssa" button (`FlashElyssa.tsx`, Web Serial + esptool-js, Chrome/Edge on computers) flashes `public/flash/<sketch>/` with no BOOT/RESET (owner request, 18 Dec 2026; tested on a real Elyssa: 1200-baud touch + full DTR/RTS sequence into upload mode, connect with no_reset and retries, clear FORCE_DOWNLOAD_BOOT, RTS reset; never esptool default_reset, it sends Elyssa back to the old sketch): rebuild with `npm run firmware` after editing a sketch. **Live code** (owner decision, 18 Dec 2026: only for projects that need an input, e.g. BOOT, touch, motion): `LiveCode.tsx` lights up the running lines of the code box (only the block that runs: if when pressed, else when not) from `live` line numbers in `projects.ts` (BOOT: down/up/press; a global `int mode`: modes; touch and motion projects: `colors`, the block picked from the LED colour the sketch shows); it connects by itself after an upload from the page. The board side is a hidden `elyssa_link.cpp` in the sketch folder (never shown on the page, not in Copy code; template `firmware/_link/`, copied by `npm run firmware`). Nothing is sent to a server. Page flow (owner: keep it simple): short intro → "Try it now" (1 plug in → 2 code in tabs → 3 Upload button → 4 watch it blink) → video → how the code works → try this / new words → FAQ → next. **The projects belong to Elyssa, not to Moovma** (owner decision, 19 Dec 2026): they live under /elyssa (old /projects links redirect permanently, `next.config.mjs`), only the Elyssa menu has "Projects" (never the Moovma menu). `PROJECTS_PUBLIC = true` in `src/lib/projects-flag.ts` turns on the links (Elyssa menu "Projects", /elyssa hero "Start learning", home "I want to learn" card → project list, home Elyssa product card "Elyssa projects →", /elyssa band after the quick start); the pages are in the sitemap and llms.txt. |
| `/blink` | `public/blink/` (plain files, rewrite in `next.config.mjs`) | **AR poster "Don't blink"** (owner, 26 Dec 2026): opened by the QR code on the printed yellow A3 poster, so **never move or rename this address**. The phone camera finds the poster's three black squares and a 3D Elyssa comes out for 20 seconds with sound, then `/preorder` opens. Camera pictures never leave the phone. No menu links to it, `noindex`, not in the sitemap. The only page where `Permissions-Policy` allows the camera |
| `/api/preorder` | `src/app/api/preorder/route.ts` | Saves a pre-order to Supabase (+ local JSON backup) |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `robots.ts` | SEO, built from `SITE_URL` |

## 3. Folder map

```
src/app/            routes (see table) + globals.css (ALL styles live here) + layout.tsx (fonts, metadata, analytics)
src/components/     UI pieces (Navbar has two variants: 'moovma' for /, /shop = the company: About, Services, Products, Our work, Contact;
                    'elyssa' for /elyssa, /elyssa/projects, /docs = the product: Overview, Quick start, Projects, Docs,
                    the current page underlined in acid (aria-current). Elyssa pages show a breadcrumb Moovma / Elyssa / …)
src/lib/moovma.ts       Moovma content: brand facts, socials, services, products, poster captions, image loaders, live GitHub fetch
src/lib/compare.ts      comparison data (boards, needs, add-ons, presets, spec rows): facts from official docs only
src/lib/elyssa-docs.ts  Elyssa technical data: header pins, pin safety, pin capabilities, power rules/rows, disclaimer
src/lib/site.ts         public site URL (env NEXT_PUBLIC_SITE_URL)
src/lib/supabase.ts     Supabase clients;  src/lib/preorder-insert.ts  adaptive insert (see §6)
src/lib/track.ts        analytics helper; src/components/AnalyticsEvents.tsx global click tracking
public/elyssa_3d/       elyssa-compressed.glb (the ONLY model the site loads; the uncompressed source elyssa.glb is kept outside the repo)
public/draco/           local Draco decoder for the GLB
public/elyssa_images/   board renders + elyssa_schematic.pdf (repaired + branded, see §9)
public/product_images/  real Elyssa photos: originals in _web/, served copies in _opt/ (generated)
public/our_work/        project posters: originals + _web/ (generated)
public/graphics/        logo2.svg (hero logo), original "graphic element*.svg", shapes/ (clean vectors used by the site)
public/quickstart/      Arduino IDE screenshots for the quick start (cropped, private areas blurred, green boxes drawn in)
public/PNG/             Moovma logos (black, white) + favicon ICON
scripts/                maintenance scripts (images, graphics, schematic, resync, QA audit)
supabase_schema.sql     full database script (idempotent, see §6)
data/preorders.json     LOCAL backup of orders (git-ignored, contains personal data: never commit or publish)
```

## 4. Content rules (owner decisions — follow strictly)

1. **Elyssa is "the first Tunisian dev board".** Never write "made in Tunisia" (it is designed in Tunisia,
   not manufactured there). "Designed in Tunisia" and "Proudly Tunisian" are fine.
2. Slogan: **"na3mlou MoovMa sa7bi #"**. Founder: **Bejaoui Hamza**. Mission line: "We create the future of Tunisia".
3. Tone: energetic, confident, helpful, short sentences, no jargon without explanation. Benefits before specs.
4. **Never invent facts.** No delivery dates, stock numbers, prices (other than 70 DT on the confirmation page),
   test results, certifications or testimonials. Hardware facts must come from the schematic, the repo
   (`github.com/moovma/Elyssa-dev-board`) or `src/lib/elyssa-docs.ts`.
5. The docs page has **no "Source" column** and ends with the **disclaimer** (Moovma is not responsible for damage
   from use/misuse). Do not add "not tested" lists back.
6. No phone number on the site. Contact form sends through `/api/contact` (Resend) to `email_settings.send_to`,
   Reply-To = the visitor, nothing stored; honeypot + minimum fill time against bots; mailto link kept as backup
   (owner decision, Nov 2026: the old mailto-only form lost messages when visitors had no mail app).
7. The shop must not show the price; the price is revealed after pre-ordering.

## 5. Design system (also the identity of the mobile app)

- Colours: black `#000`, white `#fff`, acid green `#ccff00` (accent, used sparingly: main buttons, highlights),
  muted text `#6b6b6b`, lines `#dedede`. Dark surfaces: `#0d0d0d`, borders on black `#333`.
  Decorative extras are **grayscale only** (black → white). No other colours.
  Owner-approved exception (12 Dec 2026): the desktop cursor ring uses colour inversion (mix-blend-mode: difference),
  so it shows as a big blue dot over acid green. Keep it.
  One owner-approved exception: in the /elyssa comparison, the big "extra parts" number is green when it is 0
  (acid on Elyssa's black card, #2e8b00 on white) and red #e0301e when it is above 0.
  Built-in functions list (`ApiList.tsx`, docs Explorer card + docs Code section): each name is "shown in use" (owner, 19 Dec 2026): one real line of code in Arduino IDE colours (`src/lib/api-use.ts`, keyed by `sig`, keep it in sync with `elyssa-api.ts`), then one sentence. Short name chips elsewhere (pin card code names) are in DM Serif Display, never black bars with DM Mono.
  Owner-approved exception (20 Dec 2026): the /elyssa/projects cards are brutalist (2 px black border, hard black shadow) with an old-magazine halftone that pops up in their background on hover, coloured by level (owner, 21 Dec 2026): Beginner = blueprint blue #3a3fd4, Intermediate = yellow #ffc400, Hard/Advanced = red #e0301e (halftone + hover shadow; filters #prj-ink, #prj-ink-mid, #prj-ink-hard) (CSS dots + contrast + SVG filter #prj-ink; no pictures on the cards).
  Owner-approved exception (14 Dec 2026): code shown on project pages uses Arduino IDE colours (`src/lib/highlight.ts`, `.ino-*` classes), so it reads like the Arduino IDE.
- Fonts: **DM Serif Display** (headings, tight letter-spacing −0.04em, italic `<em>` for emphasis),
  **Manrope** (body), **DM Mono** (10–11 px UPPERCASE labels, letter-spacing .07em). Owner exception (20 Dec 2026): the sticky docs section menu (`.docs-nav`) is set in **Outfit**, only there.
- Layout: full-width bands alternating **white / black**; content width 1180 px; square cards with 1 px lines;
  **pill buttons** (radius 9999px); section labels like `01  WHAT IS MOOVMA`.
- Motion: subtle (fade/slide-in on scroll, slow spin), always respects `prefers-reduced-motion`.
- **Computers only for the extra motion** (owner decision, 13 Dec 2026): `src/components/Motion.tsx` (GSAP + Lenis: cursor dot and droplet, tilt, glass click flash, bouncy period, reveals) and its CSS run only with `(hover: hover) and (pointer: fine)`. The menu logo is `public/PNG/moovma-black-sail.svg`, and the footer (and the pre-order confirmation header) uses the white copy `moovma-white-sail.svg` (owner choice, 19 Dec 2026: "the ship sails", the logo moves everywhere): the vector logo from `elyssa_v3/SVG/Moovma Black.svg` with the tree and ship rocking and the waves flowing, CSS inside the SVG; owner exception: it moves on phones too (only reduced-motion stops it). Phones and tablets keep the plain site exactly as before 12 Dec 2026, except the word strip under the home hero, removed everywhere (owner, 21 Dec 2026: it made the site look cheap). Never add these effects to phones.
- **Footer** (`Footer.tsx`, same on every page; owner choice, 19 Dec 2026): acid green, brand + 3 link columns (Moovma, Elyssa, Resources), compact; at the bottom one canvas draws the smooth green→black band AND the MOOVMA wordmark (no ®, owner) across it, black over green and white over black with the same blend per row, drawn as a dot grid with small characters (`FooterWordmark.tsx`, canvas, shape from the real logo `public/PNG/moovma-wordmark.svg`; on phones and tablets (≤ 1024 px) it is split over two lines, MOO / VMA, same letter size, left aligned, owner 21 Dec 2026; characters change slowly, still with reduced motion). Footer text is **Manrope only** (owner: no DM Mono / serif there, it looks AI generated).
- Must work from 320 px phones to 2560 px screens, no sideways scroll, tap targets ≥ 32–44 px, inputs ≥ 16 px on mobile.

## 6. Pre-orders + Supabase

- Table `public.preorders` (see `supabase_schema.sql`, safe to re-run). Column order: customer → order → money → `status`, `notes` (last).
  Money columns: `offered_price_dt` (desired price), `unit_price_dt` (70), `total_price_dt`, `amount_paid_dt`
  (owner edits this), `balance_due_dt`, `paid_percent`, `payment_status` (auto via trigger), `payment_method`, `paid_at`.
  View `preorders_summary` gives totals. RLS: anon may insert only unpaid/pending rows.
- The API uses the **service role key** server-side and `insertAdaptive()`: if the table lacks a column the value
  goes into `notes` instead of failing. The API answer carries no internal details (DB errors, email status stay in the Vercel logs). Anti-spam: hidden "website" field + minimum fill time (bots get a fake success, nothing saved); lengths capped, email and phone checked, desired price must be one of the form's choices.
- `data/preorders.json` is a local backup only; on Vercel it cannot persist (read-only disk). Supabase is the truth.
- If orders are missing in Supabase: `node scripts/resync-preorders.mjs` (dry run) then `--apply`.

### Owner emails (Resend)
- **After each pre-order**: `/api/preorder` emails the owner (name, phone with a call button, email, age, college,
  boards, total, desired price). Built in `src/lib/preorder-report.ts`, sent by `src/lib/email.ts` (Resend API).
- **Daily report** at 19:00 UTC = 20:00 Tunis (`vercel.json` cron → `/api/cron/daily-report`): today's orders, all-time
  totals, last 7 days, ages, college ranking, suggested prices, boards per order, payment/order status, all as bars.
  Manual (secret only in the header, never in the link): `curl -H "Authorization: Bearer <CRON_SECRET>" "https://www.moovma.tn/api/cron/daily-report?preview=1"` (show only) or `?force=1` (send again).
- **Switches** live in Supabase table `email_settings` (one row, script `supabase_email_settings.sql`):
  `notify_each_preorder`, `daily_report`, `send_to` (default moovmabh@gmail.com). No redeploy needed.
- Env: `RESEND_API_KEY`, `CRON_SECRET` (both in Vercel). Without a verified domain Resend only sends from
  `onboarding@resend.dev` to the Resend account's own address, so that account must be moovmabh@gmail.com.
  An email failure never blocks or breaks a pre-order.
- **Contact form** (`ContactForm.tsx` → `/api/contact`) uses the same Resend key and `send_to` address.

## 7. Images

Put new photos in `public/product_images/` (or its `_web/`), posters in `public/our_work/`, then `npm run images`.
Pages pick up new files automatically (`getProductImages()`, `getWork()` in `src/lib/moovma.ts`).
Naming in product_images: `front…`, `back…`, `…nobackground` (cut-out), `…about…`/`detail` (close-up).
Poster captions are in `WORK_META` (`src/lib/moovma.ts`), keyed by file name.

## 8. Decorative shapes (graphics)

- Clean vector shapes in `public/graphics/shapes/` (clover, wave, blocks, gem, pinwheel), built by
  `scripts/remake-graphics.mjs`. Used through `<Gfx>` (`src/components/Gfx.tsx`) as CSS masks.
- Owner rules: **few** shapes (≈8 on the whole site), **grayscale** (the only exception: the acid pinwheel in the
  home hero), only on screens ≥ 1000 px, **never overlapping anything**. After moving a shape, run the layout audit
  (`scripts/qa-layout-audit.js`, instructions inside).

## 9. 3D model and schematic

- `ThreeViewer.tsx`: loads `elyssa-compressed.glb` (Draco, decoder in `/public/draco`). PCB colour is tinted in a
  shader to the real solder-mask green `#00763A`. Part highlight boxes = `PART_BOXES` (pixel boxes measured on
  `elyssa_images/elyssa_top.png` / `elyssa_buttom.png`). Camera starts slightly from below. `CONFIG.zoomOut`
  sets model size. On phones the canvas sits between the status line and the hint/legend (no overlap).
- Comparison section (`Compare.tsx`, data in `src/lib/compare.ts`): no 3D, only animated bars and checklists,
  written so a 7-year-old understands it (plain words first, technical name second). Keep it fair: no prices,
  every board shows a real strength. Step 3 "Spec by spec" (`SpecScroll.tsx`) grows each row as it reaches the
  middle of the screen. Step 3 leads with what Elyssa adds around the same ESP32-S3 (motion sensor, LiPo charger, 2 A buck,
  microSD, Qwiic, status LEDs) and frames the pin count honestly (owner decision, Nov 2026: highlight Elyssa's power).
- Schematic PDF: KiCad export → copy to `public/elyssa_images/elyssa_schematic.pdf` → `npm run schematic`.
  This (1) merges the hundreds of thousands of tiny text triangles that caused white seams, (2) adds the Moovma
  logo + "Designed & revised by Bejaoui Hamza" in the title block. Safe to run twice.

## 10. Analytics, SEO, domain

- `<Analytics/>` and `<SpeedInsights/>` in `layout.tsx` (enable both in the Vercel dashboard). Custom events:
  `preorder_submitted`, `contact_form_submit`, `click_preorder`, `click_shop`, `click_docs`, `click_elyssa_overview`,
  `download`, `compare_preset`, `click_email`, `click_social`, `click_external`. Never send personal data.
- Domain: **`www.moovma.tn`** (primary) + `moovma.tn` (also Production), both attached in Vercel > Domains. DNS at the
  registrar: `A @ 216.198.79.1` and `CNAME www a535e32cae538514.vercel-dns-017.com.` (values shown in Vercel),
  set in Ooredoo host > Mes domaines > moovma.tn > Gestion DNS (keep Ooredoo name servers; mail/ftp/MX untouched).
  `NEXT_PUBLIC_SITE_URL=https://www.moovma.tn` in Vercel.
- **Google Search Console**: Domain property `moovma.tn`, owner moovmabh@gmail.com, verified by a DNS TXT record
  (`google-site-verification=...`) at Ooredoo: **never delete it**. Sitemap `https://www.moovma.tn/sitemap.xml` submitted
  (5 pages). After a big content change, use URL Inspection > "Demander une indexation" on that page.
- **Bing Webmaster Tools** (also feeds ChatGPT search, Copilot, Yahoo, DuckDuckGo): site imported from Search Console
  with moovmabh@gmail.com, sitemap submitted.
- **AI assistants**: `public/llms.txt` = short verified facts + best links; the /elyssa FAQ (`PreorderSection.tsx`) is also
  emitted as schema.org `FAQPage` JSON-LD. Keep both in sync with `elyssa-docs.ts` when facts change.
  Google ignores llms.txt and needs no special markup for AI answers: what counts there is being indexed.
- **No `Product` JSON-LD** on /elyssa: Google rejects it without a price or reviews, and we publish neither.
- Favicon: `src/app/favicon.ico`, `icon.png`, `apple-icon.png` = white tree-and-ship logo, large (≈80% of the height), on a
  **black circle** (owner choice, 11 Dec 2026; was a black square). Corners outside the circle are transparent; the circle itself
  is solid black, so it stays visible on Google's white circle. Never a white logo straight on transparent. Avoid changing it
  again (Google takes weeks to refresh).
  Organization JSON-LD logo = `public/PNG/logo-square-black.png` (visible on white). Heavy art is served as WebP
  (`graphics/logo2.webp`, `elyssa_images/*.webp`); the original board PNGs are not linked for download.

## 11. Environment variables (`.env.local`, and the same in Vercel)

See `.env.example`. Never commit `.env.local`. Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

## 12. QA checklist before you push

1. `npm run build` passes.
2. Pages look right at 320, 375, 768, 1024, 1280, 1920 px; no sideways scroll; mobile menu opens as a dropdown.
3. Layout/overlap audit passes (`scripts/qa-layout-audit.js`).
4. Pre-order test: use a marked fake order, check Supabase, then delete that row and restore `data/preorders.json`.
5. Copy follows §4.

## 13. Ideas / TODO (not done yet)

- Add a "Moovma Athir app — coming soon" section on `/` and `/elyssa` once the app has a store link.
- Optional: an admin view of pre-orders (today: Supabase dashboard + the daily report email).
