"""Cross-language FACT consistency check.

Medical facts carried as numbers must be identical in every language: a threshold that
says "three weeks" in English and "two weeks" in Spanish is a real clinical inaccuracy,
not a translation nuance. This compares every number in en.json against all 7 languages.

Two passes:
  A. DIGITS   — every numeral in the English string must appear in each translation.
  B. WORDS    — English spelled-out numbers (one..twelve) must appear in the translation
                either as the numeral or as that language's word for it.

Legitimate divergences it must NOT flag:
  * localized emergency/crisis numbers ADDED alongside the US ones (3114, 15, 120, 1553,
    115, 119, 109, 103, 8-800-2000-122 ...) — extra numbers are allowed everywhere;
    only MISSING English numbers are errors, plus 911/988 which must never be dropped.
  * imperial→metric conversion (pounds in en → kg in translation) — reported separately
    for manual review rather than failed automatically.
"""
import re, json, os, sys

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep
LANGS = ["es", "fr", "zh", "tl", "vi", "ko", "ru"]

# number words 1-12 per language (lowercase, no accents stripped)
WORDS = {
 "en": {1:["one"],2:["two"],3:["three"],4:["four"],5:["five"],6:["six"],7:["seven"],8:["eight"],9:["nine"],10:["ten"],11:["eleven"],12:["twelve"]},
 "es": {1:["un","una","uno"],2:["dos"],3:["tres"],4:["cuatro"],5:["cinco"],6:["seis"],7:["siete"],8:["ocho"],9:["nueve"],10:["diez"],11:["once"],12:["doce"]},
 "fr": {1:["un","une"],2:["deux"],3:["trois"],4:["quatre"],5:["cinq"],6:["six"],7:["sept"],8:["huit"],9:["neuf"],10:["dix"],11:["onze"],12:["douze"]},
 "zh": {1:["一"],2:["二","两"],3:["三"],4:["四"],5:["五"],6:["六"],7:["七"],8:["八"],9:["九"],10:["十"],11:["十一"],12:["十二"]},
 "tl": {1:["isa","isang"],2:["dalawa","dalawang"],3:["tatlo","tatlong"],4:["apat","apat na"],5:["lima","limang"],6:["anim","anim na"],7:["pito","pitong"],8:["walo","walong"],9:["siyam","siyam na"],10:["sampu","sampung"],11:["labing-isa"],12:["labindalawa"]},
 "vi": {1:["một"],2:["hai"],3:["ba"],4:["bốn"],5:["năm"],6:["sáu"],7:["bảy"],8:["tám"],9:["chín"],10:["mười"],11:["mười một"],12:["mười hai"]},
 "ko": {1:["하나","한","일"],2:["둘","두","이"],3:["셋","세","삼"],4:["넷","네","사"],5:["다섯","오"],6:["여섯","육"],7:["일곱","칠"],8:["여덟","팔"],9:["아홉","구"],10:["열","십"],11:["열한","십일"],12:["열두","십이"]},
 "ru": {1:["один","одну","одного"],2:["два","две","двух"],3:["три","трёх","трех"],4:["четыре","четырёх"],5:["пять","пяти"],6:["шесть","шести"],7:["семь","семи"],8:["восемь","восьми"],9:["девять","девяти"],10:["десять","десяти"],11:["одиннадцать"],12:["двенадцать"]},
}

US_NUMS = ("911", "988")

# Verified-by-review exceptions. Each was inspected and confirmed to carry the SAME fact
# as English by other means. Keep this list short and always record why.
REVIEWED = {
    ("ail.post-acute-covid-19-syndrome", "zh"): "新冠后综合征 is the standard Chinese name; 新冠 = COVID-19",
    ("ail.post-acute-covid-19-syndrome", "ru"): "'Постковидный синдром' is the standard Russian name",
    ("pain.s39.c1.t", "fr"): "'la trentaine et la quarantaine' is the French idiom for 'in their 30s and 40s'",
}
# keys where the text legitimately localizes emergency numbers
LOCALIZED = re.compile(r'emerg|crisis|mental\.s9|\.care2|\.seek|\.n\d|\.p\d|disc|src')


