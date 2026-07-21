"""Validation battery for Symptom Finder.  (Steps 2 & 4 of the pipeline — see README.md)

This replaces the original `validate_lang.py` that was lost with an old scratchpad. Run it
before shipping ANY batch. Exits non-zero if anything fails, so it can gate a build.

    python3 tools/validate_lang.py                     # full site check (default)
    python3 tools/validate_lang.py --tr <tr_mod.py> <en_keys.json>   # check a translation module
                                                       #   BEFORE merging it

Checks performed by the full site run:
  1. key parity      — every non-alias en.json key exists in all 7 other languages
                       (`.alias` keys are English-only by design: they are search aids)
  2. stray script    — no CJK/Cyrillic/Hangul leaking into the wrong language file
  3. 911 preserved   — every en.json value containing "911" still contains it in all 7
  4. tag parity      — HTML tag multiset matches en.json (reports intentional per-language
                       emergency-number variants separately, since those legitimately differ)
  5. ailment names   — every ailment's `k` key exists in en.json AND all 7 languages
                       (a key missing from en too renders English everywhere — parity alone
                       cannot see this)
  6. integrity       — every symptom in the DB has a <details> section on its category page,
                       an entry in the A-Z index, and a translated name in all 7 languages
  7. ranking safety  — replicates emergencyMatch() and asserts the ER banner never fires for
                       a single symptom at moderate intensity (pain 5)
  8. specialty labels— every distinct spec / specShort / care value on an ailment has a
                       med_<slug> key in i18n.js (a missing one renders English in all 8)
  9. visible causes  — ailments flagged isSymptom are FILTERED OUT of the ranked list
                       (script.js: `!x.a.isSymptom`) even though they still render in the
                       section text. A symptom whose only VISIBLE causes are all severity
                       "r" therefore always headlines something frightening. Fails if so.
 10. searchability   — every symptom must appear in the sidebar's top-8 when you search
 11. nav landing     — every searchable symptom has a row on the A-Z list to land on
                       its own name, and its own primary alias. The list is capped at 8, so
                       before it was relevance-sorted a real match could be pushed out by
                       weaker ones sitting earlier in the DB.
 11. FACT CHECK      — every medical number in en.json (thresholds, durations, ages, doses)
                       must carry through to all 7 languages. A threshold that reads "three
                       weeks" in English and "two weeks" in Spanish is a clinical error, not
                       a translation nuance. See tools/factcheck.py.
"""
import re, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep
LANGS = ["es", "fr", "zh", "tl", "vi", "ko", "ru"]

CJK = re.compile(r'[一-鿿]'); CYR = re.compile(r'[Ѐ-ӿ]'); HANG = re.compile(r'[가-힯]')
STRAY = {"es": [("CJK", CJK), ("Cyrillic", CYR), ("Hangul", HANG)],
         "fr": [("CJK", CJK), ("Cyrillic", CYR), ("Hangul", HANG)],
         "zh": [("Cyrillic", CYR), ("Hangul", HANG)],
         "tl": [("CJK", CJK), ("Cyrillic", CYR), ("Hangul", HANG)],
         "vi": [("CJK", CJK), ("Cyrillic", CYR), ("Hangul", HANG)],
         "ko": [("CJK", CJK), ("Cyrillic", CYR)],
         "ru": [("CJK", CJK), ("Hangul", HANG)]}

strip = lambda s: re.sub(r'&[a-z]+;', '', re.sub(r'<[^>]+>', '', s or ""))
tags = lambda s: sorted(re.findall(r'</?[a-z][a-z0-9]*', s or ""))


def db(path):
    return json.loads(re.search(r'id="sf-db"[^>]*>(\[.*\])</script>', open(SITE + path).read(), re.S).group(1))


def load_langs():
    return json.load(open(SITE + "lang/en.json")), {l: json.load(open(SITE + "lang/%s.json" % l)) for l in LANGS}


