# -*- coding: utf-8 -*-
"""Generate the Symptom Finder body-map artwork.

Anatomical-plate style: ONE continuous silhouette per view, with the region
shapes clipped to it. Every internal division is a curve, not a straight cut,
so the regions follow real anatomical landmarks (costal arch, inguinal
ligament, deltoid insertion, gluteal fold ...).

Proportions are anthropometric: 7.4 head-heights tall, biacromial breadth
~23% of stature, hip breadth < shoulder breadth, calf bulge high on the shin.

The artwork is authored here from our own coordinate system. Nothing is traced
from a bitmap.

Run `python3 tools/gen_bodymap.py --write` to regenerate the artwork and patch
body-map.js in place. Never hand-edit the path data in body-map.js.
"""
import os, sys

CX = 130.0
VB_W, VB_H = 260, 620


def mx(p):
    return (2 * CX - p[0], p[1])


def mxs(pts):
    return [mx(p) for p in pts]


def n(v):
    s = "%.1f" % v
    return s[:-2] if s.endswith(".0") else s


def pt(p):
    return n(p[0]) + "," + n(p[1])


# =========================================================== silhouette
# Right half only (x >= 130), from the crown down to the crotch.
START = (130, 14)
HALF = [
    ((145, 15), (155, 28), (156, 44)),     # cranium
    ((156, 51), (155, 55), (154, 58)),     # temple
    ((157.5, 59), (159, 62), (158, 66)),   # ear, helix
    ((157, 70), (155.5, 71), (154, 71)),   # ear, lobe
    ((152, 79), (150, 85), (147, 91)),     # jaw angle
    ((147, 99), (146, 106), (147, 114)),   # side of the neck
    ((154, 121), (164, 125), (174, 130)),  # trapezius
    ((188, 136), (201, 145), (207, 162)),  # deltoid, cap
    ((212, 172), (217, 182), (217, 196)),  # deltoid, outer (max breadth)
    ((216, 212), (215, 228), (215, 244)),  # upper arm (triceps)
    ((216, 252), (216, 256), (216, 260)),  # elbow, outer
    ((218, 272), (218, 284), (217, 298)),  # forearm, brachioradialis
    ((216, 310), (214, 321), (213, 330)),  # forearm -> wrist
    ((216, 337), (219, 345), (219, 357)),  # hand, outer
    ((219, 369), (216, 381), (211, 391)),  # hand -> fingers
    ((207, 397), (201, 397), (198, 391)),  # fingertips
    ((194, 381), (192, 369), (191, 359)),  # hand, inner
    ((188, 353), (187, 345), (190, 338)),  # thenar eminence (thumb base)
    ((193, 333), (194, 331), (195, 330)),  # -> wrist, inner
    ((196, 316), (194, 302), (192, 288)),  # forearm, inner
    ((191, 276), (190, 266), (189, 258)),  # elbow, inner
    ((188, 244), (187, 230), (188, 216)),  # upper arm, biceps
    ((189, 204), (190, 194), (190, 186)),  # -> armpit
    ((188, 181), (184, 179), (181, 180)),  # armpit
    ((179, 190), (180, 200), (181, 208)),  # chest, widest
    ((180, 220), (177, 232), (174, 244)),  # ribs -> waist
    ((172, 250), (171, 254), (171, 258)),  # waist, narrowest
    ((173, 268), (178, 278), (182, 290)),  # iliac flare
    ((185, 300), (186, 310), (185, 320)),  # greater trochanter
    ((184, 332), (182, 344), (180, 356)),  # upper thigh
    ((178, 372), (176, 390), (174, 406)),  # thigh
    ((172, 418), (171, 426), (170, 434)),  # -> knee
    ((169, 444), (168, 452), (167, 462)),  # knee -> calf
    ((167, 474), (167, 486), (165, 498)),  # calf belly (high)
    ((161, 516), (158, 532), (157, 546)),  # shin -> ankle
    ((156, 555), (157, 565), (161, 574)),  # ankle -> instep
    ((166, 582), (172, 586), (176, 589)),  # instep -> toes
    ((178, 591), (176, 594), (170, 594)),  # toe tip
    ((160, 595), (147, 595), (141, 592)),  # sole
    ((138, 590), (137, 585), (137, 577)),  # heel
    ((138, 568), (139, 559), (140, 548)),  # inner ankle
    ((140, 532), (140, 516), (140, 500)),  # inner calf
    ((140, 484), (140, 468), (139, 452)),  # inner shin
    ((139, 443), (139, 436), (139, 428)),  # inner knee
    ((138, 410), (137, 390), (136, 366)),  # inner thigh
    ((135, 350), (132, 334), (130, 324)),  # -> crotch
]


