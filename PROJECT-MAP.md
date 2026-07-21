# Symptom Finder — Project Map

> **Purpose:** the reference an AI assistant reads *instead of* re-scanning the codebase.
> Verified against the live files on **2026-07-16**. When you change architecture,
> update this file in the same turn. Facts here are load-bearing — don't guess, fix.

---

## 1. What this is

A **static, zero-dependency, multilingual medical-information website**. Hand-written
HTML/CSS/vanilla JS (ES5 IIFEs). **No build tool, no framework, no bundler, no backend,
no database, no accounts, no analytics, no trackers.** Open `index.html` and it runs.

**Owner/author:** Jacob Moon — contact `jacobmoonbusiness@gmail.com` (credited in the
footer of every page). Site is **primarily for US-based users**.

### Non-negotiable product rules (from the owner; treat as hard constraints)
1. **Never sacrifice medical accuracy.** Every claim must be backed by a verifiable
   scientific source, cited on-page. If a symptom/cause is unknown or uncertain, **say so
   explicitly** rather than guessing.
2. **Legal disclaimer stays on every page.**
3. **Everything stays translated in all 8 languages.** A feature isn't done until its
   strings exist in all 8.
4. **US emergency numbers (911 / 988) are ALWAYS present and labeled**, alongside any
   local number. Local-only is a defect. See §6.
5. **Never invent a crisis hotline.** Only verified official numbers; otherwise route to
   findahelpline.com + US 988. See §6.
6. Professional, engaging look; keep the HTML file count minimal.

---

## 2. Where the code lives  ⚠️ READ THIS FIRST

| | |
|---|---|
| **THE DELIVERABLE** | **`/Users/jacobmoon/Downloads/SymptomFinder.zip`** — the zip is the artifact the owner uses and ships. **An edit that is not in the zip did not happen.** |
| **Edit surface** | `/Users/jacobmoon/Downloads/SymptomFinder/` — the extraction of that zip. |
| **Fallback** | If the zip is ever unreadable, use the **highest-numbered** `SymptomFinder N` folder (macOS auto-numbers each re-download; `SymptomFinder 8` was newest as of 2026-07-16). Lower numbers are older snapshots — **ignore them; never edit them.** |
| **Version control** | **NONE.** Not a git repo. No history, no undo. |

### The zip workflow (owner directive 2026-07-16)

**A zip cannot be edited in place** — no tool writes into a compressed archive. The only
possible workflow is:

```
extract  ->  edit files in Downloads/SymptomFinder/  ->  re-zip  ->  verify
```

So "always edit the zip" means: **edit the extracted folder, then rebuild the zip in the
same turn.** Never leave a session with the two out of sync, and never edit a
`SymptomFinder N` copy.

```bash
cd /Users/jacobmoon/Downloads
rm -f SymptomFinder.zip
zip -qr SymptomFinder.zip SymptomFinder -x "*.DS_Store" "__MACOSX/*"
# then PROVE it: extract to a scratch dir and diff against the folder
```

⚠️ **Do NOT blindly trust either copy when they diverge — find out which is newer first.**
An earlier version of this map said "if they diverge, the zip wins"; that rule was wrong
and would have destroyed a whole session's work (on 2026-07-16 the folder was 90 minutes
ahead of the zip across 23 files). Compare timestamps and diff before deciding.

⚠️ **The batch pipeline now lives IN the project at `tools/` — it ships in the zip.**
It was previously kept in a temp scratchpad and was destroyed twice when that scratchpad
was wiped (2026-07-16 and again 2026-07-20), losing the whole build pipeline each time.
Keeping it in the deliverable is what stops that recurring. See `tools/README.md` for the
runbook; `tools/examples/` holds a complete worked batch.

| Script | Does |
|---|---|
| `tools/gen_batch.py` | injects a batch (DB records, `<details>` sections, English keys) |
| `tools/validate_lang.py` | the full battery — parity, stray-script, 911, tag parity, integrity, ranking safety. `--tr` checks a translation module **before** merging |
| `tools/merge_translations.py` | merges a validated `tr_batchN.py` into the 7 languages |
| `tools/rebuild_az.py` | regenerates the A–Z index from the symptom DB (idempotent) |

Nothing in `tools/` is loaded by the site, referenced by a page, or precached by the SW;
`robots.txt` disallows `/tools/`, and the folder can be excluded at deploy time. The scripts
resolve the site root from their own location, so there are no absolute paths in the zip.

**Still true — the ORIGINAL page generators are gone** (`gen_pages.py`,
`gen_pages_data.py`, `gen_static.py`, `fix_*_us_numbers.py`). The generated pages
(`respiratory/digestive/pain/skin/fever/mental.html`, `data-symptoms.html`,
`data-ailments.html`) and `lang/en.json` **cannot be rebuilt from scratch.** The HTML *is*
the source now. Edit it directly; never delete a generated page expecting to regenerate it.
`tools/gen_batch.py` only *appends* to those files — it does not recreate them.

- **No git = every edit is destructive.** Before touching a layout-critical or generated
  file, copy it to the scratchpad first. The owner has standing instruction:
  **show a diff before committing changes to layout-critical files.**

---

## 3. File inventory (37 files + `lang/` + `tools/`)

### Pages — 15 real, 2 hidden data files
Real (each: full chrome, nav, footer, credit, SW registration, OG/JSON-LD):
`index` `ailments` **`symptoms`** `generalsymptoms` `find-care` `directory` `privacy`
`otc` `glossary` `respiratory` `digestive` `pain` `skin` `fever` `mental`

`symptoms.html` = the A–Z Symptoms index (built 2026-07-17, regenerated per batch; 170 entries as of batch 34 — always regenerate it from `data-symptoms.html` rather than trusting this number). Each entry
deep-links to its full entry on the owning category page (`<cat>.html#sym-<cat>-sN`), is
translated via `data-t="sym.<id>.n"`, and carries a body-system dot (`.cat-<cat>`) that
deliberately does NOT encode severity — symptoms have no severity in the data.

Hidden data (fetched by `script.js`, not user-navigable, no chrome):
`data-symptoms.html` (25K) · `data-ailments.html` (139K)

### JavaScript — load order matters
Every page loads, **in this exact order**:

```
config.js → i18n.js → a11y.js → background.js → script.js → body-map.js → search.js → loading.js
```

**Exception:** `find-care.html` substitutes `care-finder.js` for `script.js`.
👉 This bit once: a change anchored on `script.js` silently skipped find-care.html.
**When adding a script tag site-wide, verify find-care.html separately.**

| File | Size | Role |
|---|---|---|
| `config.js` | 1.8K | `window.SF_CONFIG` feature flags. **Loads first, always.** |
| `i18n.js` | 167K | The core. Flags, lang selector, **330** chrome keys, body-JSON loader. |
| `a11y.js` | 5.6K | "Display" control: theme / text size / dyslexia font. |
| `background.js` | 9.7K | Animated liquid-glass background. **Paints surfaces with `!important`** — see §7. |
| `script.js` | 20K | Symptom-checker sidebar + ailment ranking. Not on find-care. |
| `search.js` | 9K | Nav search box, site index, deep-link scrolling. |
| `loading.js` | 10K | Skeletons, progress bar, pull-to-reload, **footer credit**, bookmark prompt, nav scroll cue. |
| `care-finder.js` | 33K | Find Care Near You (OSM/Google Places + pharmacy). find-care.html only. Fully i18n'd. |
| `body-map.js` | 33K | Interactive body-region map (original SVG embedded). See §5e. |
| `sw.js` | — | Service worker, cache **`sf-v52`**. |

### CSS
`styles.css` (54K, all shared) · `care-finder.css` (10K, find-care only)

### Data
`lang/{en,es,fr,zh,tl,vi,ko,ru}.json` — **en 3382; the other 7 are 3328** (the 7 carry
extra keys en renders from inline fallbacks: `sym.*` name/desc + en-only `.alias` keys live
only in en; see §5d/§5f/§5g). All complete. Verified. Counts grow each batch.

### Assets / meta
`favicon.ico` `icon.svg` `og-image.svg` `manifest.webmanifest` `robots.txt`
`sitemap.xml` (15 urls) `_headers` (CSP/HSTS/nosniff/frame-DENY)

### Docs
`README.md` (orientation for other models) · `README-structure.md` ·
`SITE-SETUP.md` (deploy to-dos) · `PROJECT-MAP.md` (this file)

---

## 4. Global API surface

```js
window.SF_CONFIG                    // config.js — feature flags
window.SF_LANG                      // i18n.js  — current lang code, e.g. "en"
window.SF_t(key, fallback)          // i18n.js  — look up ONE chrome string
window.SF_applyI18n(root)           // i18n.js  — apply data-i18n* under root (default: document)
window.SF_loadBody(code)            // i18n.js  — fetch+apply lang/<code>.json
window.SF_bt(key, fallback)         // i18n.js  — look up ONE body-dict string (see §5d)
window.SF_rankAilments(list,age,sex)// script.js — sidebar scoring
window.SF_bar.start() / .done()     // loading.js — top progress bar
window.SF_skeleton.tiles|cards|lines(n) // loading.js — shimmer HTML string
```

**Two custom events:**
- `sf:langchange` — fires on language switch. **Anything that renders text must re-paint
  on it**, including JS-injected DOM, which `SF_applyI18n` won't reach unless you call it
  on the new node.
- `sf:regionchange` — fires when a body region is selected/deselected; both rankers
  re-rank on it. See §5e.
- `sf:bodyready` — fires once `lang/<code>.json` is actually **in memory**. `sf:langchange`
  is dispatched while that fetch is still in flight, so anything reading `SF_bt` must
  repaint on this one too, or it silently stays English. (Both orders are safe.)

Standard defensive idiom used everywhere — keep it, modules must tolerate being disabled:
```js
function T(k, en) { return window.SF_t ? window.SF_t(k, en) : en; }
if (window.SF_bar) window.SF_bar.start();
```

**localStorage keys:** `sf-lang` `sf-theme` `sf-fs` `sf-dys` `sf-age` `sf-sex`
`sf-symptoms` `sf-loc` `sf-bm` (bookmark prompt dismissed) `sf-visits` (visit counter)
`sf-regions` (selected body regions) · `sf-ailments` (added known conditions)

### Defaults (owner-specified 2026-07-16 — these are choices, not accidents)

| Pref | Default | Set in |
|---|---|---|
| Age | **`adult`** | `script.js` `DEF`, mirrored in `care-finder.js` `load()` |
| Sex | `all` | same |
| Theme | **`light` always** — OS `prefers-color-scheme` is deliberately NOT followed | `a11y.js` `effectiveTheme()` |
| Text size | **`sm`** (smallest) | `a11y.js` `applyAll()` + the pre-paint `<head>` script |
| Dyslexia | off | `a11y.js` |
| Pain | **`null` = unspecified** — owner decided against a default; the ranker reads `null` as a neutral best-fit, so a real default would silently skew results | `script.js` / `care-finder.js` |

---

## 5. The i18n system — two separate tiers ⚠️

**The single most important thing to understand. Mixing up the tiers is the #1 bug source.**

### Tier A — "chrome" strings → hard-coded in `i18n.js`
- **Where:** the `STR` dict in `i18n.js`, built with a **positional** helper:
  `row("en","es","fr","zh","tl","vi","ko","ru")` — **order is fixed, all 8 required.**
- **Markup:** `data-i18n` (textContent) · `data-i18n-html` (innerHTML) ·
  `data-i18n-ph` (placeholder) · `data-i18n-aria` (aria-label)
- **Count:** 171 keys. In use: 694 `data-i18n` + 54 `data-i18n-html`.
- **Used by:** nav/footer/controls **and the whole of** `privacy` `otc` `glossary`
  `directory` — these four pages are chrome-key-only, self-contained, no JSON.
- **Key families:** `a11y_*` `dir_*` `search_*` `privacy_*` `otc_*` `gl_*` `pull_*`
  `credit_*` `nav_*` `sources_h`

### Tier B — body content → `lang/<code>.json`
- **Markup:** `data-t` / `data-t-html`. In use: 675 + 567.
- **Loader:** `SF_loadBody(code)` fetches the JSON and applies it.
- **Fallback:** a missing key falls back to the **English DOM snapshot** — so partial
  languages are always safe, never blank. Also means **a missing key fails silently.**
- **Used by:** the 6 category pages + `index` `ailments` `generalsymptoms` `find-care`.
- **Lookup API (2026-07-16):** `window.SF_bt(key, fallback)` reads ONE string out of the
  loaded body dictionary. Needed for JS-rendered text that has no element to tag with
  `data-t` — see §5d.

⚠️ **`sf:langchange` fires while `lang/<code>.json` is still downloading** (it is dispatched
right after `loadBody()` is *called*). Anything reading `SF_bt` on `sf:langchange` alone
reads an empty cache and silently stays English. **Listen for `sf:bodyready`** — dispatched
once the dictionary is actually in memory. Both `script.js` and `care-finder.js` repaint on
both events (either arrival order works).

## 5d. Symptom names/descriptions are TRANSLATED via lang JSON, not the DB

The symptom database (`data-symptoms.html`) is **English-only by design** and stays that
way. Translations live in `lang/<code>.json` under **`sym.<id>.n`** (name) and
**`sym.<id>.d`** (description) — 116 keys × 7 languages, added 2026-07-16. `en.json` is
deliberately NOT given these keys: English comes from the DB itself via the fallback.

**Anything rendering a symptom name MUST go through `symName(s)` / `symDesc(s)`**, defined
identically in `script.js` and `care-finder.js` (keep in sync). Rendering `s.name` directly
is the bug this fixed: the checker and Find Care showed English names in all 8 languages.
Symptom search matches the translated text **and** the English, so an English term still
finds a symptom while the UI is in another language.

**Ailment names + DB labels are ALSO translated now (2026-07-17):**
- **Ailment name** — each `data-ailments.html` record carries **`k`**, the lang-JSON key
  holding its translated name. 100 of 193 reuse a key that already existed (the A–Z page's
  `ail.<slug>`, or a category cause name like `fever.s7.c4.n`); the other 93 got new
  `ail.<slug>` keys. Render via **`ailName(a)`** → `SF_bt(a.k, a.name)`.
- **spec / specShort / care / catLabel** — ~30 distinct short labels, translated via
  **`med_<slug>`** chrome keys (slug of the English value; `spec`+`specShort` share the
  table). Render via **`medLabel(v)`** → `T("med_"+slug, v)`.
- ⚠️ **`isER(a)` and the `seenSpec[a.spec]` dedupe compare against the RAW English** `spec`
  — that is logic, not display, and MUST stay English. Only the visible label goes through
  `medLabel`. Same for `a.search` (the Google/OSM query string) and `a.k` (a key, not text).
- `ailName`/`medLabel` are duplicated in `script.js` and `care-finder.js` — keep in sync.

**Reuse trick when adding names:** slugify the English and check `lang/en.json` for an
existing `ail.<slug>` or `*.n` key with that slug before writing a new translation — it
saved 100 of 193 here.

