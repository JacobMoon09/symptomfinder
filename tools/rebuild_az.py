"""Regenerate the A–Z Symptoms index (symptoms.html) from data-symptoms.html.
   (Step 4 of the pipeline — see README.md)

The A–Z page is a static list, so it goes stale the moment a batch adds a symptom. This
rebuilds it from the database, which is the single source of truth. It is idempotent —
running it without a preceding batch produces no change.

    python3 tools/rebuild_az.py

Two invariants this encodes:
  * a symptom's anchor is its POSITION WITHIN ITS CATEGORY in database order
    (`<cat>.html#sym-<cat>-s<N>`), which is exactly how gen_batch.py assigns section ids;
  * entries sort by ENGLISH name, and the page re-sorts itself per language at runtime
    (`resortAZ()` in i18n.js), so no per-language ordering is baked in here.
"""
import re, json, os, html
from collections import OrderedDict

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep


def first_letter(s):
    for ch in s:
        if ch.isalpha():
            return ch.upper()
    return "#"


def run():
    src = open(SITE + "data-symptoms.html").read()
    recs = json.loads(re.search(r'id="sf-db"[^>]*>(\[.*\])</script>', src, re.S).group(1))

    idx, entries = {}, []
    for r in recs:
        c = r["cat"]; n = idx.get(c, 0); idx[c] = n + 1
        entries.append({"id": r["id"], "cat": c, "name": r["name"],
                        "anchor": "%s.html#sym-%s-s%d" % (c, c, n)})
    entries.sort(key=lambda e: e["name"].lower())

    groups = OrderedDict()
    for e in entries:
        groups.setdefault(first_letter(e["name"]), []).append(e)

    out = ['<div class="az-bar" data-az-all="az_all_sym"><div class="az-grid">'
           + "".join('<a href="#letter-%s">%s</a>' % (L, L) for L in groups)
           + "</div></div>"]
    for L, items in groups.items():
        out.append('    <div class="letter-block" id="letter-%s">' % L)
        out.append('        <div class="letter-head"><h2>%s</h2>'
                   '<a class="toplink" href="#top" data-i18n="symx_top">Back to top &uarr;</a></div>' % L)
        out.append('        <ul class="ailments">')
        for e in items:
            out.append('            <li id="symx-%s"><span class="sev sev-cat cat-%s"></span>'
                       '<a href="%s" data-t="sym.%s.n">%s</a>'
                       '<span class="sx-cat" data-i18n="med_%s">%s</span></li>'
                       % (e["id"], e["cat"], e["anchor"], e["id"],
                          html.escape(e["name"], quote=False), e["cat"], e["cat"].capitalize()))
        out.append("        </ul>")
        out.append("    </div>")

    lines = open(SITE + "symptoms.html").read().split("\n")
    start = next(i for i, l in enumerate(lines) if 'class="az-bar"' in l)
    stop = next(i for i, l in enumerate(lines) if 'class="disclaimer"' in l)
    j = stop - 1
    while lines[j].strip() == "":
        j -= 1
    open(SITE + "symptoms.html", "w").write("\n".join(lines[:start] + ["\n".join(out)] + lines[j + 1:]))

    # every anchor must resolve to a real section
    broken = []
    for e in entries:
        page, anc = e["anchor"].split("#")
        if ('id="%s"' % anc) not in open(SITE + page).read():
            broken.append(e["id"])
    print("A–Z rebuilt: %d entries across %d letters" % (len(entries), len(groups)))
    print("broken anchors:", broken or "none")
    return 1 if broken else 0


if __name__ == "__main__":
    raise SystemExit(run())