def outline():
    pts = [START] + [s[2] for s in HALF]
    d = ["M" + pt(START)]
    for c1, c2, e in HALF:
        d.append("C%s %s %s" % (pt(c1), pt(c2), pt(e)))
    for i in range(len(HALF) - 1, -1, -1):
        c1, c2, _ = HALF[i]
        d.append("C%s %s %s" % (pt(mx(c2)), pt(mx(c1)), pt(mx(pts[i]))))
    return "".join(d) + "Z"


OUTLINE = outline()


# ====================================================== curve plumbing
def cr(pts):
    """Catmull-Rom through pts -> cubic segments (no leading moveto)."""
    p = list(pts)
    out = []
    for i in range(len(p) - 1):
        p0 = p[i - 1] if i > 0 else p[0]
        p1, p2 = p[i], p[i + 1]
        p3 = p[i + 2] if i + 2 < len(p) else p[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6.0, p1[1] + (p2[1] - p0[1]) / 6.0)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6.0, p2[1] - (p3[1] - p1[1]) / 6.0)
        out.append("C%s %s %s" % (pt(c1), pt(c2), pt(p2)))
    return "".join(out)


def band(top, bot):
    """Closed shape between two curves given left-to-right."""
    return ("M" + pt(top[0]) + cr(top) + "L" + pt(bot[-1]) +
            cr(list(reversed(bot))) + "Z")


def shape(*parts):
    """Build a path from ('M'|'C'|'L', points) fragments."""
    d = []
    for kind, pts in parts:
        if kind == "M":
            d.append("M" + pt(pts[0]))
        elif kind == "L":
            d.append("".join("L" + pt(p) for p in pts))
        else:
            d.append(cr(pts))
    return "".join(d) + "Z"


# ============================================== anatomical landmark curves
BROW = [(92, 45), (112, 52), (130, 51), (148, 52), (168, 45)]
LIPLN = [(92, 74), (112, 80), (130, 81), (148, 80), (168, 74)]
JAW = [(92, 64), (110, 87), (130, 94), (150, 87), (168, 64)]
NECKLAT = [(148, 89), (158, 109), (166, 131)]          # neck / trapezius border
CLAV = [(84, 134), (106, 129), (130, 134), (154, 129), (176, 134)]
DELTGRV = [(166, 131), (174, 152), (180, 180)]         # deltopectoral groove
DELTINS = [(181, 180), (198, 194), (216, 210)]         # deltoid insertion
COSTAL = [(76, 250), (98, 240), (117, 224), (130, 216),
          (143, 224), (162, 240), (184, 250)]          # subcostal arch
ABDBOT = [(76, 254), (102, 268), (130, 278), (158, 268), (184, 254)]
HIPMED = [(172, 258), (178, 288), (182, 314), (181, 335)]
INGUIN = [(180, 282), (168, 292), (154, 304), (142, 312)]  # inguinal ligament
PUBLAT = [(142, 312), (139, 320), (130, 328)]              # pubic, lateral edge
THIGHTOP = [(130, 328), (150, 336), (170, 338), (181, 335)]  # crotch -> hip
# back
DORSBOT = [(76, 246), (103, 254), (130, 258), (157, 254), (184, 246)]
CREST_R = [(130, 299), (157, 296), (184, 288)]   # iliac crest, right half
CREST = mxs(CREST_R)[::-1][:-1] + CREST_R
GLUTFOLD = [(130, 350), (152, 356), (172, 348), (184, 338)]

OUT_R, OUT_L = 262.0, -2.0


# ------------------------------------------------- arm / leg band helpers
SEP = [(181, 180), (184, 216), (182, 244), (186, 290),
       (190, 330), (185, 348), (185, 430)]


def sep_at(y):
    if y <= SEP[0][1]:
        return SEP[0][0]
    for i in range(len(SEP) - 1):
        (x0, ya), (x1, yb) = SEP[i], SEP[i + 1]
        if ya <= y <= yb:
            return x0 + (x1 - x0) * (y - ya) / float(yb - ya)
    return SEP[-1][0]


def arm_edge(y, dip=4.0):
    """A gently bowed boundary across the right arm at height y."""
    x0 = sep_at(y)
    return [(x0, y), ((x0 + 216) / 2.0, y + dip), (OUT_R, y)]


def leg_edge(y, dip=4.0):
    """A boundary across both legs, bowing over each shin."""
    s = sep_at(y)
    return [(2 * CX - s, y), (2 * CX - 157, y + dip), (130, y - dip * 0.6),
            (157, y + dip), (s, y)]


FRONT, BACK = [], []


def add(dst, region, d):
    dst.append((region, d))


def addm(dst, region, d, pts_builder=None):
    add(dst, region, d)


