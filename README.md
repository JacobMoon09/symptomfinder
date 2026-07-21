## What it is
**Symptom Finder** is a static, multilingual medical-information website. A user picks
or searches a symptom and gets plain-language explanations of what it might mean, how it
varies by age/sex, likely causes (color-coded by severity), and where to seek care —
always framed as **education, not diagnosis**, with sources and disclaimers. It is built
in the voice of a "senior software designer with a PhD in anatomy and an MD."


Link to website: symptomfinder.vercel.app



# Symptom Finder — Project Orientation

A handoff description so any developer or AI model can work on this site without
re-deriving its structure. **Read this before making changes.**



### Non-negotiable standing requirements (apply to every change)
- Every medical claim must be accurate and backed by reputable sources (Mayo Clinic,
  Cleveland Clinic, NHS, NIH MedlinePlus, FDA, CDC).
- Never sacrifice accuracy; if a symptom/cause is uncertain, say so.
- A visible legal/medical disclaimer must remain on content pages.
- The site is **primarily for US-based users**, but everything is translated into 8 languages.
- Prefer minimal, self-contained files that can be pasted into a web builder OR served statically.

## Tech stack & philosophy
- **Pure static site**: hand-written HTML + CSS + vanilla JS. **No build tool, framework,
  bundler, or dependencies.** All JS is ES5-style IIFEs.
- **No backend, database, accounts, analytics, or trackers.** User state (language, display
  prefs, symptom-checker entries) lives only in `localStorage`.
- Runs either as pasted files in a web builder or served via a local `http.server`. External
  calls happen only when the user acts (Google Maps / OpenStreetMap for Find Care; outbound
  links to NIH etc.).
- Design language: warm cream background, deep clinical-blue ink, amber accent; calm and
  trustworthy. Theming is driven by CSS custom properties in `:root`.

## Languages (8)
English (`en`, source), Spanish (`es`), French (`fr`), Mandarin (`zh`), Tagalog (`tl`),
Vietnamese (`vi`), Korean (`ko`), Russian (`ru`). All body content and UI chrome are fully
translated. A prominent **AI-translation banner** appears on non-English pages.

## Internationalization — the most important system to understand
There are **two** translation mechanisms:

1. **Chrome/UI strings** → `i18n.js`. A `STR` dictionary built with a
   `row("en","es","fr","zh","tl","vi","ko","ru")` helper (positional, 8 args in that fixed
   order). Applied via attributes:
   - `data-i18n` → sets `textContent`
   - `data-i18n-html` → sets `innerHTML`
   - `data-i18n-ph` → placeholder; `data-i18n-aria` → aria-label
   - `window.SF_t(key, fallback)` reads a string; `window.SF_applyI18n(root)` applies to a subtree.
   - **New standalone pages (privacy, OTC guide, glossary, directory) put their content here
     as chrome keys** — one place, all 8 languages.

2. **Body content** → `lang/<code>.json` (1242 keys each). The 6 category pages + the A–Z
   ailments list use `data-t` / `data-t-html` attributes with stable keys (e.g.
   `respiratory.s0.c1.n`, `ail.migraine`). `i18n.js` `loadBody(code)` fetches the JSON and
   swaps text; **missing keys fall back to the English DOM snapshot**, so partial languages
   are always safe. `en.json` is the source of truth.

**Generators** (Python, single source of truth for the big content): `gen_pages.py`
(+ `gen_pages_data.py`) build the 6 category pages and rewrite `lang/en.json`;
`gen_static.py` keys the hand-written pages and the 250 A–Z names, merging into `en.json`.
Per-language translations were produced by `tr_<lang>_*.py` scripts and validated by
`validate_lang.py` (tag-structure parity, well-formedness, link counts, and that
emergency/crisis numbers survive). NOTE: these Python scripts live in the working/scratchpad
directory, not in the shipped site folder.

**Emergency/crisis numbers**: US numbers (911 emergency, 988 crisis) are **always shown with
a "US / 미국 / США / …" label**, alongside the country's local numbers (Korea 119/109, Russia
103/112 + 8-800-2000-122, Vietnam 115, China 120, France 15/112 + 3114, etc.). **Rule: never
invent an unverifiable national hotline** — route via `findahelpline.com` + US 988 when no
verified local number exists.

## File map
- **Real pages (14)**: `index.html` (home), `generalsymptoms.html` (category hub),
  `respiratory / digestive / pain / skin / fever / mental.html` (6 category pages),
  `ailments.html` (A–Z of 250 conditions), `find-care.html`, `directory.html` (site map),
  `otc.html` (OTC medication guide), `glossary.html` (medical glossary), `privacy.html`.
- **Hidden data files**: `data-symptoms.html`, `data-ailments.html` — the symptom-checker
  database, fetched as text and parsed by the checker.
