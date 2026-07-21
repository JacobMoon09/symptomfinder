# tools/ — the symptom-batch pipeline

Scripts for adding symptoms to Symptom Finder. **They live here, inside the deliverable,
on purpose:** every previous copy was kept in a temp scratchpad and was destroyed twice
when that scratchpad was wiped, each time losing the whole build pipeline. Keeping them in
the project means they survive in the zip.

They are **build-time only** — nothing here is loaded by the website, referenced by any
page, or precached by the service worker. `robots.txt` disallows `/tools/`, and the
directory can safely be excluded when deploying.

Everything resolves the site root from its own location, so there are no absolute paths and
the folder can be moved or renamed freely.

---

## The pipeline

Run from the project root (`SymptomFinder/`). One batch = 2–6 symptoms.

### 1. Write the batch data
Copy `examples/batch29_data.py` and edit. It defines `NEW_AILMENTS` and `SYMPTOMS`.
Rules that matter:

- **Every cause must be a real MedlinePlus topic** — `q` becomes the MedlinePlus search
  URL. Never invent a condition.
- **Reuse an existing `spec`/`specShort`** wherever possible. Specialty labels are
  translated through `med_<slug>` chrome keys in `i18n.js`; a new specialty with no key
  renders in English in all 8 languages. Check what exists before inventing one:
  ```
  python3 -c "import re,json;a=json.loads(re.search(r'id=\"sf-db\"[^>]*>(\[.*\])</script>',open('data-ailments.html').read(),re.S).group(1));print(sorted({x['specShort'] for x in a}))"
  ```
- **`regions` must come from the 27 valid body-map regions** (see PROJECT-MAP §5e).
- **Severity is a judgement about the CAUSE, not the symptom.** Symptoms carry no `sev`.

```
python3 tools/gen_batch.py tools/examples/batch29_data.py
```
Writes the DB records, the `<details>` sections, and all English keys. It aborts rather
than double-inject if a symptom id already exists.

### 2. Validate the English side
```
python3 tools/validate_lang.py
```
At this stage parity will fail (the 7 languages don't have the new keys yet) — that is
expected. What must already pass: **integrity** and **ranking safety**.

### 3. Translate
Diff `lang/en.json` against a pre-batch backup to get exactly the keys needing translation,
then write a `tr_batchN.py` shaped like `examples/tr_batch29.py`: a `TR` dict mapping each
key to a **7-tuple in the order `(es, fr, zh, tl, vi, ko, ru)`**.

Validate it **before** merging — this catches the two failure modes that have recurred
most often, a dropped language (6 values instead of 7) and a string pasted into the wrong
language's slot:
```
python3 tools/validate_lang.py --tr tr_batch30.py b30_en_keys.json
```
Then merge:
```
python3 tools/merge_translations.py tr_batch30.py b30_mirrors.json
```

### 4. Rebuild, validate, ship
```
python3 tools/rebuild_az.py
python3 tools/validate_lang.py          # must end with ALL CHECKS PASSED
```
Then bump `CACHE` in `sw.js`, add a `## 5g` entry to `PROJECT-MAP.md`, and rebuild the zip
— extracting and diffing it to prove it matches (see PROJECT-MAP §2).

---

## Things that have actually gone wrong

- **A batch died half-way.** Symptom records and ailment links were written, but no English
  keys, no sections and no translations — leaving two emergency-linked symptoms selectable
  with nothing behind them. Before starting work, reconcile the DB symptom count against
  PROJECT-MAP's last batch total and the A–Z entry count. If they disagree, a batch is
  stranded: revert to the last clean baseline and re-run the pipeline, don't patch forward.
- **A benign symptom headlined a catastrophic cause.** Mild rectal bleeding led with
  "Colorectal Cancer" purely from database order. Fixed by a severity tiebreak — on an
  equal score the *less* severe cause leads. Check 1 of `validate_lang.py` step 6 guards
  the related failure (a false emergency banner).
- **The opposite — under-warning.** An emergency cause modelled as `2–8` meant a symptom
  reported at 9–10/10 did *not* fire the banner, because the fit score fell below 1. If a
  cause is genuinely an emergency, its range must reach 10. Under-warning is the more
  dangerous failure of the two.
- **Wrong-script text in a translation.** Russian pasted into a Korean slot, a stray CJK
  character inside Cyrillic. Always run `--tr` before merging.
- **A symptom that cannot be found in search.** The sidebar caps results at 8. Before they
  were relevance-ranked it took the first 8 in raw DB order, so a real match could be cut
  off by weaker ones earlier in the file — and nothing surfaces the omission to a reader.
  Check 10 of `validate_lang.py` asserts every symptom is reachable by its own name and its
  primary alias.
- **A cause that is invisible in the ranking.** Ailments flagged `isSymptom: true`
  (Medicines, Dehydration, Viral Infection, Muscle Strain, Varicose Veins…) are filtered out
  of the ranked list, **but still render in the section's cause list** — so reading the page
  will not reveal the omission. Never use one as a symptom's only benign anchor: the ranked
  list then shows nothing but red causes. Check 9 of `validate_lang.py` catches this.
- **A number that changes meaning between languages.** A threshold reading "three weeks" in
  English and "two weeks" in Spanish is a clinical error, not a translation nuance.
  `tools/factcheck.py` (check 8, runs inside `validate_lang.py`) compares every numeral and
  spelled-out quantity in en.json against all 7 languages. It understands the legitimate
  divergences — localized emergency numbers replacing foreign ones, imperial→metric
  conversion, and the "24/7" idiom — and carries a short `REVIEWED` allowlist where a fact
  is carried correctly by other means (e.g. 新冠后综合征 for COVID-19). **Never add to that
  allowlist to silence a failure you have not actually verified.**
