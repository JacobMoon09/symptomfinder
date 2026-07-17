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

⚠️ **The old scratchpad working copy was deleted, and with it the Python build and
translation scripts** (`gen_pages.py`, `gen_pages_data.py`, `gen_static.py`,
`tr_<lang>_*.py`, `validate_lang.py`, `fix_*_us_numbers.py`). They are **gone**.

**Consequences — internalize these:**
- The generated pages (`respiratory/digestive/pain/skin/fever/mental.html`,
  `data-symptoms.html`, `data-ailments.html`) and `lang/en.json` **can no longer be
  regenerated.** The HTML *is* the source now. **Edit the HTML directly. Never delete a
  generated page expecting to rebuild it.**
- There is **no validator**. Re-create `validate_lang.py` (spec in §6) before any bulk
  translation work.
- **No git = every edit is destructive.** Before touching a layout-critical or generated
  file, copy it to the scratchpad first. The owner has standing instruction:
  **show a diff before committing changes to layout-critical files.**

---

## 3. File inventory (37 files + `lang/`)

### Pages — 15 real, 2 hidden data files
Real (each: full chrome, nav, footer, credit, SW registration, OG/JSON-LD):
`index` `ailments` **`symptoms`** `generalsymptoms` `find-care` `directory` `privacy`
`otc` `glossary` `respiratory` `digestive` `pain` `skin` `fever` `mental`

`symptoms.html` = the A–Z Symptoms index (built 2026-07-17). Each of the 65 entries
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
| `i18n.js` | 167K | The core. Flags, lang selector, **321** chrome keys, body-JSON loader. |
| `a11y.js` | 5.6K | "Display" control: theme / text size / dyslexia font. |
| `background.js` | 9.7K | Animated liquid-glass background. **Paints surfaces with `!important`** — see §7. |
| `script.js` | 20K | Symptom-checker sidebar + ailment ranking. Not on find-care. |
| `search.js` | 9K | Nav search box, site index, deep-link scrolling. |
| `loading.js` | 10K | Skeletons, progress bar, pull-to-reload, **footer credit**, bookmark prompt, nav scroll cue. |
| `care-finder.js` | 33K | Find Care Near You (OSM/Google Places + pharmacy). find-care.html only. Fully i18n'd. |
| `body-map.js` | 33K | Interactive body-region map (original SVG embedded). See §5e. |
| `sw.js` | — | Service worker, cache **`sf-v13`**. |

### CSS
`styles.css` (54K, all shared) · `care-finder.css` (10K, find-care only)

### Data
`lang/{en,es,fr,zh,tl,vi,ko,ru}.json` — **en 1525; the other 7 are 1576** (extra keys:
`sym.*` name/desc/alias + new `ail.*` names; see §5d/§5f/§5g). All complete. Verified.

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
`sf-regions` (selected body regions)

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
  `.wrap`, containing the Privacy link + "Created by Jacob Moon" + contact mailto.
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
1. Find-and-replace placeholder **`your-domain.example`** with the real domain across the
   HTML `<head>`s, `robots.txt`, `sitemap.xml`. (Owner: "not deployed yet.")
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