def nums(s):
    """Digit-groups, normalised: strips thousands separators, keeps decimals as written."""
    s = re.sub(r'<[^>]+>', ' ', s or "")
    s = re.sub(r'&#?\w+;', ' ', s)          # &#x27; contains "27" — strip entities first
    s = re.sub(r'\b24\s*/\s*7\b', ' ', s)  # "24/7" is an idiom, rendered differently per language
    return re.findall(r'\d+(?:[.,]\d+)?', s)


def run():
    en = json.load(open(SITE + "lang/en.json"))
    L = {l: json.load(open(SITE + "lang/%s.json" % l)) for l in LANGS}

    missing_digits, lost_us, word_mismatch, unit_conv = [], [], [], []

    for k, v in en.items():
        if not isinstance(v, str):
            continue
        en_n = nums(v)
        has_lb = re.search(r'\b(pound|lb)s?\b', v, re.I)
        has_inch = re.search(r'\b(inch|inches)\b', v, re.I)

        for l in LANGS:
            if k not in L[l]:
                continue
            t = L[l][k]
            t_n = nums(t)

            # --- A. digits: every English number must survive
            miss = []
            pool = list(t_n)
            for n in en_n:
                # tolerate 1,5 vs 1.5 decimal comma
                alt = n.replace('.', ',') if '.' in n else n.replace(',', '.')
                if n in pool:
                    pool.remove(n)
                elif alt in pool:
                    pool.remove(alt)
                else:
                    miss.append(n)
            if miss and (k, l) in REVIEWED:
                miss = []
            if miss and LOCALIZED.search(k):
                miss = []          # local numbers replace non-US ones by design
            if miss:
                if (has_lb or has_inch) and re.search(r'kg|cm|см\b|公斤|厘米|킬로|센티', t, re.I):
                    unit_conv.append((k, l, miss, t[:70]))
                else:
                    missing_digits.append((k, l, miss, v[:60], t[:70]))

            # --- 911 / 988 must never be dropped
            for u in US_NUMS:
                if u in v and u not in t:
                    lost_us.append((k, l, u))

            # --- B. spelled-out English numbers
            for val, ws in WORDS["en"].items():
                for w in ws:
                    # only a QUANTITY counts as a fact: the word must be followed by a unit.
                    # "one-sided" means unilateral, not a count — excluded by this rule.
                    UNIT = r'(week|month|day|hour|minute|year|pound|lb|inch|cm|kg|glass|time|dose|tablet)'
                    if re.search(r'\b%s[-\s]+%s' % (w, UNIT), v, re.I):
                        # translation must contain the numeral OR a word for that value
                        ok = str(val) in t_n or any(x.lower() in t.lower() for x in WORDS[l][val])
                        if not ok:
                            word_mismatch.append((k, l, w, val, v[:60], t[:70]))
                        break

    print("=" * 70)
    print("A. English numerals MISSING from a translation:", len(missing_digits))
    for k, l, m, ev, tv in missing_digits[:40]:
        print("   X %-26s %s  missing %s" % (k, l, m))
        print("       en: %s" % ev)
        print("       %s: %s" % (l, tv))
    print("\nB. 911/988 dropped:", len(lost_us) or "none")
    for x in lost_us[:20]:
        print("   X", x)
    print("\nC. Spelled-out English numbers with no equivalent:", len(word_mismatch))
    for k, l, w, val, ev, tv in word_mismatch[:40]:
        print("   ? %-26s %s  '%s'(%d)" % (k, l, w, val))
        print("       en: %s" % ev)
        print("       %s: %s" % (l, tv))
    print("\nD. imperial->metric conversions (review, not errors):", len(unit_conv))
    for k, l, m, tv in unit_conv[:10]:
        print("   ~ %-26s %s  en had %s | %s" % (k, l, m, tv))
    print("=" * 70)
    return len(missing_digits) + len(lost_us) + len(word_mismatch)


if __name__ == "__main__":
    sys.exit(1 if run() else 0)