# =============================================================== FRONT
# --- shoulders (drawn first: face and neck overpaint any sliver) -------
DELTBOT = DELTINS + [(OUT_R, 210)]      # shared with the upper-arm band
SHOULDER = shape(("M", [(147, 88)]), ("C", NECKLAT), ("C", DELTGRV),
                 ("C", DELTBOT), ("L", [(OUT_R, 74), (147, 74)]))
add(FRONT, "shoulder", SHOULDER)
add(FRONT, "shoulder", shape(("M", [mx((147, 88))]), ("C", mxs(NECKLAT)),
                             ("C", mxs(DELTGRV)), ("C", mxs(DELTBOT)),
                             ("L", [(OUT_L, 74), (mx((147, 74)))])))

# --- chest -------------------------------------------------------------
add(FRONT, "thorax", shape(("M", [(84, 134)]), ("C", CLAV),
                           ("C", [(176, 134), (180, 156), (182, 186)]),
                           ("L", [(184, 250)]), ("C", COSTAL[::-1]),
                           ("L", [(76, 186)]),
                           ("C", [(76, 186), (80, 156), (84, 134)])))

# --- abdomen / pelvis / hips / groin / pubis ---------------------------
add(FRONT, "abdomen", band(COSTAL, ABDBOT))
add(FRONT, "pelvis", shape(("M", [(76, 254)]), ("C", ABDBOT),
                           ("L", [(180, 282)]), ("C", INGUIN),
                           ("L", [mx((142, 312))]), ("C", mxs(INGUIN)[::-1]),
                           ("L", [(76, 254)])))
add(FRONT, "hip", shape(("M", [(172, 258)]), ("C", HIPMED),
                        ("L", [(OUT_R, 335), (OUT_R, 258)])))
add(FRONT, "hip", shape(("M", [mx((172, 258))]), ("C", mxs(HIPMED)),
                        ("L", [(OUT_L, 335), (OUT_L, 258)])))
add(FRONT, "groin", shape(("M", [(180, 282)]), ("C", INGUIN), ("C", PUBLAT),
                          ("C", THIGHTOP), ("C", HIPMED[::-1])))
add(FRONT, "groin", shape(("M", [mx((180, 282))]), ("C", mxs(INGUIN)),
                          ("C", mxs(PUBLAT)), ("C", mxs(THIGHTOP)),
                          ("C", mxs(HIPMED)[::-1])))
add(FRONT, "pubic", shape(("M", [(142, 312)]), ("C", PUBLAT),
                          ("C", mxs(PUBLAT)[::-1]), ("L", [mx((142, 312))])))

# =============================================================== BACK
add(BACK, "shoulder", SHOULDER)
add(BACK, "shoulder", shape(("M", [mx((147, 88))]), ("C", mxs(NECKLAT)),
                            ("C", mxs(DELTGRV)), ("C", mxs(DELTBOT)),
                            ("L", [(OUT_L, 74), (mx((147, 74)))])))
add(BACK, "thorax", shape(("M", [(84, 134)]), ("C", CLAV),
                          ("C", [(176, 134), (180, 156), (182, 186)]),
                          ("L", [(184, 246)]), ("C", DORSBOT[::-1]),
                          ("L", [(76, 186)]),
                          ("C", [(76, 186), (80, 156), (84, 134)])))
add(BACK, "abdomen", shape(("M", [(76, 246)]), ("C", DORSBOT),
                           ("L", [(184, 288)]), ("C", CREST_R[::-1]),
                           ("C", mxs(CREST_R)), ("L", [(76, 246)])))

# ============================================ arms + legs (both views)
ARM_BANDS = [("elbow", 248, 276), ("forearm", 276, 326), ("wrist", 326, 340),
             ("palm", 340, 368), ("fingers", 368, 402)]
LEG_BANDS = [("thigh", 316, 414), ("knee", 414, 456), ("leg", 456, 538),
             ("ankle", 538, 566), ("foot", 566, 600)]

for dst in (FRONT, BACK):
    add(dst, "arm", band(DELTBOT, arm_edge(248)))
    add(dst, "arm", band(mxs(DELTBOT), mxs(arm_edge(248))))
    for name, y0, y1 in ARM_BANDS:
        add(dst, name, band(arm_edge(y0), arm_edge(y1)))
        add(dst, name, band(mxs(arm_edge(y0)), mxs(arm_edge(y1))))
    for i, (name, y0, y1) in enumerate(LEG_BANDS):
        top = leg_edge(y0) if i else [(-2, 316), (100, 322), (130, 318),
                                      (160, 322), (192, 316)]
        add(dst, name, band(top, leg_edge(y1)))

# gluteal is painted after the thigh so the fold is the visible edge
add(BACK, "gluteal", shape(("M", [(130, 299)]), ("C", CREST_R),
                           ("L", [(186, 288), (188, 310), (190, 330),
                                  (187, 338), (184, 338)]),
                           ("C", GLUTFOLD[::-1]), ("L", [(130, 350)])))