- **CSS**: `styles.css` (shared theme + all components), `care-finder.css` (Find Care page).
- **JS modules** (each self-contained, loaded on every page after `i18n.js`): `config.js`
  (feature toggles `SF_CONFIG`), `i18n.js`, `a11y.js` (display controls), `background.js`
  (liquid-glass animated background), `script.js` (symptom-checker sidebar), `care-finder.js`
  (Find Care), `search.js` (site search + deep-linking), `loading.js`
  (skeletons/progress/pull-to-reload/credit).
- **PWA**: `manifest.webmanifest`, `sw.js` (service worker, cache name currently `sf-v3`),
  `icon.svg`.
- Displayed brand is **"Symptom Finder"** (with a space); the shipped folder/zip omit the
  space (`SymptomFinder`) for web-path safety.

## Feature inventory
- **Symptom Checker** — a right-docked slide-out sidebar (`script.js`): pick age/sex, add
  symptoms with pain sliders, get ranked possible conditions. Launch circle opens it; a
  minimize circle on its left edge closes it. DB loads async (skeletons shown).
- **A–Z Ailments** — 250 conditions, color-coded severity (green/yellow/red), each linking to
  NIH MedlinePlus. Re-alphabetizes by translated name (`resortAZ`); CJK collapses to one
  pinyin/가나다 list. Every `<li>` has `id="ail-<slug>"` for deep-linking.
- **Find Care** (`care-finder.js`) — turns symptoms into a care-type suggestion and finds
  nearby facilities via Google Places (key in `config.js`) or free OpenStreetMap/Overpass;
  progress bar while searching.
- **Site search** (`search.js`) — nav search box indexing pages + 250 ailments + all symptoms
  (read from the lang JSON, so offline + localized). Ailment results deep-link to
  `ailments.html#ail-<slug>` and scroll+highlight; symptom results open the `<details>` on the
  relevant category page (`#sym-<page>-s<N>`).
- **Directory** (`directory.html`) — clickable map of all pages, linked from every footer.
- **Accessibility** ("Display" control, `a11y.js`) — Dark mode (defaults to OS
  `prefers-color-scheme`), Text size, and Dyslexia-friendly typography. Prefs persist in
  `localStorage` (`sf-theme`, `sf-fs`, `sf-dys`) and are applied pre-paint by a tiny inline
  `<head>` script on every page.
- **PWA / offline** — installable; `sw.js` precaches the whole app shell (all pages, JS/CSS,
  all 8 language files) so the site works fully offline.
- **Loading UX** (`loading.js`) — skeleton placeholders for blocky/async content, a top
  progress bar, and **pull-to-reload** (overscroll past the top reloads).
- **Credit** — bottom of every page: "Created by **Jacob Moon** · Contact:
  jacobmoonbusiness@gmail.com".
- **Liquid-glass background** (`background.js`) — light, dreamy drifting blobs + faint medical
  line-icons; toggle `liquidGlass:false` in `config.js`.

## Conventions & gotchas (read before editing)
- **CSS custom properties drive theming.** Dark mode = `html[data-theme="dark"]` re-maps the
  palette. Because `background.js` paints the glass surfaces with `!important` light colors,
  dark overrides need higher specificity + `!important`. Some callouts/badges have hard-coded
  light text that also need dark overrides.
- **Font sizes must scale:** write new sizes as `font-size:calc(Npx*var(--fsx))` (not bare
  `Npx`), or they won't respond to the text-size control. `--fsx` is 1 by default and is set
  by `html[data-fs="sm|lg|xl"]`.
- **New pages** must copy the standard `<head>` (stylesheet, PWA tags, the anti-flash inline
  script) and the standard end-of-body script block, then be added to: the service-worker
  precache list (`sw.js`, and bump `CACHE`), the directory, and — if searchable — `search.js`'s
  `PAGES` list.
- The **hero/banner image is intentionally removed**; the home hero is just the "Explore
  Symptoms" CTA.
- **Browsers cache aggressively.** When testing JS/CSS changes locally, serve from a **fresh
  port** or the old bundle sticks.
- **Testing caveat:** the in-app preview browser can report a zero-height window and cannot
  reliably render/verify programmatic scrolling — verify scroll-dependent behavior
  (deep-links, pull-to-reload) in a real browser.

## Build / test workflow
- No build step. Edit files directly; serve the folder with `python3 -m http.server <port>`
  and open in a browser. Service workers require `localhost` or HTTPS.
- To regenerate the big content from source, run the Python generators in order
  (`gen_pages.py` → `gen_static.py`), then the `tr_<lang>_*.py` translation scripts, then
  `validate_lang.py <code>` for each language before shipping.
- Ship by copying the site files to `SymptomFinder/` and rebuilding `SymptomFinder.zip`.