**Stray-script sweep** (rebuilt 2026-07-16, the lost validator's Latin-sweep): flags a
character from the wrong writing system (CJK in Russian, a Latin word in Chinese, …). It
caught 4 real contaminations this session. Allowlist must include legit Latin: `°C`, `OTC`,
disease abbreviations (`ADHD` `COPD` `HIV/AIDS` `IBS` `UTI` `DVT` `PCOS`), and element/type
letters (`Vitamin B12`, `Hepatitis A/B/C`, incl. Korean letter-first `A형 간염`). Script is
in §12.

### Deciding which tier for new content
> New standalone page → **chrome keys** (all 8 langs in one file, no JSON churn).
> New symptom/ailment body content on a category page → **lang JSON** (all 8 files).

### `resortAZ()` — don't remove it
The A–Z ailments index must be re-bucketed and re-sorted **by the translated name** after
a language change, and the jump bar rebuilt. Latin/Cyrillic bucket by first letter; **CJK
collapses to a single list.** Without it a translated A–Z is mis-alphabetized.

---

## 5b. Find Care: the care-tier / emergency trigger  ⚠️ safety-critical logic

`care-finder.js` decides how alarmed to make the user. Changing these rules changes who
goes to an ER. **Under-warning is the dangerous failure; over-warning causes real harm
too (needless fear + ER load). Re-run the measurements below after any change.**

**The database states ER status itself** — use it, don't infer:
- `spec === "Emergency (ER)"` / `search === "emergency room"` → **16** genuine ER ailments.
- `sev === "r"` is NOT the same thing: **26** red ailments are serious but *not* ER
  (Cancer, Dementia, Lung Cancer, Melanoma, Hepatitis …). The pre-2026-07-16 code sent
  Dementia and Cancer matches to the **emergency room** — a real bug.

**Symptoms carry no severity of their own** (no `sev` field on the 58 symptom records);
only ailments do. Severity must be derived from the *match*, via `emergencyMatch()`:
an ER-type ailment, in the **top 3**, with `avgFit >= 1` (reported intensity inside the
range that condition expects) and (`m >= 2` matched symptoms **or** `maxPain >= 7`).

**Measured on the real DB (reproduce before/after any change):**

| | old rule | current rule |
|---|---|---|
| single symptom @ default pain fires ER | **35/58 (60%)** | **0/58** |
| chest pain @9-10 → Heart Attack | fires | **still fires** |
| wheezing @9 → Anaphylaxis | fires | **still fires** |
| chest pain @6, cough @3 | fires | correctly silent |
| Dementia / Cancer match | **sends to ER** | routed to a doctor |

Tiers: `null` nothing chosen · `r` credible ER · `y` any red-or-yellow match that is not
a credible ER (a suspected cancer needs a doctor, not an ambulance) · `g` only mild
matches.

**Severe pain is a SEPARATE, independent signal** (owner rule 2026-07-16): any symptom the
user rates **>= 8/10** shows the `sev_pain_*` notice in both the sidebar and Find Care,
regardless of how well anything matches. It is deliberately **not** the ER banner — 8/10 is
the user's own report of debilitating pain, and "go to an ER now" would be wrong for a
tension headache at 8/10; it escalates conditionally on red flags (sudden / worsening /
other warning signs) instead. Both notices can show together for a real emergency.
Verified: **no symptom's default pain is >= 8**, so this only fires on a deliberate slider
move, never merely on adding a symptom. `SEVERE_PAIN = 8` is defined in BOTH `script.js`
and `care-finder.js` — keep in sync.

## 5c. OTC suggestions — deliberately conservative

`OTC_FOR` maps symptom id → OTC category, **duplicated in `care-finder.js` AND
`script.js`** (the two never load on the same page, so they cannot share one copy without
adding a file). ⚠️ **Keep the two maps in sync.**

Rules baked in, do not loosen without the owner: **categories only — never a brand, never
a dose**; only symptoms `otc.html` already documents with a source; each chip deep-links to
`otc.html#otc-<cat>` (8 anchors added 2026-07-16). "Where to get it" = a **Pharmacy** care
option (OSM `amenity=pharmacy`) which surfaces the real nearby CVS/Walgreens rather than
hardcoding a chain.

⚠️ **The gate is "no RED match in the top 8" — NOT "every match is green".** The green gate
looks safer and is what was built first, but measurement showed it fires for **0 of the 17**
OTC-eligible symptoms (nearly every symptom drags in some yellow ailment), i.e. the feature
could never appear at all. "No red" fires for **10/17** and still keeps OTC away from
anything serious — including red-but-not-ER matches like a suspected cancer, beside which
OTC advice is useless and tasteless. Because OTC can therefore appear next to "You should
see a doctor", `fc_otc_why` must NOT claim the symptoms are mild — it says OTC relieves
symptoms rather than treating the cause, and to still follow the care advice above.
**Any change to this gate must be re-measured, not reasoned about.**


## 5e. Body-region map (`body-map.js`) — added 2026-07-17

⚠️ **The artwork is ORIGINAL.** It is generated from our own coordinate system (the
generator lives in the scratchpad, reproduced in this file's history). The owner's
reference image was a **watermarked Shutterstock/VectorMine illustration — it was NOT
traced or derived from.** Anatomical region names are facts; the drawing is ours. If the
figure is ever regenerated, keep it original.

**Structure:** two figures, **25 front regions + 17 back** = the owner's exact spec.
Each body part (head/torso/arm/leg) has a smooth silhouette as a `clipPath`; region bands
are plain rects **clipped** to it, so the outline stays natural while each band's own
stroke draws the dividing lines. The silhouette is stroked separately on top (a clipped
stroke renders at half width).
- ⚠️ Bands must start at the **top of the silhouette** (y=92), not at the shoulder line —
  otherwise the trapezius is unfilled and the page background shows through as a hole.
- ⚠️ Do not duplicate the closing point of a Catmull-Rom outline — it loops back on itself
  and draws a cusp near the neck.
- Paired left/right shapes share ONE `data-region`, so clicking either lights both.

**Theming (owner rule):** the PANEL BACKGROUND follows the theme (yellow light / blue
dark) but the **region fills and dividing lines are identical in both themes**. That is
deliberate — do not wire them to theme variables. Verified in both modes.

**Mounted on:** category pages (static `[data-bodymap]`), the sidebar, and Find Care. The
sidebar and Find Care build their DOM lazily, *after* body-map.js's initial `mountAll()`
sweep, so both call `SF_bodyMap.mountAll()` explicitly. Selection persists in
`sf-regions` and fires **`sf:regionchange`**; both rankers re-rank on it.

### How regions affect ranking — and what they CANNOT do

Regions come from **symptom tags** (`data-symptoms.html` `.r`), never invented per-ailment
tags. An ailment is "in" a region when a chosen symptom it explains is felt there
(`regionBoost`, +0.8, duplicated in `script.js` and `care-finder.js` — keep in sync).

**It is a BOOST, never a filter** — selecting a region must never hide a serious match.
**19 of 58 symptoms are deliberately untagged** (fever, fatigue, low mood…): they are not
localised, so tagging them everywhere would make region selection meaningless. Ailments
matched only through them get no boost rather than a penalty.

⚠️ **Measured limitation, do not mistake for a bug:** with a **single** symptom the boost
changes nothing, because every ailment linked to that symptom gets the same boost. It
discriminates only when symptoms span **several** regions — which is its actual job.
Measured: joint pain + cough → no region = respiratory ailments top; select **knee** →
Lupus/Osteoarthritis/RA jump to the top; select **thorax** → respiratory returns. Re-run
that before/after check after any change here.

⚠️ **`chin` and `pubic` have no symptom mapped**, so clicking them cannot affect ranking
yet — the 58-symptom DB has no chin or genital symptoms. This resolves when the DB grows.


## 5f. Symptom search aliases (Task 1, Phase A — 2026-07-17)

The owner's complaint was "many symptoms simply do not exist when searched for". Measured
against 40 realistic lay searches, that was mostly a **search** problem, not a coverage
problem: **32% -> 100% hit-rate** after adding lay-term aliases. No new medical data.

- **397 aliases across all 58 symptoms**, stored twice because the two search surfaces
  read different sources:
  - `data-symptoms.html` record `.a` -> the sidebar + Find Care symptom search (`aliasHit()`,
    duplicated in `script.js` and `care-finder.js` — keep in sync).
  - `lang/en.json` **`<cat>.s<N>.alias`** -> the NAV search (`search.js` reads lang JSON,
    not the DB). Scores **25**, below any real name match, so "cough" still surfaces
    Persistent Cough itself ahead of things merely listing it as a synonym.
- **Search synonyms only — never displayed, never a medical claim.**
- Matching is two-directional: alias contains query ("cough" -> "hacking cough"), and a long
  query contains the alias ("my stomach ache is bad" -> "stomach ache"). The `>=4` length
  guard stops tiny aliases matching inside unrelated words.
- **English only.** Deliberate: the site is US-first and symptom NAMES are already
  translated, so a Korean user typing 무릎 already matches. Per-language aliases are a
  future addition.
- ⚠️ **Safety:** "kill myself", "suicidal", "want to die", "self harm" etc. are aliased to
  `mental-thoughts-of-suicide-or-self-harm` on purpose, so the crisis messaging is
  reachable by the words people actually type. Do not prune these.

⚠️ **Two symptoms share a display name** ("Unintentional Weight Loss" exists in BOTH
`digestive.s9` and `fever.s7`). Keying anything by symptom NAME alone silently collapses
them — that lost one alias key. **Key by (category, name) or by id.**

⚠️ **`search.js` renders with `textContent` but lang JSON is HTML-escaped**, so names
showed as "Nausea &amp; Vomiting". `deent()` decodes for display only (safe — textContent
never parses markup). Any new lang-JSON text rendered via textContent needs the same.

**Testing gotcha:** the nav index is lazy. The FIRST query fetches `lang/en.json`, so a
test that reads results ~300ms after the first keystroke sees an empty list and looks like
a bug. Warm the index with a throwaway query first.


## 5g. Symptom DB expansion (Task 1, Phase B) — batched, sourced

Growing the symptom DB from 58 toward ~200, in **reviewable batches**, each fully sourced
(MedlinePlus/NIH), with ailment links carrying pain ranges, a region tag, aliases, and
name+desc in all 8 languages. **NEVER invent links or pain ranges to hit a number.**

Per new symptom the checklist is: (1) `data-symptoms.html` record with `r` region tag +
`a` aliases; (2) a `<details>` section on the owning category page with `data-t` keys +
sourced cause links; (3) `sym.<id>.n/.d` in the 7 non-en lang files; (4) any new ailment
gets an `ail.<slug>` name (all 8) + a `.k` key on its DB record; (5) rebuild the A–Z
symptoms page; (6) run the full validation battery (structure, 8-lang completeness,
stray-script sweep, tag parity, deep-link resolution, ranking + safety simulation).

**Batch 1 (2026-07-17): +3 symptoms → 61.** `pain-painful-urination-dysuria` (pubic,
pelvis), `pain-menstrual-cramps` (pelvis, pubic, abdomen), `pain-toothache-dental-pain`
(chin, cheek). +3 ailments → 196 (Kidney Stones, UTI, Endometriosis, Ectopic Pregnancy,
Tooth Decay, Dental Abscess, Sinusitis were the new/linked ones). **This batch filled the
last two empty body-map regions (`chin`, `pubic`) — every region now maps to a symptom.**
Verified: Ectopic Pregnancy is `sev-r` and the ER banner fires for menstrual cramps at
9/10 but not 4/10; the new regions discriminate (chin→dental, pubic→urinary).

**Batch 2 (2026-07-17): +4 symptoms → 65.** `fever-dizziness-lightheadedness`,
`fever-heart-palpitations`, `respiratory-runny-nose-rhinorrhea`,
`digestive-rectal-bleeding-hemorrhoids`. +3 ailments → 199 (Vertigo, Low Blood Pressure,
Anal Fissure). Generated via `gen_batch.py` from a structured `batch2_data.py`, translated
via `tr_batch2.py` (76 keys/lang), both validated (tag parity, stray-script, 911
preservation). **This batch also fixed a ranking fear-bug it surfaced:** mild rectal
bleeding led with "Colorectal Cancer" purely from DB tie-order. Added a **severity
tiebreak** to both rankers — on EQUAL match score, lead with the less-severe cause
(g<y<r), then by name. Serious causes still show with red dots + emergency banner.
**Verified across all 65 symptoms at pain 5 & 9: the emergency banner is identical and no
red ailment drops from the top 3** — the tiebreak only reorders genuine ties. `SEV_ORDER`
is defined in both script.js and care-finder.js (keep in sync).

**Batch 3 (2026-07-17): +4 symptoms → 69.** `respiratory-ear-pain-earache` (cheek),
`digestive-loss-of-appetite` (abdomen), `digestive-excessive-gas-flatulence` (abdomen),
`skin-hair-loss` (forehead, back-head). +5 ailments → 204 (Ear Infection, Swimmer's Ear,
Earwax Blockage, Hair Loss, Gas (Flatulence); also linked Sinusitis, Depression, Anemia,
Autoimmune/Thyroid Diseases, Celiac/IBS/Lactose Intolerance, Cancer). Generated via
`gen_batch.py` from `batch3_data.py`, translated via `tr_batch3.py` (67 content keys + 8
sym mirrors per lang). Full validation green: completeness (all 8 langs), tag parity,
stray-script clean, 911 preserved. **Ranking safety verified:** no ER exposure for any of
the 4 (benign) symptoms, so the emergency banner cannot fire; benign causes headline at
all sane pain levels (loss-of-appetite → Gastroenteritis/Depression lead, Cancer never
#1). **A-Z Symptoms page regenerated to all 69 entries** (18 letters); every anchor
resolves to a real `#sym-<cat>-s<N>` section. SW bumped `sf-v16` → **`sf-v17`**.

**Batch 4 (2026-07-18): +6 symptoms → 75.** `respiratory-nosebleed-epistaxis` (nose),
`respiratory-ringing-in-ears-tinnitus` (cheek), `respiratory-bad-breath-halitosis` (mouth),
`pain-muscle-cramps-spasms` (leg, thigh, foot), `pain-frequent-urination` (pubic, pelvis),
`fever-excessive-thirst` (none). +9 ailments → 213 (Nosebleeds, Tinnitus, Bad Breath,
Muscle Cramps, Peripheral Artery Disease, Overactive Bladder, Diabetes, Enlarged Prostate
(BPH), Dry Mouth; also linked Allergic Rhinitis, Blood Thinners, Thrombocytopenia, Earwax
Blockage, Vertigo, Tooth Decay, Postnasal Drip, Dehydration, Statins, UTI). All new
ailments reuse existing translated specialties (ENT/Urology/Cardiology/Endocrinology/
Primary care) so every `med_<slug>` label stays localized. `ail.tinnitus` +
`ail.peripheral-artery-disease` name keys pre-existed and were already translated.
Generated via `batch4_data.py`, translated via `tr_batch4.py` (103 keys + 12 sym mirrors).
Full validation green: completeness, tag parity, stray-script (2 defects caught + fixed:
a stray CJK char in RU, Russian text in a KO slot), 911 preserved. **Ranking safety
verified across all 75 symptoms at pain 5 & 9:** 0 false ER banners at pain 5; the 14 that
fire at pain 9 are all genuine emergencies; none of the 6 new symptoms fire. Benign/
appropriate-yellow causes headline within each new symptom's normal pain range (diabetes
leading for frequent-urination/thirst is a correct flag, not a fear-bug). **A-Z page
regenerated to 75 entries.** SW bumped `sf-v17` → **`sf-v18`**.

**Batch 5 (2026-07-18): +6 symptoms → 81.** `pain-eye-redness-or-pain` (eye),
`pain-blood-in-urine-hematuria` (pubic, pelvis), `pain-difficulty-urinating-weak-stream`
(pubic, pelvis), `respiratory-mouth-sores-ulcers` (mouth), `fever-cold-hands-and-feet`
(fingers, foot), `respiratory-sneezing` (nose). +11 ailments → 224 (Conjunctivitis, Dry
Eye, Stye, Acute Glaucoma/Uveitis, Bladder Cancer, Urinary Retention, Canker Sores, Cold
Sores, Oral Thrush, Oral Cancer, Raynaud's; plus linked UTI, Kidney Stones, Enlarged
Prostate, hypothyroidism, anemia, PAD, allergic/nonallergic rhinitis, common cold,
medicines). No Ophthalmology specialty exists → eye conditions route to **Primary care**
(like the pre-existing `eye strain`), search term "eye doctor". Five name slugs pre-existed
+ were already translated (dry-eye, stye, canker-sores, cold-sores, conjunctivitis-pink-eye).
Generated via `batch5_data.py`, translated via `tr_batch5.py` (97 keys + 12 mirrors) — clean
on first validation pass. **Ranking safety verified across all 81 symptoms at pain 5 & 9:**
0 false ER banners at pain 5; the two new cancers (bladder, oral) **never headline** —
benign/yellow causes lead within normal pain ranges, with glaucoma & urinary-retention
surfacing only at severe pain (8), which is clinically correct. **A-Z page → 81 entries.**
SW bumped `sf-v18` → **`sf-v19`**.

**Batch 6 (2026-07-18): +2 symptoms → 83.** `fever-sudden-confusion-or-disorientation`
(no region — systemic), `fever-slurred-speech` (mouth, cheek). +0 new ailments — this
batch only added new **links** from these 2 symptoms into 6 pre-existing ailments
(Dehydration, Hypoglycemia, Urinary Tract Infection, Stroke, Sepsis, Migraine With Aura),
so the ailment count stays **224**. Content is CDC/NIH FAST-stroke-sign framed (face
drooping, arm weakness, speech, time) — sourced against standard MedlinePlus/NIH stroke,
sepsis, hypoglycemia, dehydration, and UTI-in-older-adults guidance. Translated by hand
(no `batch6_data.py`/`tr_batch6.py` generator scripts — those tools no longer exist per
§2 — content and all 8 translations were authored directly in the lang JSONs and
`fever.html`). **Ranking safety verified (recomputed `SF_rankAilments` logic in Python)
at pain 5 & 9 for both symptoms:** at pain 5 the top match is a yellow cause
(Hypoglycemia/UTI for confusion; Hypoglycemia/Migraine for slurred speech) — Stroke/Sepsis
do NOT headline at moderate pain; at pain 9 the correct red causes surface on top (Sepsis
then Stroke for confusion; Stroke for slurred speech). Confirmed append-only: all
pre-existing symptom links on the 6 touched ailments are byte-identical to before this
batch — zero regression risk to existing rankings. **A-Z page → 83 entries** (inserted
"Slurred Speech" and "Sudden Confusion or Disorientation" in correct alphabetical
position in the S block). SW bumped `sf-v19` → **`sf-v20`**.

**Batch 6 QA pass (post-completion, before starting Batch 7):** recounted both DB files
directly (83 symptoms / 224 ailments, matches log); diffed all 8 lang JSONs for key
parity on the 36 new content keys (alias excluded, EN-only by design) — clean, no
missing/extra keys, no key identical to its EN counterpart (i.e., no untranslated
leftovers), no mojibake markers; confirmed `mental-thoughts-of-suicide-or-self-harm` and
its crisis aliases (`kill myself`, `suicidal`, etc.) untouched; confirmed `fever.html`
tag balance (15 open/15 close `<details>`) and both new `sym-fever-s13`/`s14` ids present
exactly once; confirmed `sw.js` cache bumped; rebuilt the zip and diffed it byte-for-byte
against the folder — in sync. No mistakes found this batch.

**Batch 7 (2026-07-18): +3 symptoms → 86.** `pain-testicular-pain-or-swelling` (pubic,
groin), `digestive-persistent-hiccups` (thorax, abdomen),
`respiratory-snoring-or-noisy-breathing-during-sleep` (nose, mouth, thorax). +3 ailments →
227 (Epididymitis y, Inguinal Hernia y, Testicular Torsion r — all new, MedlinePlus/Mayo/
Urology Care Foundation "golden window" sourced). Also **linked** 6 pre-existing ailments
to the new symptoms with no new records needed: GERD, Anxiety, Stroke (for hiccups); Common
Cold, Allergic Rhinitis, Sleep Apnea (for snoring). Hand-authored content + all 8
translations directly in the lang JSONs and `pain.html`/`digestive.html`/`respiratory.html`
(no generator scripts, per §2). **A-Z page → 86 entries** (Persistent Hiccups, Snoring or
Noisy Breathing During Sleep, Testicular Pain or Swelling inserted alphabetically). SW
bumped `sf-v20` → **`sf-v21`**.

**Batch 7 QA pass — 2 mistakes found and fixed before moving to Batch 8:**
1. `pain.s18.seek` (testicular torsion emergency copy) was written without a 911 reference
   in all 8 languages and in the `pain.html` English fallback — inconsistent with every
   other emergency `.seek` string on the site. Fixed by adding "call 911 (US) or your local
   emergency number" (reusing the site's existing vetted phrasing) to all 8 languages plus
   the HTML fallback; re-verified 911 present in all 8.
2. **Ranking-safety simulation caught a real fear-bug before ship:** the initial
   Stroke↔hiccups link (`pmin:4, pmax:6`) let **Stroke (red) outscore GERD/Anxiety (yellow)
   at a moderate self-reported intensity of 5** — hiccups' own intensity scale only runs
   1–6, so pmin 4 was too low relative to GERD/Anxiety's pmax 4, letting Stroke win on
   score rather than needing the tie-break. This is the same class of bug the tie-break
   fix in Batch 2 targeted, but here the scores weren't even tied, so tie-break never
   engaged. Fixed by tightening the link to `pmin:6, pmax:6` (only the top of the scale)
   in both `data-ailments.html` and the matching `<li>` in `digestive.html`. Re-simulated:
   at pain 5, Anxiety/GERD (y) now correctly lead; Stroke (r) only leads at pain 9 (and
   pain 6, the scale's max). Testicular-pain and snoring rankings were clean on first pass
   (benign causes lead at pain 5, Testicular Torsion/nothing-red only surfaces
   appropriately at pain 9).
Recounted both DB files directly after fixes (86 symptoms / 227 ailments — matches this
log); diffed all 8 lang JSONs for key parity on the 48 new content keys — clean; confirmed
no key identical to EN; no mojibake; confirmed self-harm strings untouched; confirmed
`pain.html`/`digestive.html`/`respiratory.html` `<details>` tag balance and each new id
present exactly once; confirmed `sw.js` bumped; rebuilt the zip and diffed byte-for-byte
against the folder — in sync.

**Batch 8 (2026-07-18): +2 symptoms → 88.** `skin-nail-changes` (fingers),
`fever-loss-of-consciousness-or-fainting` (no region — systemic). +3 ailments → 230
(Fungal Nail Infection g, Vasovagal Syncope g, Seizure r — all new, MedlinePlus/Mayo/AHA
sourced). Linked 6 pre-existing ailments with no new records: Psoriasis, Anemia, COPD,
Lung Cancer (nail changes); Low Blood Pressure, Arrhythmia (fainting). **Ranking safety
simulated BEFORE building the HTML/translations this time** (lesson from Batch 7): nail
changes (its own scale 1–5) — benign/yellow causes lead at pain 3, Lung Cancer (r) only
surfaces at the scale's max (5); fainting (scale 1–10) — Low Blood Pressure (y) leads at
pain 5, Arrhythmia/Seizure (r) correctly surface at pain 9. No fear-bug found, no fix
needed. **One translation defect caught and fixed pre-ship:** a stray CJK character
(`長`) had been typed into the Russian `fever.s15.c2.t` string by mistake — caught by the
stray-script sweep before it ever reached the lang JSON, corrected to `длительную`. **A-Z
page → 88 entries** (Nail Changes, Loss of Consciousness or Fainting inserted
alphabetically). SW bumped `sf-v21` → **`sf-v22`**.

**Batch 8 QA pass:** recounted both DB files directly (88 symptoms / 230 ailments —
matches log); diffed all 8 lang JSONs for key parity on the 38 new content keys — clean;
confirmed no key identical to EN; broadened the mojibake check this batch to a proper
stray-script sweep (flags any CJK/Hangul character in the RU file or any Cyrillic
character in the ZH/KO files) — clean after the RU fix above; confirmed self-harm strings
untouched; confirmed `skin.html`/`fever.html` `<details>` tag balance and each new id
present exactly once; confirmed `sw.js` bumped; rebuilt the zip and diffed byte-for-byte
against the folder — in sync.

**Batch 9 (2026-07-18): +3 symptoms → 91.** `pain-jaw-pain-or-tmj` (chin, cheek, neck),
`respiratory-noisy-or-high-pitched-breathing-stridor` (neck, thorax, mouth),
`digestive-pain-after-fatty-meals-gallbladder` (abdomen). +2 ailments → 232 (TMJ Disorder
y, Croup y — both new, MedlinePlus/Mayo sourced). Linked 7 pre-existing ailments with no
new records: Tooth Decay, Dental Abscess, Angina (jaw pain — including the AHA/Mayo
"women's heart attack symptoms" framing, since jaw/neck pain is a more common MI warning
sign in women than classic chest pain); Anaphylaxis, Choking (stridor); GERD, Gallstones
(gallbladder pain). Two new symptoms use the sex-based `sx sx-female` note (existing
pattern, previously only used for migraine) rather than an age-based note — first
non-age use of that wrapper in these batches. **Ranking safety simulated before building
HTML (now standard practice since Batch 8):** jaw pain — TMJ/Tooth Decay (y) lead at pain
3–5, Angina/Dental Abscess (r) only take over at pain 7+; stridor — Croup (y) leads at
pain 4, Anaphylaxis/Choking (r) correctly surface at pain 9; gallbladder pain — GERD (y)
leads at pain 2–3, Gallstones (r) correctly leads from pain 5 up (consistent with biliary
colic being characteristically more intense than simple indigestion). No fear-bug found,
no fix needed. **A-Z page → 91 entries** (Jaw Pain, Noisy or High-Pitched Breathing
(Stridor), Pain After Fatty Meals (Gallbladder Pain) inserted alphabetically — note
"Pain After..." sorts before "Painful..." because a space sorts before a letter). SW
bumped `sf-v22` → **`sf-v23`**.

**Batch 9 QA pass:** recounted both DB files directly (91 symptoms / 232 ailments —
matches log); diffed all 8 lang JSONs for key parity on the 48 new content keys — clean;
confirmed no key identical to EN; stray-script sweep clean; confirmed self-harm strings
untouched; confirmed `pain.html`/`respiratory.html`/`digestive.html` `<details>` tag
balance and each new id present exactly once; confirmed `sw.js` bumped; rebuilt the zip
and diffed byte-for-byte against the folder — in sync. No mistakes found this batch.

**Batch 10 (2026-07-18): +3 symptoms → 94.** `pain-restless-legs-or-urge-to-move-legs`
(leg, thigh, foot), `skin-varicose-veins-or-leg-heaviness` (leg, thigh, ankle),
`pain-flank-or-side-pain` (abdomen, gluteal — closest available region tags; no dedicated
"flank" tag exists in the taxonomy). +3 ailments → 235 (Restless Legs Syndrome y, Varicose
Veins g, Kidney Infection/Pyelonephritis r — all new, MedlinePlus-sourced). Linked 5
pre-existing ailments with no new records: Anemia, Diabetes (restless legs); Deep Vein
Thrombosis (varicose veins/leg heaviness — the safety-critical differential from ordinary
venous disease); Muscle Strain, Kidney Stones (flank pain). Restless legs and varicose
veins both use two note divs (`ag ag-senior` + `sx sx-female`), continuing the
multi-note-div pattern confirmed supported elsewhere in the site (up to 4 in one details
block). **Ranking safety simulated before building HTML/translations (standard practice
since Batch 8), and re-verified against the final written data files after the build script
ran** — matches the simulated design exactly, no drift: restless legs — all three causes
are same-severity (y), so ordering among them is not safety-critical; varicose veins —
Varicose Veins (g) leads at pain 1–4, Deep Vein Thrombosis (r) only overtakes at pain 5–6,
mirroring the Batch 7 stroke/hiccups fix pattern (narrow high pmin on the red cause so it
can't win at low/moderate pain); flank pain — Muscle Strain (g) leads at pain 1–2, Kidney
Stones (y) leads or ties through the middle range, Kidney Infection (r) only wins outright
at pain 9–10, with intentional boundary ties at pain 5/6/8 resolved by the site's own
"benign-first on exact tie" convention (same behavior as the accepted TMJ/tooth-decay and
abscess/angina ties in Batch 9) — no fear-bug found, no fix needed. **A-Z page → 94
entries**, including a brand-new **letter-V block** (first V-initial symptom in the site;
added to both the letter list and the `az-bar` nav) for Varicose Veins; Flank or Side Pain
inserted between Fever and Frequent Urination; Restless Legs inserted between Rectal
Bleeding & Hemorrhoids and Ringing in the Ears. SW bumped `sf-v23` → **`sf-v24`**.

**Batch 10 QA pass:** recounted both DB files directly (94 symptoms / 235 ailments —
matches log); diffed all 8 lang JSONs for key parity on the 48 new content keys (51 for EN,
including 3 EN-only alias keys) — clean; confirmed no key identical to EN; stray-script
sweep clean; confirmed self-harm strings untouched; confirmed `pain.html`/`skin.html`
`<details>` tag balance and each new id present exactly once; confirmed the new letter-V
block and az-bar link both present exactly once; confirmed `sw.js` bumped. **Two mistakes
found and fixed before moving on:** (1) `pain.s21.seek` and `skin.s12.seek` (the two new
emergency differentials — kidney infection and DVT) mentioned ER/911 in their `.care2`
field but not in the `.seek` "when to seek care" summary field, inconsistent with every
other emergency `.seek` string on the site — rewritten in all 8 languages plus both HTML
fallbacks to explicitly call out 911 (US)/local emergency number, then re-verified. (2) The
`data-ailments.html` internal count note had been stuck at a stale "193 ailments" for
several batches (real count was already 232 before this batch even started) — corrected to
the accurate 235 as part of this batch's build, alongside the routine 91→94 update to the
symptoms count note. Rebuilt the zip and diffed byte-for-byte against the folder — in sync.

**Batch 11 (2026-07-18): +3 symptoms → 97.** `pain-heel-pain-worse-with-first-steps` (foot),
`pain-outer-elbow-pain-with-gripping` (elbow, forearm), `pain-shoulder-stiffness-cant-raise-arm`
(shoulder). +4 ailments → 239 (Plantar Fasciitis g, Stress Fracture y, Tennis Elbow g, Frozen
Shoulder y — all new, MedlinePlus-sourced). Reused the pre-existing Osteoarthritis ailment
(added two more links) as the "wear-and-tear" differential for both elbow pain and shoulder
stiffness, rather than adding new joint-specific arthritis records. None of this batch's three
new symptoms have an emergency-tier (red) cause — all are common musculoskeletal overuse/
degenerative presentations — so no 911 language is required or present, consistent with the
Batch 10 restless-legs precedent for non-emergency symptoms. **Ranking safety simulated before
building HTML/translations (standard practice since Batch 8), and re-verified against the
final written data files after the build scripts ran** — matches the simulated design exactly,
no drift: heel pain — Plantar Fasciitis (g) leads pain 1–6, Stress Fracture (y) only overtakes
at pain 7–8; elbow pain — Tennis Elbow (g) leads pain 1–3 regardless of age, Osteoarthritis (y)
only overtakes for senior users at pain 4+ (age-boost dependent, never for non-senior users
until pain 7); shoulder stiffness — Frozen Shoulder (y) leads pain 2–6 for female users,
Osteoarthritis (y) leads for senior non-female users at pain 3+ and for everyone at pain 7–8;
all comparisons are green-vs-yellow or yellow-vs-yellow, so none of this batch's ties or
crossovers are safety-critical the way a red-severity inversion would be — no fear-bug
possible, no fix needed. Caught and fixed one stray Chinese character accidentally typed
into a Russian string while drafting translations, before it was ever injected into the lang
files (self-caught during authoring, same class of issue as the Batch 8 incident — reinforces
why the stray-script sweep stays in every batch's QA pass regardless). **A-Z page → 97
entries**, including a brand-new **letter-O block** (first O-initial symptom in the site;
added to both the letter list and the `az-bar` nav) for Outer Elbow Pain With Gripping; Heel
Pain inserted between Heartburn & Indigestion and Hives; Shoulder Stiffness inserted between
Shortness of Breath and Skin Color Changes. SW bumped `sf-v24` → **`sf-v25`**.

**Batch 11 QA pass:** recounted both DB files directly (97 symptoms / 239 ailments — matches
log); diffed all 8 lang JSONs for key parity on the 36 new content keys (45 for EN, including
3 EN-only alias keys) — clean; confirmed no key identical to EN; stray-script sweep clean
(after the pre-injection fix above); confirmed self-harm strings untouched; confirmed
`pain.html` `<details>` tag balance and each new id present exactly once; confirmed the new
letter-O block and az-bar link both present exactly once; confirmed `sw.js` bumped. No
post-injection mistakes found this batch (the one stray-character issue was caught and fixed
before the data ever left the translation source file). Rebuilt the zip and diffed
byte-for-byte against the folder — in sync.

**Batch 12 (2026-07-18): +3 symptoms → 100.** `skin-bulls-eye-or-expanding-rash-after-bite`
(leg, thigh, arm), `fever-heavy-sweating-confusion-in-hot-weather` (systemic, no region tag),
`digestive-sudden-onset-diarrhea-and-vomiting-together` (abdomen). +4 ailments → 243 (Lyme
Disease y, Heat Exhaustion y, Heat Stroke r, Food Poisoning/Viral Gastroenteritis y — all new,
MedlinePlus-sourced). Reused two pre-existing ailments as the emergency-tier differentials
rather than adding new red records: Cellulitis (y, spreading bite infection) for the bite
rash, and — notably — the already-existing **Dehydration** ailment (already tagged `sev:"r"`
from an earlier batch) as the emergency differential for sudden diarrhea+vomiting, avoiding
a duplicate "severe dehydration" record. This batch is the first since Batch 7 to introduce a
brand-new red/emergency cause from scratch (Heat Stroke), so the stroke/hiccups-style
narrow-pmin technique got real use again. **Ranking safety simulated before building HTML/
translations (standard practice since Batch 8), and re-verified against the final written
data files after the build scripts ran** — matches the simulated design exactly, no drift:
bite rash — Lyme Disease and Cellulitis are both yellow, so their crossover at pain 3 is not
safety-critical; heat illness — Heat Exhaustion (y) leads pain 1–6, Heat Stroke (r) only
overtakes at pain 7–10 (mirrors the Batch 7 stroke/hiccups fix and the Batch 10 DVT pattern:
narrow high pmin on the red cause so it cannot win at low/moderate severity); diarrhea+
vomiting — Food Poisoning (y) leads pain 1–7, ties with Dehydration (r) at the pain 6–7
boundary (resolved by the site's "benign-first on tie" convention, same as prior accepted
ties), and Dehydration only wins outright at pain 8–9 — no fear-bug found, no fix needed.
Stray-script review of the drafted Russian/Chinese/Korean content this batch came back clean
— no stray characters found (unlike Batch 11, where one was caught and fixed pre-injection).
**A-Z page → 100 entries** — the ~200-symptom goal is now formally at
the halfway mark. Bull's-Eye Rash inserted into letter-B after Blood in Urine; Heavy Sweating
inserted into letter-H between Heartburn & Indigestion and Heel Pain; Sudden Diarrhea and
Vomiting Together inserted into letter-S between Sudden Confusion or Disorientation and
Swelling. No new letter blocks needed this batch (B, H, S all already existed). SW bumped
`sf-v25` → **`sf-v26`**.

**Batch 12 QA pass:** recounted both DB files directly (100 symptoms / 243 ailments — matches
log); diffed all 8 lang JSONs for key parity on the 36 new content keys (45 for EN, including
3 EN-only alias keys) — clean; confirmed no key identical to EN; stray-script sweep clean
(after the pre-injection fix above); confirmed self-harm strings untouched; confirmed
`skin.html`/`fever.html`/`digestive.html` `<details>` tag balance and each new id present
exactly once; confirmed 911 language present in both new emergency `.care2`/`.seek` pairs
(heat stroke, dehydration) from the start this time — no post-injection 911 fix needed, unlike
Batch 10; confirmed `sw.js` bumped. No mistakes found this batch — the stray-script scan was
genuinely clean (see correction above: an earlier draft of this log incorrectly claimed a
stray character was caught here; it was not — verified by re-checking the actual translation
source file, which had no CJK/Hangul characters in any Russian string). Rebuilt the zip and
diffed byte-for-byte against the folder — in sync.

**Batch 13 (2026-07-18): +3 symptoms → 103.** `pain-vaginal-itching-discharge-or-odor`
(pelvis, groin, pubic), `pain-toe-pain-with-redness-or-deformity` (foot),
`digestive-burning-stomach-pain-between-meals` (abdomen). +5 ailments → 248 (Yeast Infection
g, Bacterial Vaginosis y, Bunion g, Ingrown Toenail g, Gastritis g — all new, MedlinePlus-
sourced). Reused three pre-existing ailments as differentials rather than duplicating
records: Cellulitis (y, again — now linked across three separate symptoms/batches: bite
rash, toe infection, and its original swelling link) for an infected ingrown toenail; and,
notably, the already-existing **Peptic Ulcer** (y) and **Gastrointestinal Bleeding** (r)
records for the burning-stomach-pain symptom, avoiding duplicate "ulcer" and "GI bleed"
entries. Vaginal itching/discharge and toe pain both have no emergency-tier cause (all g/y),
consistent with the established pattern for genuinely non-emergency presentations (Batch 10
restless legs, Batch 11 heel/elbow/shoulder). **Ranking safety simulated before building
HTML/translations (standard practice since Batch 8), and re-verified against the final
written data files after the build scripts ran** — matches the simulated design exactly, no
drift: vaginal itching — Yeast Infection (g) and Bacterial Vaginosis (y) cross over only at
the top of the scale, not safety-critical since neither is an emergency; toe pain — Bunion
and Ingrown Toenail (both g) lead through pain 1–5, Cellulitis (y) only overtakes at pain
6–7, mirroring the established "narrow high pmin on the more serious cause" pattern; burning
stomach pain — Gastritis (g) leads pain 1–5, Peptic Ulcer (y) leads/ties pain 6–7 (benign-
first tie-break, consistent with prior accepted ties), Gastrointestinal Bleeding (r) only
wins outright at pain 8–9 — no fear-bug found, no fix needed. Stray-script review of the
drafted Russian/Chinese/Korean content came back clean this batch — no stray characters
found. **A-Z page → 103 entries.** No new letter blocks needed this batch (B, T, V all
already existed). SW bumped `sf-v26` → **`sf-v27`**.

**Batch 13 QA pass:** recounted both DB files directly (103 symptoms / 248 ailments —
matches log); diffed all 8 lang JSONs for key parity on the 38 new content keys (47 for EN,
including 3 EN-only alias keys) — clean; confirmed no key identical to EN; stray-script
sweep clean (no fix needed this batch); confirmed self-harm strings untouched;
confirmed `pain.html`/`digestive.html` `<details>` tag balance and each new id present
exactly once; confirmed 911 language present in the GI-bleeding `.care2`/`.seek` pair from
the start; confirmed `sw.js` bumped. No post-injection mistakes found this batch. Rebuilt
the zip and diffed byte-for-byte against the folder — in sync.

**Batch 14 (2026-07-18): +3 symptoms → 106.** `pain-one-sided-facial-drooping-or-weakness`
(cheek, forehead, mouth), `pain-groin-or-abdominal-wall-bulge` (groin, abdomen, pubic),
`digestive-severe-abdominal-pain-radiating-to-back` (abdomen). +4 ailments → 252 (Bell's
Palsy y, Femoral Hernia y, Strangulated Hernia r, Pancreatitis r — all new, MedlinePlus-
sourced). This batch adds a link to the pre-existing **Stroke** ailment record (already used
by six other symptoms) for facial drooping — the classic FAST-protocol teaching case (Face
drooping, Arm weakness, Speech difficulty, Time to call 911). Given how safety-critical this
specific pairing is (Bell's Palsy is far more common than stroke for isolated facial
weakness, but stroke must never be under-flagged), the two causes were deliberately given
**non-overlapping** pmin/pmax ranges (Bell's Palsy 1–5, Stroke 6–10) rather than the usual
overlapping-with-tie-break pattern used elsewhere — this removes any ambiguity or tie-break
dependency at the boundary, going a step further than the standard approach given the
stakes. The `.care2`/`.seek` copy also explicitly instructs calling 911 for *any* new facial
drooping regardless of suspected cause, matching real FAST-protocol guidance, rather than
relying on the ranking display alone. Also reused Inguinal Hernia and both halves of the
existing Gastritis/Gallstones pairing (from Batches 13 and this one) as differentials rather
than creating redundant records. **Ranking safety simulated before building HTML/
translations (standard practice since Batch 8), and re-verified against the final written
data files after the build scripts ran** — matches the simulated design exactly, no drift,
and a dedicated extra check confirmed the Stroke ailment's six pre-existing symptom links
were untouched by this batch's edit (appending to a shared, safety-critical record carries
real risk of accidentally dropping an existing link, so this was checked explicitly rather
than assumed): facial drooping — Bell's Palsy (y) wins outright at pain 1–5, Stroke (r) wins
outright at pain 6–10, no overlap, no tie, for every age combination; groin bulge —
Strangulated Hernia (r) never wins at low pain (1–5), only overtakes at pain 7–9, with a
benign-first tie at pain 6 (consistent with the established convention); abdominal pain to
back — Gastritis (g) leads pain 1–4, Gallstones (r) takes over from pain 5 (a direct
green-to-red transition with no yellow buffer, mirroring the already-accepted Batch 9
gallbladder-pain design), Pancreatitis (r) leads outright only at pain 9–10 — no fear-bug
found, no fix needed. **A-Z page → 106 entries**, including a brand-new **letter-G block**
(first G-initial symptom in the site; added to both the letter list and the `az-bar` nav)
for Groin or Abdominal Wall Bulge; Facial Drooping inserted into letter-O before Outer Elbow
Pain; Severe Abdominal Pain Radiating to the Back inserted as the first item in letter-S
(alphabetically ahead of Shortness of Breath). SW bumped `sf-v27` → **`sf-v28`**.

**Batch 14 QA pass:** recounted both DB files directly (106 symptoms / 252 ailments —
matches log); diffed all 8 lang JSONs for key parity on the 38 new content keys (47 for EN,
including 3 EN-only alias keys) — clean; confirmed no key identical to EN; stray-script
sweep clean; confirmed self-harm strings untouched; confirmed `pain.html`/`digestive.html`
`<details>` tag balance and each new id present exactly once; confirmed the new letter-G
block and az-bar link both present exactly once; confirmed 911 language present in all three
new emergency `.care2`/`.seek` pairs (stroke, strangulated hernia, gallstones/pancreatitis)
from the start; confirmed `sw.js` bumped; confirmed the Stroke ailment's six pre-existing
symptom links were not disturbed by this batch's append. **One real mistake caught mid-batch
and fixed before injection:** a stray empty `"s28.n0": ""` key had been accidentally typed
into the Korean translation draft even though the English source has no `s28.n0` (the groin-
bulge symptom has no age/sex note div in this batch's design) — caught by the routine
translation-parity diff (which flagged Korean as having one extra key versus English),
removed from the source file, and re-verified clean before the lang-injection step ran, so it
never reached the actual site data. **Also corrected two inaccurate claims discovered in the
Batch 12 and Batch 13 log entries above** (flagged by the user during this batch): both
entries had stated that a stray Chinese character was caught and fixed in Russian text for
those batches, copied forward from the genuine Batch 11 catch — but re-checking the actual
Batch 12/13 translation source files confirmed no stray characters were ever present in
either one; the scans were clean both times. Both log entries have been corrected above to
reflect what actually happened, and the zip was rebuilt/reverified after the correction.
Rebuilt the zip again after this batch's own changes and diffed byte-for-byte against the
folder — in sync.

**Batch 15 (2026-07-18): +3 symptoms → 109.** `pain-ankle-pain-or-swelling-after-twisting`
(ankle), `skin-itchy-rash-in-skin-folds-or-between-toes` (foot, groin),
`respiratory-severe-one-sided-sore-throat-with-drooling-or-trouble-opening-mouth` (neck,
mouth). +5 ailments → 257 (Ankle Sprain g, Ankle Fracture y, Athlete's Foot g, Jock Itch g,
Peritonsillar Abscess r — all new, MedlinePlus-sourced). Gap-research at the start of this
batch checked ~50 candidate ailments against the existing DB (ear/throat, musculoskeletal,
headache, and skin/dermatology domains) to find genuinely uncovered, well-sourceable
presentations rather than duplicating existing content. This batch also reused the
pre-existing **Tonsillitis** and **Strep Throat** ailment records, appending a second link
to each (to the new severe/one-sided sore-throat symptom, alongside their existing link to
the original `respiratory-sore-throat` symptom) so the new severe symptom shows both common,
milder causes and the genuine emergency differential (Peritonsillar Abscess) side by side,
rather than only surfacing the scary option. Ranking safety was simulated before any files
were touched: ankle sprain (g) and ankle fracture (y) use the standard overlapping range with
benign-first tie-break (sprain 1–6, fracture 5–10) since a suspected fracture is a
"see a doctor promptly" case rather than an immediate 911 emergency, so the established
non-critical tie pattern was judged appropriate here; athlete's foot and jock itch are both
green with identical ranges (1–5) since neither is a safety concern — the tie is purely
cosmetic; the sore-throat differential deliberately used a **non-overlapping** split (tonsillitis/
strep 1–5, peritonsillar abscess 6–10) given the airway-compromise risk of an unrecognized
abscess, mirroring Batch 14's approach for high-stakes pairings rather than the default
overlapping design. Jock Itch was tagged `sex: ["male"]` (ranking-boost only, per MedlinePlus —
this does not require an HTML note div, unlike symptom-level age/sex tags). **A-Z page → 109
entries**, inserted into three pre-existing letter blocks (no new letter-blocks needed this
batch): Ankle Pain or Swelling After Twisting into letter-A (between Abdominal (Stomach) Pain
and Anxiety); Itchy Rash in Skin Folds or Between Toes into letter-I (after Itching
(Pruritus)); Severe One-Sided Sore Throat... into letter-S (after Severe Abdominal Pain
Radiating to the Back, before Shortness of Breath). SW bumped `sf-v28` → **`sf-v29`**.

**Batch 15 QA pass:** recounted both DB files directly (109 symptoms / 257 ailments —
matches log); diffed all 8 lang JSONs for key parity on the new content keys (44 for EN,
including 3 EN-only alias keys, 41 for the other seven) — clean; confirmed no key identical
to EN; stray-script sweep (CJK/Hangul in Russian, Cyrillic in Chinese/Korean) clean; confirmed
self-harm strings untouched; confirmed `pain.html`/`skin.html`/`respiratory.html` `<details>`
tag balance and each new id present exactly once; confirmed all three pre-existing letter
blocks (A, I, S) and the new `<li>` entries present exactly once; confirmed Tonsillitis's and
Strep Throat's original `respiratory-sore-throat` link (pmin 4, pmax 7) was preserved
unchanged and in first position after the new link was appended — this reuse of two
pre-existing ailment records carries the same "don't accidentally drop an existing link" risk
flagged in Batch 14, so it was checked explicitly; confirmed `sw.js` bumped. **One real
mistake caught and fixed this batch:** the new Peritonsillar Abscess symptom's `.care2` field
("Where to get care → Emergency") described going to the ER but never actually stated "911",
inconsistent with the site convention that every emergency-tier `.care2` string explicitly
restates the emergency number (the `.seek` field already had it correctly) — caught by the
911-presence check, fixed across all 8 language files and the `respiratory.html` HTML
fallback text (`ER or urgent care` → `ER / 911`), re-verified clean. This is the same category
of catch as Batch 10's missing-911 issue (a different symptom, same class of oversight), not
a repeat of the stray-script issue investigated at the start of Batch 14 — that investigation
found no shared-template defect, and none has resurfaced since. Rebuilt the zip and diffed
byte-for-byte against the folder — in sync.

**Batch 16 (2026-07-18): +3 symptoms → 112.** `pain-head-injury-with-headache-confusion-or-
vomiting` (back-head, forehead), `pain-knee-pain-or-swelling-after-twisting-or-impact` (knee),
`skin-persistent-facial-redness-with-visible-blood-vessels-or-bumps` (cheek, nose, forehead).
+6 ailments → 263 (Concussion y, Subdural Hematoma r, Knee Ligament Sprain y, Meniscus Tear y,
Rosacea g, Seborrheic Dermatitis g — all new, MedlinePlus-sourced). Gap-research carried over
from the candidate list built at the start of Batch 15 (head-injury and knee-injury gaps had
been flagged then but not yet used). Given how safety-critical the concussion/intracranial-
bleed distinction is, this pairing again used the **non-overlapping** pmin/pmax technique
introduced in Batch 14 for Bell's Palsy/Stroke (Concussion 1–5, Subdural Hematoma 6–10) rather
than the default overlapping-with-tie-break pattern, so there is no ambiguous boundary where a
possible bleed could rank below a benign concussion. The knee pairing (Knee Ligament Sprain vs.
Meniscus Tear), by contrast, is not a benign-vs-emergency split — both are "see a doctor"
tier — so the standard overlapping range with benign-first tie-break was used instead (sprain
1–6, meniscus tear 4–9), matching the judgment already applied to similar same-tier pairings in
earlier batches. The facial-redness symptom (Rosacea vs. Seborrheic Dermatitis) is low-stakes
by design — both green, identical ranges (1–4) — since neither is a safety concern and the
tie is purely cosmetic. Ranking safety was simulated for all three pairs before any files were
touched, matching the intended design in each case. **A-Z page → 112 entries**: Head Injury
inserted into letter-H (between Hair Loss and Heart Palpitations); Persistent Facial Redness
inserted into letter-P (between Persistent Cough and Persistent Hiccups); Knee Pain required a
brand-new **letter-K block** (first K-initial symptom in the site; added to both the letter
list and the `az-bar` nav, positioned between the existing J and L blocks). SW bumped `sf-v29`
→ **`sf-v30`**.

**Batch 16 QA pass:** recounted both DB files directly (112 symptoms / 263 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (42 for EN, including 3
EN-only alias keys, 39 for the other seven) — clean; confirmed no key identical to EN;
stray-script sweep clean; confirmed self-harm strings untouched; confirmed `pain.html`/
`skin.html` `<details>` tag balance and each new id present exactly once; confirmed the new
letter-K block and az-bar link present exactly once, and the pre-existing H/P blocks each
present exactly once; confirmed 911 present in the Subdural Hematoma `.care2`/`.seek` pair
from the start (this time verified before injection, following the same 911-presence check
that caught Batch 15's oversight); confirmed `sw.js` bumped. No mistakes found or fixed this
batch — self-review before injection (translation parity, stray-script sweep, and the
911 check) came back clean on the first pass, and the post-build QA script independently
confirmed the same result. Rebuilt the zip and diffed byte-for-byte against the folder — in
sync.

**Batch 17 (2026-07-18): +3 symptoms → 115.** `pain-shoulder-pain-with-overhead-movement-or-
at-night` (shoulder), `skin-painful-red-bump-or-lump-under-the-skin` (thigh, gluteal, neck,
arm), `digestive-lower-abdominal-pain-with-fever-and-tenderness` (abdomen, gluteal). +6
ailments → 269 (Subacromial Bursitis g, Rotator Cuff Tear y, Folliculitis g, Boil (Furuncle) g,
Diverticulitis y, Diverticulitis with Perforation or Abscess r — all new, MedlinePlus-sourced).
This batch deliberately distinguishes the new shoulder symptom from the pre-existing
`pain-shoulder-stiffness-cant-raise-arm` (Batch 11, linked to Frozen Shoulder/Osteoarthritis):
that symptom is about progressive, non-injury stiffness, while this one is about
injury/overuse-pattern pain with overhead motion and at night, with weakness as the key
differentiator toward a tear — different enough clinical pictures to warrant a separate
symptom rather than overloading one with mismatched differentials. Also reused the
pre-existing **Cellulitis** ailment record (already linked to three other symptoms) as the
"spreading/systemic" differential for the new skin-bump symptom, appending a fourth link
rather than duplicating the condition. Ranking safety was simulated before any files were
touched: shoulder (bursitis g vs. tear y) and skin bump (folliculitis g vs. boil g vs.
cellulitis y) both used the standard overlapping-with-benign-first-tie-break pattern, since
neither pairing involves an immediately life-threatening differential — the tie behavior
already accepted throughout this project; the diverticulitis pairing (y vs. perforation/
abscess r), by contrast, used the **non-overlapping** technique from Batch 14/16 (1–5 vs.
6–10) given that a perforated diverticulum is a true surgical emergency (peritonitis) where an
ambiguous tie could delay recognition. **A-Z page → 115 entries**, all three inserted into
pre-existing letter blocks (no new letter-blocks needed this batch): Shoulder Pain with
Overhead Movement or at Night into letter-S (between Shortness of Breath and the existing
Shoulder Stiffness entry); Painful Red Bump or Lump Under the Skin into letter-P (between Pain
After Fatty Meals and Painful Urination); Lower Abdominal Pain with Fever and Tenderness into
letter-L (as the last item, after Low Mood & Depression). SW bumped `sf-v30` → **`sf-v31`**.

**Batch 17 QA pass:** recounted both DB files directly (115 symptoms / 269 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (44 for EN, including 3
EN-only alias keys, 41 for the other seven) — clean; confirmed no key identical to EN;
stray-script sweep clean; confirmed self-harm strings untouched; confirmed `pain.html`/
`skin.html`/`digestive.html` `<details>` tag balance and each new id present exactly once;
confirmed the pre-existing S/P/L letter blocks each present exactly once; confirmed
Cellulitis's three original symptom links (edema, bull's-eye rash, toe pain/redness) were
preserved unchanged and in original order after the new fourth link was appended — the same
"don't accidentally drop an existing link" check applied to Tonsillitis/Strep Throat in Batch
15 and Stroke in Batch 14; confirmed 911 present in the Diverticulitis-with-Perforation
`.care2`/`.seek` pair from the start; confirmed `sw.js` bumped. No mistakes found or fixed
this batch — self-review before injection (translation parity, stray-script sweep, 911 check)
came back clean on the first pass, and the post-build QA script independently confirmed the
same result. Rebuilt the zip and diffed byte-for-byte against the folder — in sync.

**Batch 18 (2026-07-18): +3 symptoms → 118.** `digestive-severe-bloating-with-vomiting-and-no-
bowel-movements` (abdomen), `pain-sudden-severe-one-sided-pelvic-pain` (pelvis, groin, pubic),
`pain-lump-on-wrist-or-hand-or-finger-that-catches-or-locks` (wrist, fingers, palm). +6
ailments → 275 (Severe Constipation/Fecal Impaction y, Bowel Obstruction r, Ovarian Cyst
Rupture y, Ovarian Torsion r, Ganglion Cyst g, Trigger Finger g — all new, MedlinePlus-sourced).
Considered but deliberately **did not** add a new eye-injury symptom this batch: the
pre-existing `pain-eye-redness-or-pain` (Batch-era) symptom already has a 4-cause block ending
in a generic "sight-threatening cause" bucket covering severe/emergency presentations, and
inserting Corneal Abrasion as a distinct 5th cause would mean renumbering established `c3`→`c4`
lang keys across all 8 languages on an already-working symptom — judged not worth the risk for
this batch given a lower-risk alternative (the wrist/hand lump symptom) was available instead.
Similarly considered adding Spontaneous Pneumothorax to the existing `pain-chest-pain` symptom
(which already carries five differentials including Heart Attack and Pulmonary Embolism) but
skipped it for the same reason — that symptom is already a dense, safety-critical block, and
the marginal teaching value didn't justify the added risk of editing it. The pelvic-pain
pairing (Ovarian Cyst Rupture vs. Ovarian Torsion) deliberately mirrors the existing
**Testicular Torsion** design (Batch-era, linked to `pain-testicular-pain-or-swelling` at
pmin 6–10) as the anatomically-female counterpart, using the same **non-overlapping**
technique (1–5 vs. 6–10) given torsion's hours-matter urgency; both new ailments and the new
symptom itself were tagged `sex: ["female"]` (ranking-boost only, matching the `sex: ["male"]`
precedent set for Jock Itch in Batch 15). The bowel-obstruction pairing also used the
non-overlapping technique for the same reason (true surgical emergency vs. simple severe
constipation). The wrist/hand lump symptom (Ganglion Cyst vs. Trigger Finger) is low-stakes by
design — both green, identical ranges — since neither is a safety concern. **A-Z page → 118
entries**, all three inserted into pre-existing letter blocks (no new letter-blocks needed):
Severe Bloating with Vomiting and No Bowel Movements into letter-S (between Severe Abdominal
Pain Radiating to the Back and Severe One-Sided Sore Throat...); Sudden Severe One-Sided Pelvic
Pain into letter-S (between Sudden Diarrhea and Vomiting Together and Swelling); Lump on Wrist
or Hand... into letter-L (as the new last item, after Lower Abdominal Pain with Fever and
Tenderness). SW bumped `sf-v31` → **`sf-v32`**.

**Batch 18 QA pass:** recounted both DB files directly (118 symptoms / 275 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (42 for EN, including 3
EN-only alias keys, 39 for the other seven) — clean; confirmed no key identical to EN;
stray-script sweep clean; confirmed self-harm strings untouched; confirmed `digestive.html`/
`pain.html` `<details>` tag balance and each new id present exactly once; confirmed the
pre-existing S/L letter blocks each present exactly once; confirmed the female sex tags on both
ovarian ailments and the new pelvic symptom. **One real mistake caught and fixed pre-injection:**
during self-review of the drafted translations (before running the lang-injection script), the
English `pain.s33.seek` field for Sudden Severe One-Sided Pelvic Pain read "Seek emergency care
for..." without actually stating "911" — inconsistent with site convention that every
emergency-tier `.seek` string explicitly restates the emergency number. Caught by the
pre-injection 911 self-check (the same category of catch as Batch 10 and Batch 15, now a
routine part of drafting rather than something only found after the fact), fixed in all 8
languages by rewording to explicitly reference the ER/911, and re-verified clean before
proceeding to the data/HTML/lang build steps. Rebuilt the zip and diffed byte-for-byte against
the folder — in sync.

**Batch 19 (2026-07-18): +3 symptoms → 121.** `skin-fingers-or-toes-turning-white-blue-or-numb-
in-the-cold` (fingers, foot), `skin-painful-lump-or-swelling-near-the-anus-or-tailbone`
(gluteal), `skin-red-swollen-painful-skin-around-a-fingernail-or-toenail` (fingers, foot). +6
ailments → 281 (Raynaud's Phenomenon g, Frostbite y, Pilonidal Cyst y, Perianal Abscess y,
Paronychia g, Felon (Finger Pulp Abscess) y — all new, MedlinePlus-sourced). All three symptoms
this batch follow the mild-to-more-serious escalation pattern within the same body region
(cold-induced color change, anal/tailbone lump, nail-fold infection) rather than a benign-vs-
true-emergency split, so all three pairs used the standard overlapping-with-benign-first-tie-
break ranking design — none of this batch's new content reaches the `r` (red/emergency) severity
tier, a departure from most recent batches which each included at least one true emergency
differential. Ranking safety was still simulated before any files were touched, confirming
each pair's benign option leads at low pain and the more serious option takes over only once its
own pain range dominates. **A-Z page → 121 entries**, all three inserted into pre-existing
letter blocks (no new letter-blocks needed): Fingers or Toes Turning White... into letter-F
(between Fever and Flank or Side Pain); Painful Lump or Swelling Near the Anus or Tailbone into
letter-P (between Pain After Fatty Meals and Painful Red Bump or Lump Under the Skin); Red,
Swollen, Painful Skin Around a Fingernail or Toenail into letter-R (between Rectal Bleeding &
Hemorrhoids and Restless Legs or Urge to Move Them). SW bumped `sf-v32` → **`sf-v33`**.

**Batch 19 QA pass:** recounted both DB files directly (121 symptoms / 281 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (42 for EN, including 3
EN-only alias keys, 39 for the other seven) — clean; confirmed no key identical to EN;
stray-script sweep clean; confirmed self-harm strings untouched; confirmed `skin.html`
`<details>` tag balance and each new id present exactly once; confirmed the pre-existing F/P/R
letter blocks each present exactly once. No 911/emergency-copy check applied this batch since
none of the new content reaches the red severity tier — confirmed this was a deliberate
consequence of the symptom choices, not an oversight, by checking every new ailment's `sev`
field is `g` or `y`. No mistakes found or fixed this batch — self-review before injection
(translation parity, stray-script sweep) came back clean on the first pass, and the post-build
QA script independently confirmed the same result. Rebuilt the zip and diffed byte-for-byte
against the folder — in sync.

**Batch 20 (2026-07-18): +2 symptoms → 123.** `pain-painless-lump-or-swelling-in-the-scrotum`
(pubic, groin; `sex:["male"]`) and `pain-breast-pain-redness-or-lump-often-during-breastfeeding`
(thorax; `sex:["female"]`), both ranking-boost-only tags per the Jock Itch/ovarian-ailment
precedent, no HTML note divs added since no note was authored. +5 ailments → 286 (Varicocele g,
Hydrocele g, Testicular Cancer y, Mastitis y, Breast Abscess y — all new, MedlinePlus-sourced).
During research, deliberately chose **not** to extend several already-dense existing symptoms
rather than risk disturbing working safety-critical content: `pain-jaw-pain-or-tmj` (TMJ
disorder already linked), `respiratory-mouth-sores-ulcers` (canker/cold sores already linked),
`respiratory-ear-pain-earache` (already 4 differentials), and `pain-blood-in-urine-hematuria`
(already 4 differentials including bladder cancer/enlarged prostate). Also considered adding
Testicular Cancer/Varicocele/Hydrocele onto the pre-existing `pain-testicular-pain-or-swelling`
symptom, but created a new symptom instead: these three conditions are classically painless,
a genuinely different clinical presentation from the pain-centric existing symptom, and
conflating the two would blur that distinction. Both new pairs (Varicocele/Hydrocele/Testicular
Cancer; Mastitis/Breast Abscess) use the standard overlapping-with-benign-first-tie-break
ranking design — no `r` (red/emergency) severity content this batch, the same pattern as Batch
19, confirmed deliberate by checking every new ailment's `sev` is `g` or `y`. Ranking safety was
simulated before any files were touched. **A-Z page → 123 entries**, both inserted into
pre-existing letter blocks (no new letter-blocks needed): Painless Lump or Swelling in the
Scrotum into letter-P (between Painful Urination (Dysuria) and Panic Attacks); Breast Pain,
Redness, or Lump, Often During Breastfeeding into letter-B (between Blood in Urine (Hematuria)
and Bull's-Eye or Expanding Rash After a Bite). SW bumped `sf-v33` → **`sf-v34`**.

**Batch 20 QA pass:** recounted both DB files directly (123 symptoms / 286 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (30 for EN, including 2
EN-only alias keys, 28 for the other seven) — clean; confirmed no key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `pain.html` `<details>` tag balance and each new id (`sym-pain-s35`, `sym-pain-s36`)
present exactly once; confirmed the pre-existing P/B letter blocks each present exactly once;
confirmed sex tags (`male` on the scrotal symptom + its 3 ailments, `female` on the breast
symptom + its 2 ailments) landed correctly; confirmed new ailment pmin/pmax links match design.
No mistakes found or fixed this batch — self-review before injection and the post-build QA
script both came back clean on the first pass. Rebuilt the zip and diffed byte-for-byte against
the folder — in sync.

**Batch 21 (2026-07-18): +2 symptoms → 125.** `pain-blurred-or-sudden-vision-changes` (eye,
age:["senior"]) and `respiratory-hearing-loss-gradual-or-sudden` (cheek, the established
approximation tag for ear-region symptoms). +4 new ailments → 290, plus one pre-existing
ailment reused with a new link → 291 total (Cataracts g, Diabetic Retinopathy y, Retinal
Detachment r — all new; Age-Related Hearing Loss/Presbycusis g and Sudden Sensorineural
Hearing Loss y — both new; Earwax Blockage — pre-existing ailment from an earlier batch,
appended a third symptom link while explicitly verifying its original 2 links to Ear Pain and
Tinnitus were untouched, following the Tonsillitis/Cellulitis reuse precedent). Confirmed via
direct data check that Deep Vein Thrombosis, Osteoarthritis, Rheumatoid Arthritis, and several
eye conditions (glaucoma, dry eye, conjunctivitis, stye) already existed in the database before
starting research, and deliberately steered new symptom design away from re-covering those
same differentials (e.g., did not create a "leg swelling" or "joint stiffness" symptom, since
DVT and OA/RA are already linked from existing symptoms). Vision and hearing-loss differentials
were the two clearest gaps: no cataracts, diabetic retinopathy, retinal detachment, presbycusis,
or sudden sensorineural hearing loss existed anywhere in the database. Vision triple
(Cataracts/Diabetic Retinopathy/Retinal Detachment) uses the non-overlapping ranking design
(1&ndash;3 / 4&ndash;6 / 7&ndash;10) since Retinal Detachment is a true time-critical surgical
eye emergency, mirroring the Bell's Palsy/Stroke and Concussion/Subdural Hematoma precedent;
header severity indicator set to `sev-r` to match. Hearing-loss triple uses overlapping ranges
for the two benign/gradual causes (Presbycusis 1&ndash;4, Earwax Blockage 1&ndash;3) with Sudden
Sensorineural Hearing Loss separated at 5&ndash;8, matching the standard benign-cluster-plus-
urgent-outlier pattern; header severity `sev-y`. Ranking safety was simulated programmatically
before any files were touched (`rank_sim21.py`), confirming clean escalation with no tie
inversions across the full pain range for both new symptoms. **One deliberate, documented
choice on emergency-language wording:** unlike systemic emergencies (torsion, bowel obstruction,
stroke) where `.care2`/`.seek` text explicitly states "911," Retinal Detachment's care text
directs to "the ER or call an eye doctor immediately" / "emergency eye care" without stating
"911" — verified this matches existing precedent (the pre-existing `pain.s15` "Eye Redness or
Pain" symptom's "sight-threatening cause" bucket, which covers glaucoma at `sev-r`, uses
identical "same-day or emergency eye care" phrasing, never "911") rather than applying the
911-must-appear rule meant for systemic/EMS-dispatch emergencies to an ophthalmologic one. **A-Z
page → 125 entries**, both inserted into pre-existing letter blocks (no new letter-blocks
needed): Blurred or Sudden Vision Changes into letter-B (between Blood in Urine (Hematuria) and
Breast Pain, Redness, or Lump...); Hearing Loss, Gradual or Sudden into letter-H (between Head
Injury with Headache, Confusion, or Vomiting and Heart Palpitations). SW bumped `sf-v34` →
**`sf-v35`**.

**Batch 21 QA pass:** recounted both DB files directly (125 symptoms / 291 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (32 for EN, including 2
EN-only alias keys, 30 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `pain.html`/`respiratory.html` `<details>` tag balance and each new id
(`sym-pain-s37`, `sym-respiratory-s19`) present exactly once; confirmed the pre-existing B/H
letter blocks each present exactly once; confirmed the reused Earwax Blockage ailment still has
all 3 links (2 original + 1 new) via an explicit before/after array assertion in the build
script. **One self-check flag investigated and resolved as a non-issue:** the translation
self-check script flagged Tagalog `pain.s37.c1.n`/`c2.n` ("Diabetic Retinopathy"/"Retinal
Detachment") as identical to the English text; cross-checked against Batch 15's `translations15.py`
and confirmed Tagalog already keeps other specialized medical loanwords untranslated in the
same position (Varicocele, Hydrocele) while translating the surrounding descriptive sentence —
this is the established, intentional style for technical terms without a natural Filipino
equivalent, not a missed translation, so no change was made. Rebuilt the zip and diffed
byte-for-byte against the folder — in sync.

**Batch 22 (2026-07-18): +2 symptoms → 127.** `skin-acne-pimples-blackheads-or-deep-painful-bumps`
(cheek, chin, forehead, thorax; age:["teen"]) and `pain-urine-leakage-or-loss-of-bladder-control`
(pubic, pelvis). +2 new ailments → 293, plus one pre-existing ailment reused with a new link →
294 total (Acne Vulgaris g, Cystic or Nodular Acne y — both new; Stress Urinary Incontinence g —
new, tagged `sex:["female"]` as ranking-boost only per the Jock Itch/ovarian-ailment precedent;
Overactive Bladder — pre-existing ailment from an earlier batch, appended a second symptom link
while explicitly verifying its original link to Frequent Urination was untouched, following the
Earwax Blockage/Tonsillitis/Cellulitis reuse precedent). Before designing new content, checked
the full existing ailment list directly and confirmed Deep Vein Thrombosis, Osteoarthritis,
Rheumatoid Arthritis, and several eye/ENT/dental conditions (glaucoma, dry eye, conjunctivitis,
stye, tooth decay, sleep apnea) already existed, steering new symptom choices toward genuinely
uncovered territory — acne and urinary incontinence had zero prior coverage anywhere in the
database (confirmed via direct query before drafting). Acne pair uses the standard
overlapping-with-benign-first-tie-break design (Acne Vulgaris 1&ndash;4 g, Cystic/Nodular Acne
5&ndash;8 y), matching the Folliculitis/Boil/Cellulitis precedent for same-body-region
escalating-severity causes; header severity `sev-y`. Incontinence pair also uses the standard
overlap design (Stress Incontinence 1&ndash;3, Overactive Bladder 4&ndash;6), both g-tier, no
emergency/r-tier content this batch — consistent with Batch 19's precedent of an all-benign
batch when the underlying symptom choices don't involve a true emergency differential. Ranking
safety was simulated programmatically before any files were touched (`rank_sim22.py`),
confirming clean, non-inverted escalation across the full range for both symptoms. **A-Z page
→ 127 entries**, both inserted into pre-existing letter blocks (no new letter-blocks needed):
Acne into letter-A (between Abdominal (Stomach) Pain and Ankle Pain or Swelling After
Twisting); Urine Leakage or Loss of Bladder Control into letter-U (after the two
"Unintentional Weight Loss" entries, before letter-V). SW bumped `sf-v35` → **`sf-v36`**.

**Batch 22 QA pass:** recounted both DB files directly (127 symptoms / 294 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (28 for EN, including 2
EN-only alias keys, 26 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `skin.html`/`pain.html` `<details>` tag balance and each new id (`sym-skin-s20`,
`sym-pain-s38`) present exactly once; confirmed the pre-existing A/U letter blocks each present
exactly once; confirmed the reused Overactive Bladder ailment still has both links (1 original +
1 new) via an explicit before/after array assertion in the build script. **Three self-check
flags investigated and resolved as non-issues, consistent with the Batch 21 precedent:** the
translation self-check flagged Tagalog `skin.s20.c0.n` ("Acne Vulgaris"), `pain.s38.c0.n`
("Stress Urinary Incontinence"), and `pain.s38.c1.n` ("Overactive Bladder") as identical to the
English text; all three are specialized medical proper nouns kept as English/Latin loanwords in
Tagalog while the surrounding descriptive sentences are fully translated — the same established,
intentional style already confirmed in Batches 15 and 21, not a missed translation, so no change
was made. Rebuilt the zip and diffed byte-for-byte against the folder — in sync.

**Batch 23 (2026-07-18): +2 symptoms → 129.** `respiratory-bleeding-or-swollen-gums` (mouth,
chin) and `pain-heavy-or-prolonged-menstrual-bleeding` (pelvis, pubic; `sex:["female"]`). +5 new
ailments → 299 (Gingivitis g, Periodontitis y, Hormonal Imbalance/Anovulatory Bleeding g,
Uterine Fibroids y, and "A Cause Needing Prompt Evaluation (Bleeding After Menopause)" y — all
new, MedlinePlus-sourced; no ailment reuse this batch). Confirmed via direct query beforehand
that gum disease/gingivitis and uterine fibroids/menstrual-bleeding causes had zero prior
coverage anywhere in the database, while related-sounding conditions (gout, psoriasis, eczema,
carpal tunnel syndrome, sciatica, spinal stenosis, chronic hives, vertigo, tinnitus, anemia,
kidney stones, gallstones) were confirmed already present and left untouched. Gum pair uses the
standard overlapping-with-benign-first-tie-break design (Gingivitis 1&ndash;4 g, Periodontitis
4&ndash;7 y), matching the mild-to-more-serious escalation pattern used for Folliculitis/
Boil/Cellulitis and the Batch 22 acne pair. **Notable new ranking design this batch:** the third
menstrual-bleeding cause, "A Cause Needing Prompt Evaluation (Bleeding After Menopause)," is
deliberately given the full pain/severity range (1&ndash;10) rather than a narrow band, because
the real differentiator for this cause isn't how heavy the bleeding is but whether the person is
postmenopausal &mdash; that's captured via the ailment's `age:["senior"]` tag (a ranking boost)
rather than via `pmin`/`pmax`, consistent with the established pattern of using age tags for
population-specific differentiation (Cataracts, Presbycusis) instead of encoding it into the
intensity slider. Ranking safety was simulated programmatically before any files were touched
(`rank_sim23.py`), confirming the postmenopausal-bleeding cause reliably surfaces at the top of
results across the full range (winning alphabetical tie-breaks against the other y-tier cause,
Uterine Fibroids, when scores are equal) and even more reliably once the senior age boost
applies &mdash; a conservative, safety-favorable outcome rather than a risk, since it's a tie
between two same-severity concerns, not a benign cause masking a more serious one. No `r`
(red/emergency) severity content this batch, consistent with Batch 19/22's pattern for
non-acute-emergency symptom choices. **A-Z page → 129 entries**, both inserted into
pre-existing letter blocks (no new letter-blocks needed): Bleeding or Swollen Gums into letter-B
(between Bad Breath (Halitosis) and Blisters); Heavy or Prolonged Menstrual Bleeding into
letter-H (between Heartburn & Indigestion and Heavy Sweating and Weakness in Hot Weather). SW
bumped `sf-v36` → **`sf-v37`**.

**Batch 23 QA pass:** recounted both DB files directly (129 symptoms / 299 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (30 for EN, including 2
EN-only alias keys, 28 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `respiratory.html`/`pain.html` `<details>` tag balance and each new id
(`sym-respiratory-s20`, `sym-pain-s39`) present exactly once; confirmed the pre-existing B/H
letter blocks each present exactly once; confirmed sex tags (`female` on the menstrual-bleeding
symptom and all 3 of its ailments) and the postmenopausal ailment's `age:["senior"]` tag landed
correctly. **Four self-check flags investigated and resolved as non-issues:** the translation
self-check flagged Spanish `s20.c0.n` ("Gingivitis") as identical to English — verified this is
a genuine cognate (identical spelling in both languages), not a missed translation; it also
flagged Tagalog `s39.c0.n`/`c1.n` ("Hormonal Imbalance (Anovulatory Bleeding)"/"Uterine
Fibroids") and `s20.c0.n` ("Gingivitis") as identical to English, consistent with the established,
intentional Tagalog loanword pattern for specialized medical proper nouns confirmed in Batches
15, 21, and 22 — no change was made in either case. Rebuilt the zip and diffed byte-for-byte
against the folder — in sync.

**Batch 24 (2026-07-18): +2 symptoms → 131.** `skin-widespread-rash-with-fever-in-a-child`
(thorax, abdomen, cheek; `age:["infant","child"]`) and `mental-excessive-daytime-sleepiness`.
+2 new ailments → 301, plus one pre-existing ailment reused with a new link → 302 total
(Chickenpox (Varicella) g and Measles y — both new, MedlinePlus-sourced; Narcolepsy y — new;
Sleep Apnea — pre-existing ailment from an earlier batch, appended a fourth symptom link while
explicitly verifying its original 3 links to Fatigue, Insomnia, and Snoring were untouched,
following the Earwax Blockage/Overactive Bladder reuse precedent). Deliberately did **not** add
Chickenpox/Measles to the pre-existing `skin-rash` symptom, which is already densely populated
with 6 differentials (Contact Dermatitis, Drug Rashes, Eczema, Lupus, Psoriasis, Ringworm) —
following the Batch 18/20/22 precedent of steering new content away from already-dense existing
symptoms and instead creating a genuinely distinct new symptom for the combined
rash-plus-fever-in-a-child presentation. Confirmed via direct query beforehand that several
other candidate topics (chronic kidney disease, hypertension/high blood pressure, erectile
dysfunction) were set aside as poor fits for a symptom-driven checker (hypertension in
particular rarely presents with symptoms a person would search for) rather than forced into the
database. Rash pair uses the standard overlapping-with-benign-first-tie-break design
(Chickenpox 1&ndash;4 g, Measles 4&ndash;7 y); sleepiness pair uses the same standard design
(Sleep Apnea 1&ndash;5 y, Narcolepsy 4&ndash;7 y, both y-tier since narcolepsy, while chronic
and disruptive, is not an acute emergency). No `r` (red/emergency) severity content this batch.
Ranking safety was simulated programmatically before any files were touched (`rank_sim24.py`),
confirming clean escalation with no tie inversions across the full range for both symptoms.
**A-Z page → 131 entries**, both inserted into pre-existing letter blocks (no new letter-blocks
needed): Excessive Daytime Sleepiness into letter-E (between Easy Bruising and Excessive Gas
(Flatulence)); Widespread Rash with Fever in a Child into letter-W (as the new last entry,
after Widespread / Whole-Body Pain). SW bumped `sf-v37` → **`sf-v38`**.

**Batch 24 QA pass:** recounted both DB files directly (131 symptoms / 302 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (28 for EN, including 2
EN-only alias keys, 26 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `skin.html`/`mental.html` `<details>` tag balance and each new id (`sym-skin-s21`,
`sym-mental-s10`) present exactly once; confirmed the pre-existing E/W letter blocks each
present exactly once; confirmed the reused Sleep Apnea ailment still has all 4 links (3
original + 1 new) via an explicit before/after array assertion in the build script; confirmed
age tags (`infant`/`child`) landed correctly on the rash symptom and both of its ailments.
**Two self-check flags investigated and resolved as non-issues:** the translation self-check
flagged Tagalog `mental.s10.c0.n`/`c1.n` ("Sleep Apnea"/"Narcolepsy") as identical to English —
consistent with the established, intentional Tagalog loanword pattern for specialized medical
proper nouns confirmed in Batches 15, 21, 22, and 23, not a missed translation, so no change was
made. Rebuilt the zip and diffed byte-for-byte against the folder — in sync.

**Batch 25 (2026-07-18): +2 symptoms → 133.** `pain-hand-or-arm-tremor-or-shaking` (fingers,
forearm, arm) and `pain-difficulty-getting-or-keeping-an-erection` (pubic, groin, pelvis;
`sex:["male"]`). +2 new ailments → 304, plus one pre-existing ailment reused with a new link →
305 total (Essential Tremor g and Erectile Dysfunction (Vascular or Lifestyle-Related) g and
Low Testosterone (Hypogonadism) y — three new, MedlinePlus-sourced; Parkinson Disease —
pre-existing ailment from an earlier batch, appended a second symptom link while explicitly
verifying its original link to Loss of Smell or Taste and its `age:["senior"]` tag were
untouched, following the established reuse precedent). Tremor pair deliberately mirrors the
classic clinical teaching differential (action/activity tremor vs. resting tremor) — Essential
Tremor worsens with activity and improves at rest, while Parkinson's tremor does the opposite —
using the standard overlapping-with-benign-first-tie-break design (1&ndash;4 g, 4&ndash;7 y).
Erectile-difficulty pair also uses the standard design (1&ndash;3 g, 3&ndash;6 y) and includes
an important safety note in the `.care2`/`.seek` text: an erection lasting more than 4 hours
(priapism) needs prompt care, mentioned in prose rather than as its own ailment bucket, matching
the established pattern of folding an emergency threshold into the existing care text rather
than always requiring a dedicated cause entry. Also confirmed via direct query beforehand that
several other candidate topics (COPD subtypes/emphysema/chronic bronchitis, IBD/Crohn's/
ulcerative colitis, liver cirrhosis/fatty liver) either already had adequate umbrella coverage
(COPD, Inflammatory Bowel Disease) or were set aside for a future batch rather than forced into
this one. No `r` (red/emergency) severity content this batch. Ranking safety was simulated
programmatically before any files were touched (`rank_sim25.py`), confirming clean escalation
with no tie inversions across the full range for both symptoms. **A-Z page → 133 entries**,
both inserted into pre-existing letter blocks (no new letter-blocks needed): Difficulty Getting
or Keeping an Erection into letter-D (between Difficulty Concentrating & "Brain Fog" and
Difficulty Swallowing (Dysphagia)); Hand or Arm Tremor or Shaking into letter-H (between Hair
Loss and Head Injury with Headache, Confusion, or Vomiting). SW bumped `sf-v38` → **`sf-v39`**.

**Batch 25 QA pass:** recounted both DB files directly (133 symptoms / 305 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (28 for EN, including 2
EN-only alias keys, 26 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `pain.html` `<details>` tag balance and each new id (`sym-pain-s40`, `sym-pain-s41`)
present exactly once; confirmed the pre-existing D/H letter blocks each present exactly once;
confirmed the reused Parkinson Disease ailment still has both links (1 original + 1 new) and
its `age:["senior"]` tag intact via an explicit before/after assertion in the build script;
confirmed sex tags (`male` on the erection symptom and both of its ailments) landed correctly.
**One self-check flag investigated and resolved as a non-issue:** the translation self-check
flagged Tagalog `pain.s40.c0.n` ("Essential Tremor") as identical to English — consistent with
the established, intentional Tagalog loanword pattern for specialized medical proper nouns
confirmed in Batches 15, 21, 22, 23, and 24, not a missed translation, so no change was made.
Rebuilt the zip and diffed byte-for-byte against the folder — in sync.

**Batch 26 (2026-07-18): +2 symptoms → 135.** `skin-patchy-areas-of-lighter-or-darker-skin`
(thorax, neck, arm, forearm) and `skin-sudden-round-patches-of-hair-loss` (forehead,
back-head — reusing the same region-tag pair as the pre-existing `skin-hair-loss` symptom's
scalp approximation). +4 new ailments → 309 (Tinea Versicolor g and Vitiligo g for the
pigment-patch symptom; Alopecia Areata y and Tinea Capitis (Scalp Ringworm) y for the
hair-patch symptom — all four new, MedlinePlus-sourced). Both pairs mirror classic
dermatology teaching differentials distinguishing a fungal cause from an autoimmune one by
whether the patch is smooth or scaly: Tinea Versicolor (scaly, more visible after sun
exposure) vs. Vitiligo (smooth, well-defined, no scaling); Alopecia Areata (smooth round bald
patch) vs. Tinea Capitis (patchy hair loss with scaling/redness/black dots, more common in
children — given `age:["child"]`). Both pairs use the standard overlapping-with-benign-first-
tie-break design (1–2/2–4 g for skin patches; 1–3/2–5 y for hair patches). Confirmed via
direct query beforehand that several other candidate topics (chronic kidney disease, liver
cirrhosis, fatty liver disease, Crohn's disease, ulcerative colitis, hot flashes, dandruff)
were either already absent and set aside for a future batch, or — in the case of the
already-7-cause `fever-fatigue-tiredness` symptom — deliberately not further densified this
batch, consistent with the same restraint judgment applied to `skin-rash` in Batch 24. No `r`
(red/emergency) severity content this batch; ranking safety was simulated programmatically
before any files were touched (`rank_sim26.py`), confirming clean escalation with no tie
inversions across the full range for both symptoms (ties between same-severity causes
resolve alphabetically, per the standard tie-break rule). **A-Z page → 135 entries**, both
inserted into pre-existing letter blocks (no new letter-blocks needed): Patchy Areas of
Lighter or Darker Skin into letter-P (between Panic Attacks and Persistent Cough); Sudden
Round Patches of Hair Loss into letter-S (between Sudden Diarrhea and Vomiting Together and
Sudden Severe One-Sided Pelvic Pain). SW bumped `sf-v39` → **`sf-v40`**.

**Batch 26 QA pass:** recounted both DB files directly (135 symptoms / 309 ailments —
matches log); diffed all 8 lang JSONs for key parity on the new content keys (28 for EN,
including 2 EN-only alias keys, 26 for the other seven) — clean; confirmed no `.name` key
identical to EN; stray-script/mojibake sweep clean across all 8 languages; confirmed
self-harm strings untouched; confirmed `skin.html` `<details>` tag balance and each new id
(`sym-skin-s22`, `sym-skin-s23`) present exactly once; confirmed the pre-existing P/S letter
blocks each present exactly once; confirmed the `age:["child"]` tag landed correctly on Tinea
Capitis. **Five self-check flags investigated and resolved as non-issues:** Spanish
"Alopecia Areata" and French "Vitiligo" are genuine cross-language cognates (identical Latin
medical terminology, verified by etymology, distinct from the loanword pattern below); Tagalog
"Vitiligo", "Alopecia Areata", and "Tinea Versicolor" are consistent with the established,
intentional Tagalog loanword pattern for specialized medical proper nouns confirmed in
Batches 15, 21, 22, 23, and 24. No changes were made for any of the five. Rebuilt the zip and
diffed byte-for-byte against the folder — in sync.

**Batch 27 (2026-07-18): +2 symptoms → 137.** `digestive-swelling-of-the-abdomen-with-fluid-
buildup` (abdomen; Ascites) and `skin-dandruff-or-flaky-itchy-scalp` (back-head, forehead —
reusing the same scalp region-tag pair established for `skin-hair-loss` and Batch 26's
hair-patch symptom). +1 new ailment → 310 (Liver Cirrhosis y, MedlinePlus-sourced), plus two
pre-existing ailments reused with new links (Heart Failure — already `r`/`age:["senior"]` from
an earlier batch, appended a second symptom link while explicitly verifying its original two
links and its `age:["senior"]` tag were untouched; Seborrheic Dermatitis and Psoriasis — both
already existed from earlier batches, each appended a new link for the dandruff/scalp
differential). The ascites pair deliberately uses a **non-overlapping** pmin/pmax design
(Liver Cirrhosis 1&ndash;4 y, Heart Failure 5&ndash;8 r) rather than the standard overlapping
design, following the Batch 21 precedent for true emergency-adjacent pairings — since Heart
Failure already carries `r`/"Urgent-emergency" severity, an overlapping range risked a
benign-first tie-break under-prioritizing the more urgent cardiac cause at the boundary
intensity; the non-overlapping design was verified via `rank_sim27.py` to escalate cleanly
from Liver Cirrhosis to Heart Failure with no ambiguous tie at any input value. The dandruff
pair (Seborrheic Dermatitis g 1&ndash;4, Psoriasis y 4&ndash;7) uses the standard overlapping-
with-benign-first-tie-break design, since neither cause is a systemic emergency — mirroring
the classic clinical differential between a greasy/yellowish, yeast-related scalp condition
and a thicker, silvery-scaled, immune-related one. Confirmed via direct query beforehand that
chronic kidney disease and fatty liver disease (as standalone entries) remain absent and were
set aside for a future batch rather than forced into this one. No new `r`-tier ailments this
batch (Heart Failure's `r` severity is pre-existing, not newly introduced). Ranking safety was
simulated programmatically before any files were touched (`rank_sim27.py`), confirming clean,
non-inverted escalation for both symptoms across their full input ranges. **A-Z page → 137
entries**, both inserted into pre-existing letter blocks (no new letter-blocks needed):
Dandruff or Flaky, Itchy Scalp into letter-D (as the first entry, alphabetically before
Dehydration); Swelling of the Abdomen with Fluid Buildup (Ascites) into letter-S (right after
Swelling (Edema & Angioedema), before Swollen Lymph Nodes). SW bumped `sf-v40` →
**`sf-v41`**.

**Batch 27 QA pass:** recounted both DB files directly (137 symptoms / 310 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (28 for EN, including 2
EN-only alias keys, 26 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings
untouched; confirmed `digestive.html` and `skin.html` `<details>` tag balance and each new id
(`sym-digestive-s20`, `sym-skin-s24`) present exactly once; confirmed the pre-existing D/S
letter blocks each present exactly once; confirmed the reused Heart Failure ailment retains
both of its original links plus the new one, and its `age:["senior"]` tag and `r` severity
intact, via an explicit before/after array-equality assertion in the build script; same
before/after check applied to the reused Seborrheic Dermatitis and Psoriasis links. **Four
self-check flags investigated and resolved as non-issues:** Spanish and French "Psoriasis" are
genuine cross-language cognates (identical Greek-derived medical term in both languages,
distinct from the loanword pattern below); Tagalog "Seborrheic Dermatitis" and "Psoriasis" are
consistent with the established, intentional Tagalog loanword pattern for specialized medical
proper nouns confirmed in Batches 15, 21, 22, 23, 24, and 26. No changes were made for any of
the four. Rebuilt the zip and diffed byte-for-byte against the folder — in sync.

**Batch 28 (2026-07-18): +2 symptoms → 139.** `mental-hallucinations-seeing-or-hearing-things-
that-arent-there` and `respiratory-lump-in-the-throat-sensation-or-frequent-throat-clearing`
(neck). +1 new ailment → 311 (Delirium r, MedlinePlus-sourced), plus three pre-existing
ailments reused with new links (Schizophrenia — already existed from an earlier batch,
appended a second symptom link; GERD and Anxiety — both already existed, each appended a new
link for the throat-lump differential, with Anxiety's pre-existing `sex:["female"]` tag
explicitly verified untouched). The hallucinations pair deliberately uses the same
**non-overlapping** pmin/pmax design established in Batches 21 and 27 for true
emergency-adjacent pairings (Schizophrenia y 1&ndash;4, Delirium r 5&ndash;10) — since Delirium
is a medical emergency that can indicate a serious underlying illness (especially in older
adults, hence its `age:["senior"]` tag) while Schizophrenia is a chronic psychiatric condition
managed outside the ER, an overlapping range risked a benign-first tie-break under-prioritizing
the more urgent cause; `rank_sim28.py` confirmed clean, non-inverted escalation with no ambiguous
tie. The throat-lump pair (GERD y 1&ndash;4, Anxiety y 4&ndash;7) uses the standard overlapping-
with-benign-first-tie-break design, since neither cause is a medical emergency — mirroring the
classic clinical differential between acid-reflux-related globus sensation and stress-related
muscle tension in the throat. Confirmed via direct query beforehand that this respiratory
symptom (a lump-in-the-throat / globus sensation) was previously absent from the site, and
chose to reuse the already-established GERD and Anxiety ailments rather than create redundant
new ones. Also considered and set aside a new symptom for one-sided limb weakness/numbness,
since the site's existing `fever-weakness` symptom already contains a dedicated stroke-related
cause with the same "FAST"/911 messaging, and adding a near-duplicate symptom would fragment
rather than improve coverage — consistent with the project's restraint principle against
over-densifying or duplicating existing content. No new `r`-tier ailments' severity was
changed this batch (Delirium's `r` severity is newly introduced but the underlying design
choice mirrors prior true-emergency pairings). **A-Z page → 139 entries**, both inserted into
pre-existing letter blocks (no new letter-blocks needed): Hallucinations (Seeing or Hearing
Things That Aren't There) into letter-H (between Hair Loss and Hand or Arm Tremor or Shaking);
Lump in the Throat Sensation or Frequent Throat-Clearing into letter-L (between Lower Abdominal
Pain with Fever and Tenderness and Lump on Wrist or Hand, or a Finger That Catches or Locks).
SW bumped `sf-v41` → **`sf-v42`**.

**Batch 28 QA pass:** recounted both DB files directly (139 symptoms / 311 ailments — matches
log); diffed all 8 lang JSONs for key parity on the new content keys (28 for EN, including 2
EN-only alias keys, 26 for the other seven) — clean; confirmed no `.name` key identical to EN;
stray-script/mojibake sweep clean across all 8 languages; confirmed self-harm strings untouched;
confirmed `mental.html` and `respiratory.html` `<details>` tag balance and each new id
(`sym-mental-s11`, `sym-respiratory-s21`) present exactly once; confirmed the pre-existing H/L
letter blocks each present exactly once; confirmed the reused Schizophrenia, GERD, and Anxiety
ailments each retain all of their original links plus the new one via explicit before/after
array-equality assertions in the build script, and that Anxiety's `sex:["female"]` tag and
Schizophrenia/GERD/Anxiety's `y` severities were untouched. **Three self-check flags
investigated and resolved as non-issues:** Tagalog "Schizophrenia," "Delirium," and "GERD (Acid
Reflux)" are consistent with the established, intentional Tagalog loanword pattern for
specialized medical proper nouns and acronyms confirmed in Batches 15, 21, 22, 23, 24, 26, and
27. No changes were made for any of the three. Rebuilt the zip and diffed byte-for-byte against
the folder — in sync.

**Status vs. the ~200-symptom goal:** 139 of ~200 (70%) after batches 6–28. Each batch at
this quality bar (real MedlinePlus/NIH/Mayo/AHA-consistent sourcing, full 8-language
translation authored by hand — the generator scripts are gone per §2 — plus a structural
+ translation-parity + stray-script + ranking-safety QA pass) runs a few symptoms at a
time; reaching 200 is a multi-session effort at this pace, not a single-sitting one.

**Batch 29 (2026-07-20): +2 symptoms → 141.** `pain-decreased-urine-output` (abdomen,
pelvis), `skin-red-streak-spreading-from-a-wound-or-infected-area` (arm, forearm, leg,
thigh). +3 ailments → 314 (Acute Kidney Injury, Lymphangitis — both ER-type; Chronic
Kidney Disease). ⚠️ **This batch was first run half-way and left broken**: the two symptom
records + their ailment links were written into `data-symptoms.html`/`data-ailments.html`,
but NO en.json keys, NO `<details>` sections, and NO translations — leaving two ER-linked
symptoms selectable in the checker with zero content behind them. The shipped zip was
never affected (it predated the DB writes). Recovery: reverted to the clean 139 baseline
(verified byte-identical to the zip), then re-ran the normal pipeline end-to-end.
Both symptoms are genuine red-flags, so the honest ranking leads with a serious cause —
that is correct here, NOT a fear-bug (the fear-bug rule is about *benign* symptoms not
headlining a catastrophic cause). **Under-warning fix:** the Acute Kidney Injury link was
2–8, so decreased urine output at 9–10/10 did NOT fire the ER banner (avgFit < 1). Widened
to **2–10** (matching how Sepsis is modelled at 5–10) — the banner now fires at ≥7 and not
below. Verified across all 141 symptoms: **0 false ER banners at pain 5.** Ranking: low
intensity leads with Chronic Kidney Disease / Cellulitis (yellow), high intensity with
Acute Kidney Injury / Sepsis. A-Z → 141. SW `sf-v42` → **`sf-v43`**.

**Translation repair (2026-07-20): 54 ailment names.** Found while planning batch 30:
**54 ailments had a `k` name key that was never written to `en.json`**, so `ailName()` fell
back to the English `name` field and those conditions rendered **in English in all 8
languages** (Bunion, Seizure, Retinal Detachment, Bowel Obstruction, Narcolepsy, Ovarian
Torsion, …). They had been shipping that way since somewhere in batches 6–28. Fixed: wrote
the 54 English keys, then translated all 54 into the 7 languages.
**Why the validator missed it:** check 1 (parity) only verifies that keys *present in
en.json* exist in the other 7 — a key missing from en.json **too** passes vacuously. Added
**check 5 (ailment names)** to `tools/validate_lang.py`, which asserts every ailment's `k`
resolves in en **and** all 7. This class of defect cannot hide again. SW → **`sf-v44`**.

**Batch 30 (2026-07-20): +3 symptoms → 144.** `digestive-vomiting-blood-hematemesis`
(abdomen, thorax, mouth), `mental-obsessive-thoughts-or-compulsive-behaviors` (no region),
`mental-flashbacks-or-nightmares-after-trauma` (no region). +3 ailments → 317 (Esophageal
Varices and Mallory-Weiss Tear; Obsessive-Compulsive Disorder). Chosen to fill the thinnest
category — **mental was 12 of 141** — plus the one clear digestive gap (vomiting blood was
only mentioned inside `digestive.emerg`, with no symptom of its own).
**Ranking safety:** vomiting blood fires the ER banner at ≥7 via Gastrointestinal Bleeding /
Esophageal Varices (correct — a true emergency; its range reaches 10 so it cannot
under-warn), and leads with Mallory-Weiss Tear (yellow) at low intensity. **Neither
mental-health symptom has an ER-type cause, so neither can ever fire the banner** — they
route to mental-health care, with the crisis pathway (988 + 911 + local line) carried in
the `care2` tier. Global regression: 0 false ER banners at pain 5 across all 144.
Translated via `tr_batch30.py` (50 keys + 6 mirrors); the three emergency keys keep the
same `<b>` count as English, with local numbers as plain text beside the bolded US ones,
so tag parity holds AND 911/988 survive. Pre-merge validation caught 1 stray CJK char and
2 English words left inside Russian. SW → **`sf-v45`**.

**Batch 31 (2026-07-20): +6 symptoms → 150.** `respiratory-breathlessness-when-lying-flat`
(thorax), `digestive-change-in-bowel-habit` (abdomen, gluteal),
`digestive-greasy-floating-foul-smelling-stools` (abdomen), `pain-hip-pain` (hip, groin,
thigh, gluteal), `skin-rough-scaly-patch-on-sun-exposed-skin` (face/scalp/arm regions),
`fever-unintentional-weight-gain` (no region). +4 ailments → 321 (Obesity, Hip Bursitis,
Actinic Keratosis, Skin Cancer). Three carry cancer red flags (colorectal, pancreatic,
skin) — **none headlines at ordinary intensity**; IBS / Celiac / Eczema lead instead.
**Retuned during the batch:** weight gain first led with Heart Failure from 5/10, which
over-alarms for what is usually gradual lifestyle gain. Obesity widened to 1–5 and heart
failure moved to 3–8, so fluid retention now surfaces at ≥7 and treatable causes lead below
that. `ail.obesity` already existed and was translated. SW → **`sf-v46`**.

**Cross-language fact check (2026-07-20).** Owner directive: *"any inaccuracy is a complete
failure — cross-check all facts across all languages."* Added `tools/factcheck.py`, wired in
as **check 8** of `validate_lang.py`: every numeral and spelled-out quantity in en.json
(thresholds, durations, ages, sizes, doses) must carry through to all 7 languages. Run
against the whole shipped corpus: after filtering the legitimate divergences it found
**5 candidates, all verified correct** — `~1 inch`→`2.5 cm`/`2,5 см` (accurate conversion),
`Post-acute Covid-19 Syndrome`→新冠后综合征 / Постковидный синдром (standard names), and
`in their 30s and 40s`→`la trentaine et la quarantaine` (French idiom). **Zero genuine
factual inconsistencies across 150 symptoms × 8 languages.** The checker knows the real
exceptions (localized emergency numbers replacing foreign ones, imperial→metric, the "24/7"
idiom) and keeps a documented `REVIEWED` allowlist. Batch target revised by the owner to
**~170–180 strong entries rather than a padded 200.**

**Specialty-label repair (2026-07-20).** The same failure mode as the 54 ailment names,
one layer up: **7 specialty / care labels had no `med_<slug>` key in i18n.js**, so
`medLabel()` fell back to the raw English string and they rendered in English for all 8
languages — General surgery, Gynecology, Nephrology, Podiatry, Primary care / Gynecology,
Surgery, Urgent care. These appear on every ranked result and care card. Added all 7 (8-arg
`row()` each, arity-verified). Added **check 8 (specialty labels)** to `validate_lang.py`:
every distinct `spec` / `specShort` / `care` value on an ailment must have a `med_` key.
The lesson generalises — **any label with a silent English fallback needs an explicit
check**, because the fallback makes the defect invisible at runtime. SW → **`sf-v47`**.

**Batch 32 (2026-07-21): +6 symptoms → 156.** `skin-one-sided-leg-swelling` (leg, ankle,
thigh), `fever-hot-flashes`, `pain-missed-or-irregular-periods` (pelvis, pubic),
`digestive-bowel-leakage-fecal-incontinence` (gluteal, abdomen),
`digestive-feeling-full-quickly` (abdomen), `pain-painful-sex` (pelvis, pubic, groin).
+6 ailments → 327 (Lymphedema, PCOS, Fecal Incontinence, Gastroparesis, Pelvic Inflammatory
Disease, Vaginal Dryness). Deliberately covers presentations people avoid raising —
incontinence and painful sex are common, treatable, and usually go unmentioned for years;
both sections say so explicitly. **Ranking:** one-sided leg swelling is the only ER-type
(DVT, range to 10) and fires at ≥7, leading with vein/lymph causes below that; stomach
cancer never headlines early satiety; every other new symptom is benign-led and can never
fire the banner. First batch gated by the new **fact check** — age 15, age 55, "three
months" and 911 verified present in all 8 languages. Pre-merge validation caught 1 stray
CJK character inside Russian. SW → **`sf-v48`**.

**Batches 33–34 (2026-07-21): +14 symptoms → 170 — TARGET REACHED.** Batch 33: altered/
metallic taste, anal itching, bleeding between periods, night-time urination, frequent
infections, warts, unsteadiness/falls. Batch 34: neck lump, dark urine, sensitive teeth,
excess hair growth, cracked mouth corners, night-time hand numbness, reduced sex drive.
+13 ailments → 341. Owner set the target at **~170–180 strong entries rather than a padded
200**; several batches deliberately cover things people avoid raising (incontinence,
painful sex, reduced libido, falls) and say so in the text.

⚠️ **A whole CLASS of fear-bug found at the 170 audit — `isSymptom` hides causes from the
ranking.** Ailments flagged `isSymptom: true` (Medicines, Dehydration, Viral Infection,
Muscle Strain, Low Back Pain, Varicose Veins, Yeast Infection…) are filtered out of the
ranked list by `!x.a.isSymptom` in script.js / care-finder.js — **but they still render in
the section's cause list**, so the omission is invisible when reading the page. Using one
as a symptom's benign anchor can leave the ranked list entirely red. Two live defects fixed:
- **`pain-dark-urine`** had Dehydration AND Medicines as its benign anchors — both hidden —
  leaving only Hepatitis and Rhabdomyolysis, so it *always* headlined Hepatitis. Repointed
  the benign cause to a new visible `Concentrated Urine` ailment.
- **`skin-varicose-veins-or-leg-heaviness`** (pre-existing) had only Deep Vein Thrombosis
  visible, so ordinary leg heaviness headlined a clot. `Varicose Veins` is a genuine
  condition, so `isSymptom` was cleared — it now ranks *and* can be added as a known
  condition, both correct.
- `skin-warts-or-verrucas` had Skin Cancer outranking Warts at 4/10 on range alone; ranges
  retuned so the benign cause leads.

**New permanent check 9 (visible causes)** fails the build when a symptom's only *visible*
causes are all severity `r`, with a short reviewed allowlist for the four where that is
clinically correct (jaundice, changing mole, heat stroke, severe abdominal pain to the
back — the symptom IS the red flag there). Full audit at 170: **0 emergency banners at pain
2–6, 35 at pain 7**, and no cancer headlines any symptom at ordinary intensity except the
changing mole and the painless scrotal lump, where that is the entire point.
SW → **`sf-v49`**.

**Add-a-condition search fix (2026-07-21).** Owner reported *"I can only add symptoms"*.
The feature was not broken — conditions did appear — but **ailments matched only an exact
substring of their display name, while symptoms match name + description + 397 lay-term
aliases.** So "IBS", "piles", "acid reflux", "DVT", "high blood pressure" all returned
nothing, which reads exactly like conditions cannot be added. Fixes, in `script.js` AND
`care-finder.js` (both surfaces):
- **Normalisation** — strips apostrophes/punctuation, so a straight quote finds
  `Swimmer's Ear` and `Guillain-Barré` is reachable.
- **Initials** — `IBS` → Irritable Bowel Syndrome, `DVT`/`UTI`/`PID` likewise (183
  multi-word ailment names benefit).
- **52 curated lay-term aliases** (English-side only, like symptom aliases), every target
  verified to exist in the ailment DB before being added.
- **Whole-word rule for queries ≤4 chars.** Bare substring matching was producing
  confident nonsense: `uti` matched "Hirs**uti**sm" and `pid` matched "E**pid**idymitis".
  Both were live in the shipped build.
- **`High Blood Pressure (Hypertension)` added** — it had no ailment record at all, despite
  being one of the commonest conditions a user would want to add.
- Exact/prefix name matches now sort above mid-string ones.
Verified in a real browser on both surfaces: search → click → stored in `sf-ailments` →
chip under "Conditions you have" → pinned top of the ranking → Find Care switches to the
conditions-only care plan. SW → **`sf-v50`**.

**Sidebar symptom-search ranking fix (2026-07-21).** Owner: *"the main search bar finds
'Difficulty Getting/Keeping an Erection' but the sidebar doesn't."* Cause: `renderResults()`
took **the first 8 matches in raw database order with no relevance ranking**, so a genuine
match could be silently cut off by weaker ones sitting earlier in the file — searching
"trouble" put that symptom **11th of 11** and it never rendered. The nav search (search.js)
was unaffected because it already scores hits via `score()`; only the sidebar and Find Care
lacked it. Added `symRankKey()` to `script.js` and `care-finder.js`: exact name → name
prefix → name contains → description → alias-only, sorted before the slice. Verified live:
all **170 symptoms are now findable both by their full name and by their primary lay-term
alias**, on both surfaces. Added **check 10 (searchability)** to `validate_lang.py`, which
mirrors the filter+rank+cap and fails if any symptom cannot surface for its own name or
primary alias — the cap makes this silent otherwise. SW → **`sf-v51`**.

## 5i. "Clinical Precision" visual system (2026-07-21)

Adopted from the Stitch mockups in `~/Downloads/stitch_interactive_anatomy_body_map/`
(14 screens + `clinical_precision/DESIGN.md`). **Re-skin only — no markup, content, i18n
or behaviour changed**, so every page picked it up at once through the shared stylesheet
and all 11 validator checks still pass.

**What moved:** warm-cream/amber → clinical blue on cool neutrals. `--bg` `#FFF8EC`→`#f7f9fc`,
`--accent` `#C9820A`→`#0060ac`, `--ink`→`#1e3a8a` (clinical-blue ink), `--line`→`#c1c7d3`,
severity scale → the spec's `#22c55e`/`#eab308`/`#ef4444`, radius `14px`→**8px** ("Round
Eight") with `--radius-lg:16px` and a new `--radius-pill`, shell `820px`→`1040px` with
`.wrap .lead,.wrap>p{max-width:72ch}` so dense medical prose keeps a readable measure.
Dark mode → `#111827`/`#1f2937` containers with the luminous `#93c5fd` primary.
`background.js` liquid-glass gradient, blobs and glass surfaces re-toned cool; the body map
moved to a white card with cool line-work and a primary-blue selection.

**Deliberately NOT taken from the mockups — fabricated content.** The comps contain a
fictional endorsement (*"Dr. Elena Rodriguez, Medical Informatics Director"*), invented
statistics (*"over 5,000 clinically validated paths"*, *"40% more accuracy"*), a
**"HIPAA Compliant"** badge, *"Peer-reviewed clinical database"*, and a non-existent
company (*"Symptom Finder Medical Informatics"*). Rule #1 requires every claim to be
verifiable; the HIPAA badge is additionally a legal assertion. None were copied.

**Also not usable as-is:** the mockups are Tailwind-via-CDN + Google Fonts. That breaks
`font-src 'self'` / `default-src 'self'` in `_headers`, the offline PWA guarantee, and the
zero-dependency rule — so the system was translated into the hand-written CSS instead.
Inter is *first in the font stack but never fetched*: used only if already installed,
otherwise the system UI face. Every font-size still uses `calc(Npx*var(--fsx))` (verified
0 raw px), so the text-size and dyslexia controls are unaffected. SW → **`sf-v52`**.

## 5h. Add-a-condition (known ailments) — sidebar + Find Care (2026-07-17)

Users can add ailments they already have, directly, via the same search box (placeholder
`sc_search_all`). Stored as ailment `q` values in **localStorage `sf-ailments`** — a
separate list from `sf-symptoms`. Owner's chosen behavior: **first-class known conditions,
NOT fabricated symptoms.**

- Search returns real ailments (`!isSymptom`, matched on translated + English name) with a
  🩺 + `cond_result` label; symptoms get a 🔎.
- **Sidebar** (`script.js`): a "Conditions you have" chip list (`#sbConditions`,
  `renderConditions()`), and each condition pinned at the TOP of the matches with a
  `cond_badge` ("You told us you have this"). Symptom-based matches that are already a
  known condition are de-duplicated out. Count badge = symptoms + conditions.
- **Find Care** (`care-finder.js`): a chip list (`#fcConditions`) + the condition's
  specialty becomes a care-option card (shown first, `cond_care_why`). New tier `"cond"`
  handles conditions-only (no symptoms) with level keys `fc_lv_cond_t/d`.
- ⚠️ **SAFETY: a known condition NEVER fires the acute emergency banner** — even a red one
  (e.g. Colorectal Cancer routes to Gastroenterology, no ER banner). The emergency /
  severe-pain logic stays driven by acute *symptoms*, because a condition the user says
  they *have* is not an acute presentation. Verified in both EN and KO.
- `chosenAil` model duplicated in both files (they never co-load) — keep in sync, like
  `OTC_FOR` and `SEVERE_PAIN`.
- Chrome keys: `sc_search_all cond_heading cond_hint cond_result cond_badge cond_care_why
  fc_lv_cond_t fc_lv_cond_d`. Ailment names are already translated via `ailName()`/`.k`.

## 5j. Body-map artwork rebuild (2026-07-21, sf-v53)

The two figures in `body-map.js` were redrawn. **Artwork only** — no region key, no
interaction, no i18n string, no data file changed. All 27 `data-region` values are
byte-identical to the previous map, so nothing needed re-tagging.

**Do not hand-edit the path data.** It is generated by `tools/gen_bodymap.py`; run
`python3 tools/gen_bodymap.py --write` to regenerate and patch `body-map.js` in place.
The geometry lives in that script as a half-outline (right side only, mirrored at
x=130) plus a set of named anatomical landmark curves.

**What the drawing is now.** One continuous silhouette per view, with every region a
shape clipped to it. Region boundaries are curves on real landmarks — the subcostal
arch, the inguinal ligament, the deltoid insertion, the deltopectoral groove, the
gluteal fold — not horizontal bands. Proportions are anthropometric: 7.4 head-heights
tall, shoulder breadth measured across the *deltoids* (not the clavicles, which is what
made the old figure look narrow), hips narrower than shoulders, calf belly high on the
shin. The face has a jaw, ears and scaled features; the hands have a thenar bulge and
finger creases (`.bm-line`, `pointer-events:none`, drawn inside the clip group).

**One CSS token added**: `--bm-div` (light `#a9b3c2`, dark `#5f7186`). `.bm-r` strokes
with it at `.8`, while `.bm-out` keeps `--bm-line` at `1.7`. This matters more than it
sounds — with divisions and silhouette at equal weight, the hip/groin/pubic lines read
as underwear rather than anatomy.

### How region coverage is verified (do this after ANY geometry change)

Python cannot check this; it needs a real SVG engine. Serve the site, open a page with
the map, and sweep `isPointInFill` over the viewBox at 0.5-unit steps — for each point
inside the clip path, walk the region list *backwards* (topmost wins, matching paint
order) and record which region owns it. Assert three things:

1. every expected region key is reachable (a region can be fully hidden by clipping or
   by a later-painted neighbour and still look fine),
2. **0.00%** of the body is unassigned to any region,
3. the limb regions measure the *same* on the front and back figures — they share the
   same shapes, so any difference means something is overlapping them.

That third assertion is not decorative. It caught a real bug: `gluteal`, widened to
cover the greater trochanter, was painted last on the back view and swallowed part of
the forearm, so clicking the back forearm selected "gluteal region" and silently fed
the wrong region into ranking. Both are now bounded by the arm/trunk separator `SEP`,
a polyline running down the empty gap between arm and torso.

Current state: front 25/25 regions reachable, back 17/17, 0.00% unassigned, all limb
regions equal across views (`thigh` differs by design — the gluteal covers the upper
buttock on the back).

## 5k. Nav-search symptom landing + the deep-link scroll bug (2026-07-21, sf-v55)

**Symptom hits in the nav search now land on the A-Z list**, matching how ailment hits
already behaved. `search.js` builds the url as `symptoms.html#sym-<cat>-s<n>`; each A-Z
row carries `data-sym="sym-<cat>-s<n>"` (added to all 170 `<li>`s), and `findTarget()`
resolves a hash to `getElementById(id) || [data-sym=id]`. That means **no slug has to be
derived** — the A-Z ids are `symx-<cat>-<slug>` with stopwords dropped ("After a Bite" ->
`after-bite`), so reproducing them in JS would have been fragile. The row then links on
to the full section on the category page. Guarded by validator **check 11**.

### The actual bug the user reported ("symptoms don't redirect to a page")

The link was never broken — the *scroll* was. Three defects, stacked:

1. **`scroll-behavior: smooth` on `html`.** `scrollIntoView({behavior:"auto"})` DEFERS to
   the CSS value, so the code's intended one-shot instant scroll was really a ~5000px
   smooth animation. The async body-text swap reflowed the page mid-animation and
   cancelled it, leaving the reader at the top of a 241KB page with no sign anything had
   happened. **Always pass `behavior:"instant"` here** — `"auto"` is not instant.
2. **A superseded timer cleared its successor.** The retry interval id lived in a shared
   `hashTimer`; a stale timer's next tick ran `clearInterval(hashTimer)`, which by then
   held the *new* timer's id. Every deep-link got one tick and died. Fixed by clearing
   via a local `myTimer`, with a `hashSeq` token so an older run cannot land.
3. **The settle heuristic could never converge.** It waited for `scrollHeight` to hold
   steady for two ticks before scrolling once — but the sticky nav resizes *as a result
   of scrolling*, so the height kept changing precisely because we were scrolling.

Now: re-assert the position every 200ms (instant scrolls are cheap and have no animation
to restart) until the element's viewport top holds within 2px twice, or ~4s elapses, or
the reader takes over (`wheel`/`touchstart`/`keydown` abort it).

**Verified**: all 170 symptoms deep-linked on `symptoms.html` — 0 failures; ailment
anchors on `ailments.html` still land; `pain.html#sym-pain-s41` went from `scrollY 0` to
landing with the section open.

⚠️ **Testing trap, cost an hour here.** Every page re-registers the service worker on
load, so it comes back after you unregister it and serves the OLD precached JS — even on
a brand-new port. `performance.getEntriesByType("resource")` showing
`deliveryType: "cache-storage"` is the tell. Unregister the SW *and* `caches.delete()`
*and* confirm the delivery type before believing a negative result. Also bump `CACHE`
in `sw.js` on **every** edit to a precached file, not once per session.

## 6. Safety-critical: emergency & crisis numbers

**Treat as the highest-stakes content in the repo. A wrong number here can cost a life.**

Rules:
- **US 911 / 988 always present, always labeled** (`US` / `미국` / `США` / `Hoa Kỳ` /
  `États-Unis`), **US-first**, then the local number.
- **Never invent a hotline.** No verified local number → findahelpline.com + US 988.

Verified per-language localization (do not alter without a citation):

| Lang | Emergency | Crisis |
|---|---|---|
| `es` | 112 | 988lifeline.org/es |
| `fr` | 15 / 112 | **3114** (France) |
| `zh` | 120 (ambulance) | findahelpline — **no invented CN hotline** |
| `tl` | 911 | NCMH **1553** |
| `vi` | 115 | findahelpline |
| `ko` | 119 | **109** + **1577-0199** |
| `ru` | 103 / 112 | **8-800-2000-122** |

Numbers live in `*.emerg`, `mental.crisis`, `mental.s9.*`.

### `validate_lang.py` — LOST, re-create before bulk translation
Spec: for `lang/<code>.json` vs `en.json` — (1) HTML **tag-multiset parity** per key;
(2) `<` vs `>` balance; (3) `<a href>` **count preserved**; (4) **emergency/crisis number
preservation**, mapping 911→local emergency and 988→local crisis (clean file = **0 drops**);
(5) stray-Latin sweep.

⚠️ **Known trap:** use `(?<!\d)(119)(?!\d)` lookarounds, **not** `\b119\b`. Hangul is a
`\w` char, so `\b` fails on `119에` and reports a false positive.

---

## 7. Landmines — every one of these cost real debugging time

1. **`background.js` paints surfaces with light `!important` colors** (`.sf-bg`,
   `.sf-blob`, `.sf-ico`, `.wrap`, `.card`, `.legend`, `.selector`, `.az-bar`, `.tile`,
   `.sidebar`). Dark-mode rules therefore need `html[data-theme="dark"]` **plus
   `!important`** to win. Correct selectors are `.sf-bg` / `.sf-ico` / `.sf-blob` —
   *not* `.sf-bg-wrap` / `.sf-bg-icon` / `.sf-bg-blob` (guessed once; wrong).
   Hard-coded dark-on-light callouts also need overrides: `.emergency` `.crisis` `.seek`
   `.care` `.dur`, and chips `.band-*` `.lvl-*` `.cat-*` `.care-*` `.tier-*`.

2. **Font scaling — `calc(Npx*var(--fsx))` is mandatory.** styles.css **123** +
   care-finder.css **27** = every font-size uses it; **0** raw `font-size:Npx` remain in
   either file (verified 2026-07-16). `:root{--fsx:1}`, `html[data-fs="sm"]{--fsx:.9}`
   `lg{1.18}` `xl{1.36}`; `md` is the neutral 1 (no rule — deliberately not `""`, see
   landmine 10). **New CSS must use this form** or the text-size control silently won't
   affect it. (Chose `calc` over `zoom`: `zoom` scales boxes → mobile overflow; `calc`
   scales glyphs and reflows.)
   ⚠️ **This bug hides in secondary CSS files.** care-finder.css was missed in the
   original sweep, so the text-size control never scaled the Find Care page at all.
   Sweep *every* stylesheet, not just styles.css.

3. **Deep-link scrolling is fragile.** `scrollToHashTarget()` in `search.js` must **wait
   for `document.documentElement.scrollHeight` to stabilize** (async `loadBody` +
   `resortAZ` rebuild the DOM), then do **exactly ONE instant scroll**
   (`behavior:"auto"`). Repeated `scrollIntoView` fights CSS `scroll-behavior:smooth`;
   a one-shot early scroll gets wiped by the rebuild.

4. **The preview browser cannot verify scrolling.** It reports `innerHeight:0`,
   `window.scrollTo` no-ops, `computer scroll` hangs. **Verify scroll in a real browser**,
   or assert indirectly (e.g. presence of the `.sf-hl` highlight class).
   It also **does not fire `scroll` events for programmatic `element.scrollLeft = N`** —
   the assignment takes effect but listeners never run, so scroll-driven code looks broken
   when it is fine. Test such listeners with `el.dispatchEvent(new Event("scroll"))`.

5. **Browsers cache JS/CSS hard.** When an edit "doesn't appear," it's usually cache —
   **serve from a fresh port.** Also **bump `CACHE` in `sw.js`** (currently `sf-v3`)
   whenever a precached file changes, or returning users get stale assets.

6. **`grep -c` counts *lines*, not occurrences.** `ailments.html` packs many ids per line
   (`grep -c` → 26, truth → **250**). Use `grep -oE ... | wc -l`.

7. **`find-care.html` lacks `script.js`** — see §3.

8. **Whitespace between tags breaks naive regex.** Matching `<details>` ids needed
   `re.DOTALL` + non-greedy.

9. **Non-breaking spaces in translations.** French had `risques\xa0;` where the JSON held
   a normal space; anchor on a shorter substring that avoids the NBSP.

10. **A missing chrome key fails SILENTLY** — `T(k, en)` just renders the English
    fallback, so an untranslated string looks fine in English and is invisible in QA.
    `sc_nomatch_word`, `sc_loading`, `sc_loaderr` shipped this way and were English in all
    8 languages until 2026-07-16. **After adding any `T()` call, run the key audit** (see
    §12) to confirm the key actually exists in `i18n.js`.

11. **`""` is a booby-trap as a stored preference value.** The text-size control used
    `""` for "medium" with `get("sf-fs") || "sm"` — `""` is falsy, so choosing medium
    would silently bounce back to small. Medium is now the explicit string `"md"` (which
    matches no CSS rule, so `--fsx` stays 1). Never round-trip a falsy value through
    localStorage.

12. **The pre-paint `<head>` script must mirror a11y.js defaults**, or the page paints
    with one theme/size and then jumps. It is inlined in **all 16** HTML files (14 pages
    + 2 data files) — change both places together.

13. **Nothing may clip `.topnav`.** The language and Display menus are
    `position:absolute; top:calc(100% + Npx)` — i.e. they hang *below* the bar. Any
    `overflow:hidden/auto` on `.topnav` cuts them off and breaks the language selector.
    Height budgets must be met structurally (compact rows), never by clipping.
    **The banner is THREE deliberate rows** (2026-07-17): `.inner` = wordmark + **language
    selector (left, right after the wordmark)** + centred home icon + display/checker
    (right); `.navsearch` = the search field alone, full-width; `.navrow` = five equal
    destination buttons via
    `grid-auto-columns:minmax(N,1fr)` (equal width is what makes them "standard size"),
    scrolling sideways rather than wrapping. The old single `flex-wrap` row is what let
    the bar sprawl. Owner's budget: **<=1/5 viewport desktop, <=5/16 phones** — measured
    14.7% desktop, 19.0-29.0% mobile across all four font scales.
    `.navrow` scrolls when the buttons don't fit, so `loading.js` `navScrollCue()` toggles
    `.sf-can-l`/`.sf-can-r` to fade the edge that still has content. **A scrollbar alone is
    not an acceptable cue** — macOS/iOS overlay scrollbars are invisible until you scroll,
    so a hidden button would look like there was nothing there.

14. **The active nav button is set at RUNTIME, not in markup.** `loading.js`
    `markActiveNav()` derives `.primary` from `location.pathname`. It used to be
    hardcoded on the A–Z Ailments link in all 14 pages, so that button stayed lit on
    every page. **Never re-add `class="navlink primary"` to the HTML.**

15. **`care-finder.js` renders everything in JS**, so `SF_applyI18n` alone can't reach it
    — it re-renders itself on `sf:langchange`. Same for JS-injected nodes anywhere:
    either call `SF_applyI18n(node)` or re-render on the event.

---

## 8. Conventions

- **ID schemes** (verified): ailment `<li>` → `id="ail-<slug>"` (**250**);
  symptom `<details>` → `id="sym-<page>-s<N>"` (**58**).
- **Deep links:** ailment → `ailments.html#ail-<slug>` · symptom → `<page>.html#sym-<page>-s<N>`
- **Brand:** displayed as **"Symptom Finder"** (with a space) everywhere; folder/zip omit
  the space for web-path safety.
- **Semantics (audited):** exactly one `<h1>` per page; content wrapper is
  `<main class="wrap">` (was `<div>`; `.brand` carries `margin:0`).
- **Footer credit** is injected by `loading.js` `buildCredit()` → `.sf-credit` appended to
  `.wrap`, containing the Privacy link + "Created by Jacob Moon" + contact mailto, plus a centred `.sf-inst` line "From the Silver Institute" (`credit_from`) below it.
  Re-painted on `sf:langchange`. **It is not in the HTML — don't look for it there.**
- **Escaping:** `care-finder.js` `esc()` escapes third-party OSM/Places name+addr before
  `innerHTML`. **Any new third-party data rendered via innerHTML must go through it.**
  (This fixed a real DOM-XSS.)

---

## 9. Security & privacy posture

- No analytics, no trackers, no cookies, no accounts, no backend. **This is a stated
  product promise on `privacy.html` — don't add anything that breaks it.**
- Audit 2026-07-15: no secrets, no `.env`, no PII, no git history. DOM-XSS found + fixed.
- `_headers`: CSP scoped to nominatim/overpass/places + geolocation; HSTS; nosniff;
  X-Frame-Options DENY; Referrer-Policy; Permissions-Policy.
- `privacy.html` covers rights/retention/GDPR/CCPA/international/children — ×8 langs.
- **Only outbound network calls:** OSM Nominatim/Overpass, optionally Google Places
  (key blank by default), and NIH/MedlinePlus source links. Nothing else. Keep it that way.
- `config.js` documents the Places key must be **HTTP-referrer restricted** (client-side
  keys are public).

---

## 10. Open items — blocked on the owner

Documented in `SITE-SETUP.md`:
1. ~~Find-and-replace placeholder `your-domain.example` with the real domain~~ —
   **DONE 2026-07-18**: replaced site-wide with `https://symptomfinder.vercel.app`
   across every HTML `<head>` (canonical, OG, Twitter, JSON-LD), `robots.txt`, and
   `sitemap.xml`. Verified zero remaining instances outside this doc and
   `SITE-SETUP.md` (which name the old placeholder for history).
2. Export `og-image.svg` → **1200×630 `og-image.png`** (tags already point at it).

Post-deploy only (need a live URL): Lighthouse mobile+desktop, W3C validator, live OG
preview tools.

---

## 11. Working agreements with the owner

- **Don't narrate every step.** Reduce token usage; keep maximum efficiency. Report
  outcomes, not process.
- **Show a diff before committing changes to layout-critical files** (anything touching
  the nav/banner, `.wrap`, or all 14 pages at once) — and wait for approval.
- **Flag security/privacy findings immediately**, never batch them to the end.
- **Flag medical-accuracy and safety risks before implementing**, even when the request
  is explicit. The owner has reversed decisions on being shown the consequence (e.g.
  dropped the "pain default 5" request once it emerged that it would skew ranking).
  Give a recommendation, not just a warning.
- Deliver copy-pastable HTML files. **Rebuild the zip in the same turn as any edit** (§2)
  and **update this map when the work is done** (§12).

---

## 12. Maintaining this map

**Owner directive (2026-07-16): update this map whenever changes are made or new
information is learned, once the tasks are complete.** Add new global APIs, key families,
landmines (with the symptom that revealed them), and changed counts. **Correct anything
you find to be wrong** — a stale map is worse than none, because it will be trusted. Two
rules in this file were already wrong once and had to be fixed (see §2 and landmine 2).

### Reusable audit commands

```bash
cd /Users/jacobmoon/Downloads/SymptomFinder

# every row() has exactly 8 languages + no duplicate keys
python3 - <<'PY'
import re,collections
s=open("i18n.js").read(); bad=[]; keys=[]
for m in re.finditer(r'^[ \t]*([a-z0-9_]+):[ \t]*row\(', s, re.M):
    k=m.group(1); i=m.end(); d=1; a=1; ins=False; esc=False
    while i<len(s) and d>0:
        c=s[i]
        if ins:
            if esc: esc=False
            elif c=="\\": esc=True
            elif c=='"': ins=False
        else:
            if c=='"': ins=True
            elif c=="(": d+=1
            elif c==")": d-=1
            elif c=="," and d==1: a+=1
        i+=1
    keys.append(k)
    if a!=8: bad.append((k,a))
print("keys:",len(keys),"| not-8:",bad or "none",
      "| dupes:",[k for k,c in collections.Counter(keys).items() if c>1] or "none")
PY

# every key referenced by JS actually exists (silent-fallback guard — landmine 10)
python3 - <<'PY'
import re
have=set(re.findall(r'^[ \t]*([a-z0-9_]+):[ \t]*row\(', open("i18n.js").read(), re.M))
used=set()
for f in ["script.js","search.js","a11y.js","loading.js","care-finder.js"]:
    used |= set(re.findall(r'\bT1?\(\s*"([a-z0-9_]+)"', open(f).read()))
print("missing:", sorted(used-have) or "none")   # 'otc_lab_' is a known false positive
PY

# lang JSON parity, unscaled fonts, syntax
for f in lang/*.json; do printf "%s " "$f"; python3 -c "import json;print(len(json.load(open('$f'))))"; done
grep -c 'font-size: *[0-9.]*px' styles.css care-finder.css      # must be 0 (see landmine 2)
for f in *.js; do node --check "$f" || echo "SYNTAX FAIL $f"; done
```

**Verified counts as of 2026-07-16 (checked against the ZIP's own contents):** 1242 keys
×8 langs · **321** chrome keys (all 8/8, no dupes) · 250 `ail-*` ids · 58 `sym-*` ids ·
**150** `--fsx` font-sizes (123 styles.css + 27 care-finder.css) / **0** raw px ·
`OTC_FOR` 17 entries, in sync across both files · 16 ailments truly ER-flagged of 48 red ·
SW **`sf-v8`** · 14 real pages + 2 data files · zip **563,645 bytes** · all JS passes
`node --check`.
