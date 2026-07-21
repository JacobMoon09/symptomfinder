"""Batch generator for Phase B symptom additions.  (Step 1 of the pipeline — see README.md)

Reads a batch data module (SYMPTOMS + NEW_AILMENTS) and injects into the live files:
  - data-symptoms.html : new symptom records (with r region tags + a aliases)
  - data-ailments.html : new ailment records; adds symptom links to existing ailments
  - <cat>.html         : a new <details> section per symptom
  - lang/en.json       : all data-t keys (English), + sym.<id>.n/.d + .alias + new ail.<slug>

English only. Translations are added afterward by tools/merge_translations.py once this
proves valid. Refuses to run if any symptom id already exists (prevents double-inject).

Usage:  python3 tools/gen_batch.py tools/examples/batch29_data.py
"""
import re, json, sys, os, html, importlib.util

# Resolve the site root from this file's location — never hardcode an absolute path here,
# because this directory ships inside the deliverable zip.
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep


def load_db(path):
    h = open(path).read()
    m = re.search(r'(id="sf-db"[^>]*>)(.*?)(</script>)', h, re.S)
    return h, m, json.loads(m.group(2))


def write_db(path, h, m, data):
    open(path, "w").write(h[:m.start(2)] + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + h[m.end(2):])


def slug(s):
    s = s.lower().strip()
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s)).strip("-")


def mp(q):
    return "https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=" + q.replace(" ", "+")


DUR_LABEL = ["1 day", "days", "1 wk", "2–5 wk", "months", "6 mo", "1 yr", "years"]
def dur_txt(dmin, dmax):
    a, b = DUR_LABEL[dmin], DUR_LABEL[dmax]
    return a if a == b else a + "–" + b
LVL = lambda mn: "lvl-mild" if mn <= 3 else ("lvl-mod" if mn <= 6 else "lvl-sev")


