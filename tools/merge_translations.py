"""Merge a validated tr_batchN.py into the 7 non-English language files.
   (Step 3 of the pipeline — see README.md)

Adds every key from the module's TR dict, plus the `sym.<id>.n/.d` mirrors that the
symptom checker and the A–Z index read. Never overwrites an existing key, so re-running is
safe. English is NOT written here: en.json was already populated by gen_batch.py, and the
A–Z page renders English from its inline fallback text.

    python3 tools/merge_translations.py <tr_mod.py> <mirrors.json>

`mirrors.json` maps each mirror key to the section key holding the same string, e.g.
    {"sym.pain-decreased-urine-output.n": "pain.s42.name",
     "sym.pain-decreased-urine-output.d": "pain.s42.sub"}

ALWAYS run tools/validate_lang.py --tr on the module first — merging an unvalidated module
writes a dropped language or a wrong-slot string into all 7 files at once.
"""
import json, sys, os, collections, importlib.util

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep
LANGS = ["es", "fr", "zh", "tl", "vi", "ko", "ru"]


def run(tr_path, mirrors_path=None):
    spec = importlib.util.spec_from_file_location("tr", tr_path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    TR = mod.TR

    bad = [(k, len(v)) for k, v in TR.items() if len(v) != 7]
    if bad:
        sys.exit("ABORT: %d key(s) do not have exactly 7 languages: %s\n"
                 "Run tools/validate_lang.py --tr first." % (len(bad), bad[:5]))

    mirrors = json.load(open(mirrors_path)) if mirrors_path else {}
    for mk, src in mirrors.items():
        if src not in TR:
            sys.exit("ABORT: mirror %r points at %r which is not in TR" % (mk, src))

    for i, l in enumerate(LANGS):
        p = SITE + "lang/%s.json" % l
        d = json.load(open(p), object_pairs_hook=collections.OrderedDict)
        added = 0
        for k, vals in TR.items():
            if k not in d:
                d[k] = vals[i]; added += 1
        for mk, src in mirrors.items():
            if mk not in d:
                d[mk] = TR[src][i]; added += 1
        json.dump(d, open(p, "w"), ensure_ascii=False, indent=1)
        print("%s: added %d -> %d keys" % (l, added, len(d)))

    print("\nNEXT: python3 tools/rebuild_az.py && python3 tools/validate_lang.py")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("usage: python3 tools/merge_translations.py <tr_mod.py> [mirrors.json]")
    run(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