add(BACK, "gluteal", shape(("M", [mx((130, 299))]), ("C", mxs(CREST_R)),
                           ("L", [mx((186, 288)), mx((188, 310)),
                                  mx((190, 330)), mx((187, 338)), mx((184, 338))]),
                           ("C", mxs(GLUTFOLD)[::-1]), ("L", [mx((130, 350))])))

# ==================================================== neck, then the face
for dst in (FRONT, BACK):
    add(dst, "neck", shape(("M", [(92, 66)]), ("C", JAW), ("C", NECKLAT[1:]),
                           ("L", [(176, 134)]), ("C", CLAV[::-1]),
                           ("L", [mx((166, 131))]), ("C", mxs(NECKLAT[1:])[::-1])))

add(FRONT, "forehead", band([(92, 8), (110, 2), (130, 1), (150, 2), (168, 8)], BROW))
add(FRONT, "cheek", band(BROW, LIPLN))
add(FRONT, "chin", band(LIPLN, JAW))
add(BACK, "back-head", band([(92, 8), (110, 2), (130, 1), (150, 2), (168, 8)],
                            [(92, 66), (110, 92), (130, 99), (150, 92), (168, 66)]))

EYE = ("M108,58C110.5,53 117.5,53 120,58C117.5,62.5 110.5,62.5 108,58Z")
add(FRONT, "eye", EYE)
add(FRONT, "eye", "M152,58C149.5,53 142.5,53 140,58C142.5,62.5 149.5,62.5 152,58Z")
add(FRONT, "nose", "M130,55C130.5,62 130,68 128,71.5C125.5,72.5 124,74.5 125.2,76"
                   "C127,77.6 133,77.6 134.8,76C136,74.5 134.5,72.5 132,71.5"
                   "C130,68 129.5,62 130,55Z")
add(FRONT, "mouth", "M121.5,84C124.5,80.5 135.5,80.5 138.5,84"
                    "C135.5,87.8 124.5,87.8 121.5,84Z")

# =================================================== decorative detail lines
def detail(sign):
    x = lambda v: 130 + sign * (v - 130)
    out = []
    for dx in (200, 206, 212):                        # finger creases
        out.append('<path class="bm-line" d="M%s,372C%s,380 %s,387 %s,394"/>' % (
            n(x(dx)), n(x(dx + 0.6)), n(x(dx + 0.8)), n(x(dx))))
    return "".join(out)


DETAIL = detail(1) + detail(-1)


# ================================================================ emitter
FACE = ("eye", "nose", "mouth")


def svg(view, shapes):
    cid = "bmBody" + ("F" if view == "front" else "B")
    out = ['<svg class="bm-svg" data-view="%s" viewBox="0 0 %d %d" '
           'xmlns="http://www.w3.org/2000/svg" role="group">' % (view, VB_W, VB_H)]
    out.append('<defs><clipPath id="%s"><path d="%s"/></clipPath></defs>' % (cid, OUTLINE))
    out.append('<g clip-path="url(#%s)">' % cid)
    for region, d in shapes:
        out.append('<path class="bm-r" data-region="%s" d="%s"/>' % (region, d))
    out.append(DETAIL)
    out.append("</g>")
    out.append('<path class="bm-out" d="%s"/>' % OUTLINE)
    out.append("</svg>")
    return "".join(out)


SVG_FRONT = svg("front", FRONT)
SVG_BACK = svg("back", BACK)

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep


def _jsstr(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def write_into_body_map():
    """Patch the two SVG string literals in body-map.js, in place."""
    import re
    p = SITE + "body-map.js"
    s = open(p).read()
    out, nf = re.subn(r'  var SVG_FRONT = ".*?";\n',
                      lambda m: "  var SVG_FRONT = " + _jsstr(SVG_FRONT) + ";\n",
                      s, count=1, flags=re.S)
    out, nb = re.subn(r'  var SVG_BACK  = ".*?";\n',
                      lambda m: "  var SVG_BACK  = " + _jsstr(SVG_BACK) + ";\n",
                      out, count=1, flags=re.S)
    if not (nf and nb):
        raise SystemExit("gen_bodymap: could not find the SVG literals in body-map.js")
    open(p, "w").write(out)
    return p


if __name__ == "__main__":
    regions_f = sorted(set(r for r, _ in FRONT))
    regions_b = sorted(set(r for r, _ in BACK))
    if "--write" in sys.argv:
        sys.stdout.write("patched %s\n" % write_into_body_map())
    sys.stdout.write("front (%d): %s\n" % (len(regions_f), regions_f))
    sys.stdout.write("back  (%d): %s\n" % (len(regions_b), regions_b))
    sys.stdout.write("Region coverage is verified in the browser, not here -- see\n"
                     "PROJECT-MAP.md section 5j for the isPointInFill sweep.\n")