def run(mod_path):
    spec = importlib.util.spec_from_file_location("bd", mod_path)
    bd = importlib.util.module_from_spec(spec); spec.loader.exec_module(bd)

    sh, sm, SY = load_db(SITE + "data-symptoms.html")
    ah, am, AI = load_db(SITE + "data-ailments.html")
    en = json.load(open(SITE + "lang/en.json"))

    existing_ids = {s["id"] for s in SY}
    for s in bd.SYMPTOMS:
        if s["id"] in existing_ids:
            sys.exit("ABORT: symptom already exists: " + s["id"])

    ail_by_q = {a["q"]: a for a in AI}

    # 1) new ailments
    for na in bd.NEW_AILMENTS:
        if na["q"] in ail_by_q:
            continue
        rec = {"q": na["q"], "name": na["name"], "url": mp(na["q"]), "sev": na["sev"],
               "symptoms": [], "dmin": na["dmin"], "dmax": na["dmax"], "spec": na["spec"],
               "specShort": na["specShort"], "search": na["search"], "isSymptom": False,
               "age": [], "sex": [], "care": na["care"], "k": "ail." + slug(na["name"])}
        AI.append(rec); ail_by_q[na["q"]] = rec
        en[rec["k"]] = na["name"]

    # per-category next section index
    catpages = {}
    def next_idx(cat):
        if cat not in catpages:
            html_txt = open(SITE + cat + ".html").read()
            catpages[cat] = {"html": html_txt,
                             "n": len(re.findall(r'id="sym-%s-s\d+"' % cat, html_txt))}
        i = catpages[cat]["n"]; catpages[cat]["n"] += 1
        return i

    sections = {}   # cat -> [html blocks]

    for s in bd.SYMPTOMS:
        cat = s["cat"]; idx = next_idx(cat)
        base = "%s.s%d" % (cat, idx)
        sid = s["id"]

        SY.append({"id": sid, "name": s["name"], "cat": cat, "catLabel": s["catLabel"],
                   "desc": s["desc"], "pmin": s["pmin"], "pmax": s["pmax"],
                   "dmin": s["dmin"], "dmax": s["dmax"], "age": s["age"], "sex": s["sex"],
                   "r": s["regions"], "a": s["aliases"]})

        en["sym.%s.n" % sid] = s["name"]
        en["sym.%s.d" % sid] = s["desc"]
        en["%s.alias" % base] = " ".join(s["aliases"])
        en["%s.name" % base] = s["name"]
        en["%s.sub" % base] = s["desc"]
        en["%s.intro" % base] = s["intro"]

        lis = []
        for ci, c in enumerate(s["causes"]):
            a = ail_by_q.get(c["q"])
            if a is None:
                sys.exit("ABORT: cause references unknown ailment q=%r (add to NEW_AILMENTS)" % c["q"])
            if not any(l["id"] == sid for l in a["symptoms"]):
                a["symptoms"].append({"id": sid, "pmin": c["min"], "pmax": c["max"]})
            nk = "%s.c%d.n" % (base, ci); tk = "%s.c%d.t" % (base, ci)
            en[nk] = c["name"]; en[tk] = c["text"]
            lis.append(
                '<li data-min="%d" data-max="%d" data-dmin="%d" data-dmax="%d" data-q="%s">'
                '<span class="sev sev-%s"></span><b><a href="%s" target="_blank" rel="noopener" data-t="%s">%s</a></b> '
                '&mdash; <span data-t-html="%s">%s</span> '
                '<span class="lvl %s">%d&ndash;%d</span> '
                '<span class="dur" title="Typical duration">%s</span> '
                '<span class="spec" title="Type of care usually involved">%s</span></li>'
                % (c["min"], c["max"], c["dmin"], c["dmax"], html.escape(c["q"], quote=True),
                   c["sev"], mp(c["q"]), nk, html.escape(c["name"]), tk, c["text"],
                   LVL(c["min"]), c["min"], c["max"], dur_txt(c["dmin"], c["dmax"]),
                   html.escape(c["spec"])))

        agblocks = []
        for ni, n in enumerate(s.get("age_notes", [])):
            k = "%s.n%d" % (base, ni); en[k] = n["text"]
            agtag = {"infant": "agtag_infant", "child": "agtag_child", "teen": "agtag_teen",
                     "adult": "agtag_adult", "senior": "agtag_senior"}.get(n["grp"], "agtag_adult")
            agblocks.append('<div class="ag ag-%s"><span class="agtag" data-i18n="%s">%s</span>'
                            '<span data-t-html="%s">%s</span></div>'
                            % (n["grp"], agtag, html.escape(n["label"]), k, n["text"]))

        care_labels = [("tier-self", "tier_self", "Self-care"),
                       ("tier-see", "tier_see", "Who to see"),
                       ("tier-er", "tier_er", "Emergency")]
        crows = []
        for cj, txt in enumerate(s["care"]):
            k = "%s.care%d" % (base, cj); en[k] = txt
            cls, i18n, lbl = care_labels[cj]
            crows.append('<div class="crow"><span class="tier %s" data-i18n="%s">%s</span>'
                         '<span data-t-html="%s">%s</span></div>' % (cls, i18n, lbl, k, txt))

        en["%s.seek" % base] = s["seek"]

        section = (
            '<details id="sym-%s-s%d">\n'
            '            <summary><span class="txt"><span class="name"><span class="sev sev-%s"></span>'
            '<span data-t="%s.name">%s</span></span><span class="sub" data-t="%s.sub">%s</span></span>'
            '<span class="ico"></span></summary>\n'
            '            <div class="body">\n'
            '                <div data-t-html="%s.intro">%s</div>'
            '<h4 data-i18n="ind">What it may indicate</h4>'
            '<ul class="causes">%s</ul>'
            '%s'
            '<h4 data-i18n="care_where">Where to get care</h4>'
            '<div class="care-block">%s</div>'
            '<div class="seek"><b data-i18n="seek_when">When to seek care:</b> '
            '<span data-t-html="%s.seek">%s</span></div>'
            '</div></details>'
            % (cat, idx, s["sev"], base, html.escape(s["name"]), base, html.escape(s["desc"]),
               base, s["intro"], "".join(lis), "".join(agblocks), "".join(crows),
               base, s["seek"]))
        sections.setdefault(cat, []).append(section)

    for cat, blocks in sections.items():
        h = catpages[cat]["html"]
        last = h.rfind("</details>")
        assert last != -1, cat
        cut = last + len("</details>")
        h = h[:cut] + "\n            " + "\n            ".join(blocks) + h[cut:]
        open(SITE + cat + ".html", "w").write(h)

    write_db(SITE + "data-symptoms.html", sh, sm, SY)
    write_db(SITE + "data-ailments.html", ah, am, AI)
    json.dump(en, open(SITE + "lang/en.json", "w"), ensure_ascii=False, indent=1)

    print("added %d symptoms across categories: %s" % (len(bd.SYMPTOMS), ", ".join(sections)))
    print("symptoms now:", len(SY), "| ailments now:", len(AI))
    print("\nNEXT: python3 tools/validate_lang.py --english   (then write the tr_ module)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("usage: python3 tools/gen_batch.py <batch_data.py>")
    run(sys.argv[1])