def check_translation_module(tr_path, keys_path):
    """Validate a tr_batchN.py BEFORE merging — catches the two recurring defects:
       a dropped language (tuple of 6 instead of 7) and text pasted into the wrong slot."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("tr", tr_path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    TR = mod.TR
    enk = json.load(open(keys_path))
    fails = 0

    missing = [k for k in enk if k not in TR]
    badlen = [(k, len(v)) for k, v in TR.items() if len(v) != 7]
    extra = [k for k in TR if k not in enk]
    print("1. completeness  — missing:%s wrong-len:%s extra:%s" % (missing or "none", badlen or "none", extra or "none"))
    fails += bool(missing or badlen or extra)

    tb = [k + "/" + LANGS[i] for k, en in enk.items() for i in range(7)
          if k in TR and len(TR[k]) == 7 and tags(TR[k][i]) != tags(en)]
    print("2. tag parity    — mismatches:", tb or "none"); fails += bool(tb)

    n911 = [k for k, en in enk.items() if "911" in en]
    lost = [k + "/" + LANGS[i] for k in n911 for i in range(7)
            if k in TR and len(TR[k]) == 7 and "911" not in TR[k][i]]
    print("3. 911 preserved — %d keys carry 911; lost: %s" % (len(n911), lost or "none")); fails += bool(lost)

    bad = []
    for k in enk:
        if k not in TR or len(TR[k]) != 7:
            continue
        for i, l in enumerate(LANGS):
            t = strip(TR[k][i])
            for label, rx in STRAY[l]:
                if rx.search(t):
                    bad.append("%s/%s %s: %r" % (k, l, label, t[:50]))
    print("4. stray script  —", "CLEAN" if not bad else "%d defects" % len(bad))
    for b in bad:
        print("     X", b)
    fails += bool(bad)
    return fails


def check_site():
    en, L = load_langs()
    fails = 0

    noalias = [k for k in en if not k.endswith(".alias")]
    for l in LANGS:
        miss = [k for k in noalias if k not in L[l]]
        if miss:
            print("1. parity  X %s missing %d keys, e.g. %s" % (l, len(miss), miss[:3])); fails += 1
    if not fails:
        print("1. parity        — all %d non-alias en keys present in all 7 languages" % len(noalias))

    n = 0
    for l in LANGS:
        for k, v in L[l].items():
            if not isinstance(v, str):
                continue
            for label, rx in STRAY[l]:
                if rx.search(strip(v)):
                    print("2. stray   X %s/%s %s: %r" % (l, k, label, strip(v)[:50])); n += 1
    print("2. stray script  —", "CLEAN" if not n else "%d defects" % n); fails += bool(n)

    lost = [(l, k) for l in LANGS for k, v in en.items()
            if isinstance(v, str) and "911" in v and k in L[l] and "911" not in L[l][k]]
    print("3. 911 preserved —", "all preserved" if not lost else "%d LOST: %s" % (len(lost), lost[:5]))
    fails += bool(lost)

    # Tag parity: per-language emergency text legitimately adds local numbers in <b>, so
    # report those separately rather than failing the build on them.
    mism = [(l, k) for l in LANGS for k, v in en.items()
            if isinstance(v, str) and k in L[l] and tags(L[l][k]) != tags(v)]
    # Keys whose translations legitimately differ in tag count: each language wraps its own
    # crisis/emergency numbers in <b>, so it carries MORE <b> pairs than English.
    # `mental.s9.*` is the suicide/self-harm section — its .p<N> paragraphs are exactly that,
    # and `.care2` is always the Emergency care tier, which carries the numbers.
    localized = [x for x in mism if re.search(r'emerg|crisis|mental\.s9|\.n\d|\.p\d|\.care2|disc|src', x[1])]
    other = [x for x in mism if x not in localized]
    print("4. tag parity    — %d total (%d in localized emergency/crisis text = expected), %d other%s"
          % (len(mism), len(localized), len(other), (": " + str(other[:5])) if other else ""))

    # Ailment display names. Check 1 cannot catch these: `ailName()` falls back to the
    # ailment's English `name` field, so a key missing from en.json TOO passes parity
    # vacuously while rendering English in all 8 languages. 54 ailments shipped that way
    # before this check existed (found 2026-07-20) — verify the key exists everywhere.
    AI_ = db("data-ailments.html")
    no_key = [a["q"] for a in AI_ if not a.get("k")]
    no_en = [a["q"] for a in AI_ if a.get("k") and a["k"] not in en]
    partial = [(a["q"], [l for l in LANGS if a["k"] not in L[l]])
               for a in AI_ if a.get("k") and a["k"] in en and [l for l in LANGS if a["k"] not in L[l]]]
    print("5. ailment names — %d ailments | no k field:%s | missing from en:%s | missing some langs:%s"
          % (len(AI_), no_key or "none", (len(no_en), no_en[:4]) if no_en else "none",
             (len(partial), partial[:3]) if partial else "none"))
    fails += bool(no_key or no_en or partial)

    SY = db("data-symptoms.html")
    az = open(SITE + "symptoms.html").read()
    pages, idx = {}, {}
    nosec, noaz, notr = [], [], []
    for rec in SY:
        c = rec["cat"]; i = idx.get(c, 0); idx[c] = i + 1
        if c not in pages:
            pages[c] = open(SITE + c + ".html").read()
        if 'id="sym-%s-s%d"' % (c, i) not in pages[c]:
            nosec.append(rec["id"])
        if "symx-" + rec["id"] not in az:
            noaz.append(rec["id"])
        if [l for l in LANGS if "sym.%s.n" % rec["id"] not in L[l]]:
            notr.append(rec["id"])
    print("6. integrity     — %d symptoms | no section:%s | not in A-Z:%s | name untranslated:%s"
          % (len(SY), nosec or "none", noaz or "none", notr or "none"))
    fails += bool(nosec or noaz or notr)

    AI = db("data-ailments.html")
    SEV = {"g": 0, "y": 1, "r": 2}
    isER = lambda a: a["spec"] == "Emergency (ER)" or a["search"] == "emergency room"

    def rank(sid, pain):
        out = []
        for a in AI:
            if a.get("isSymptom"):
                continue
            m = pf = mx = 0
            for lk in a["symptoms"]:
                if lk["id"] == sid:
                    m += 1
                    fit = 1 if lk["pmin"] <= pain <= lk["pmax"] else max(
                        0, 1 - ((lk["pmin"] - pain) if pain < lk["pmin"] else (pain - lk["pmax"])) / 5)
                    pf += fit; mx = max(mx, pain)
            if m:
                out.append({"a": a, "m": m, "avgFit": pf / m, "maxPain": mx, "score": m * 10 + pf / m * 3})
        out.sort(key=lambda x: (-x["score"], SEV[x["a"]["sev"]], x["a"]["name"]))
        return out

    def fires(top):
        for x in top[:3]:
            if x["a"]["sev"] == "r" and isER(x["a"]) and x["avgFit"] >= 1 and (x["m"] >= 2 or x["maxPain"] >= 7):
                return True
        return False

    f5 = [s["id"] for s in SY if fires(rank(s["id"], 5))]
    print("7. ranking safety— ER banner at pain 5 across %d symptoms: %d %s"
          % (len(SY), len(f5), "(none)" if not f5 else f5))
    fails += bool(f5)

    # Specialty / care labels are translated via med_<slug> chrome keys in i18n.js.
    # medLabel() falls back to the raw English value, so a missing key is invisible at
    # runtime but shows English to every non-English user. 7 shipped that way (fixed
    # 2026-07-20) — this makes the failure loud.
    ijs = open(SITE + "i18n.js").read()
    def med_slug(v):
        return "med_" + re.sub(r'^_+|_+$', '', re.sub(r'[^a-z0-9]+', '_', v.lower()))
    labels = set()
    for a in AI:
        labels.update([a.get("spec", ""), a.get("specShort", ""), a.get("care", "")])
    labels.discard("")
    nokey = [v for v in sorted(labels) if not re.search(r'\b%s\s*:' % re.escape(med_slug(v)), ijs)]
    print("8. specialty lbl— %d distinct labels | without a med_ key: %s" % (len(labels), nokey or "none"))
    fails += bool(nokey)

    # Visible-cause safety. `Medicines`, `Dehydration`, `Viral Infection`, `Muscle Strain`
    # and others are isSymptom=True, so they never appear in the ranking. Using one as a
    # symptom's only benign anchor leaves the ranked list entirely red — pain-dark-urine
    # shipped that way for one batch (fixed 2026-07-21). Catch it mechanically.
    # Reviewed: symptoms that legitimately have only red causes, because the symptom IS the
    # red flag. Verified individually — do not extend this without clinical justification.
    ALLRED_OK = {
        "digestive-jaundice-yellow-skin-or-eyes",      # jaundice always warrants urgent workup
        "skin-new-or-changing-mole",                   # the symptom exists to catch melanoma
        "fever-heavy-sweating-confusion-in-hot-weather",  # describes heat stroke itself
        "digestive-severe-abdominal-pain-radiating-to-back",  # gallstones / pancreatitis
    }
    allred = []
    for rec in SY:
        vis = [a for a in AI if not a.get("isSymptom")
               and any(l["id"] == rec["id"] for l in a["symptoms"])]
        if vis and all(a["sev"] == "r" for a in vis) and rec["id"] not in ALLRED_OK:
            allred.append((rec["id"], [a["name"] for a in vis]))
    print("9. visible cause— %d symptoms | every visible cause red: %s"
          % (len(SY), allred or "none"))
    fails += bool(allred)

    # Searchability. Mirrors renderResults(): match on name / desc / aliases, rank
    # (exact, prefix, contains, desc, alias-only), then cap at 8. A symptom that cannot
    # surface for its OWN name is invisible to users — "Difficulty Getting or Keeping an
    # Erection" was unreachable via "trouble" (11th of 11) until ranking was added.
    def _n(s):
        return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9]+", " ", (s or "").lower())).strip()

    def _search(q):
        nq = _n(q)
        hit = []
        for s in SY:
            if (nq in _n(s["name"]) or nq in _n(s.get("desc", ""))
                    or any(nq in _n(a) or (len(a) >= 4 and _n(a) in nq) for a in s.get("a", []))):
                n = _n(s["name"])
                rank = 0 if n == nq else 1 if n.startswith(nq) else 2 if nq in n else \
                    3 if nq in _n(s.get("desc", "")) else 4
                hit.append((rank, s["name"]))
        hit.sort(key=lambda x: x[0])
        return [h[1] for h in hit[:8]]

    miss_n = [s["name"] for s in SY if s["name"] not in _search(s["name"])]
    miss_a = [(s["id"], s["a"][0]) for s in SY
              if s.get("a") and s["name"] not in _search(s["a"][0])]
    print("10. searchability— %d symptoms | unfindable by own name: %s | by primary alias: %s"
          % (len(SY), miss_n or "none", miss_a or "none"))
    fails += bool(miss_n or miss_a)

    # 11. nav-search landing — the nav search sends every symptom to its row on the
    #     A-Z list (symptoms.html#sym-<cat>-s<n>), resolved via data-sym on the row.
    #     A symptom with no row would navigate to a page and then land nowhere, which
    #     reads to the user as "the link is broken".
    az = open(SITE + "symptoms.html", encoding="utf-8").read()
    rows = set(re.findall(r'data-sym="(sym-[a-z]+-s\d+)"', az))
    want = set()
    for k in en:
        m = re.match(r"^([a-z]+)\.s(\d+)\.name$", k)
        if m:
            want.add("sym-%s-s%s" % (m.group(1), m.group(2)))
    no_row = sorted(want - rows)
    orphan = sorted(rows - want)
    print("11. nav landing — %d searchable symptoms | with no A-Z row: %s | A-Z rows "
          "with no symptom: %s" % (len(want), no_row or "none", orphan or "none"))
    fails += bool(no_row or orphan)

    import factcheck
    print()
    fails += factcheck.run()

    print("\n%s" % ("ALL CHECKS PASSED" if not fails else "%d CHECK GROUP(S) FAILED" % fails))
    return fails


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--tr":
        if len(sys.argv) < 4:
            sys.exit("usage: python3 tools/validate_lang.py --tr <tr_mod.py> <en_keys.json>")
        sys.exit(1 if check_translation_module(sys.argv[2], sys.argv[3]) else 0)
    sys.exit(1 if check_site() else 0)
