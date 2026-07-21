# Batch 29 — 2 red-flag symptoms (completing the batch that was left half-landed).
# Both are genuinely urgent presentations, so the honest ranking leads with a serious
# cause; that is correct behaviour here, not a fear-bug (the fear-bug rule is about
# BENIGN symptoms not headlining a catastrophic cause).
# Acute Kidney Injury and Lymphangitis are ER-type: the emergency banner may fire when
# the user reports high intensity, which is clinically appropriate for both.
# dmin/dmax scale: 0=1day 1=few days 2=1wk 3=2-5wk 4=3mo 5=6mo 6=1yr 7=2yr+

NEW_AILMENTS = [
    {"q": "acute kidney injury", "name": "Acute Kidney Injury", "sev": "r", "spec": "Emergency (ER)",
     "specShort": "ER", "search": "emergency room", "care": "Urgent / emergency", "dmin": 0, "dmax": 1},
    {"q": "lymphangitis", "name": "Lymphangitis", "sev": "r", "spec": "Emergency (ER)",
     "specShort": "ER", "search": "emergency room", "care": "Urgent / emergency", "dmin": 0, "dmax": 1},
]

SYMPTOMS = [
    {
        "id": "pain-decreased-urine-output", "cat": "pain", "catLabel": "Pain",
        "sev": "r", "name": "Decreased Urine Output",
        "desc": "Urinating much less than usual, or producing very little urine over several hours",
        "pmin": 1, "pmax": 8, "dmin": 0, "dmax": 3, "age": ["senior"], "sex": [],
        "regions": ["abdomen", "pelvis"],
        "aliases": ["decreased urine output", "low urine output", "not urinating much",
                    "little urine kidney problem", "oliguria", "kidney failure symptoms", "reduced urination"],
        "intro": "<p>Passing much less urine than usual matters, because it can mean the body is short of fluid, the bladder cannot empty, or the kidneys are not working properly. Dehydration is the most common and most easily reversed cause, but passing very little or no urine over several hours needs urgent assessment.</p>",
        "causes": [
            {"q": "dehydration", "sev": "r", "min": 1, "max": 6, "dmin": 0, "dmax": 1, "spec": "Primary care",
             "name": "Dehydration", "text": "the most common cause — with vomiting, diarrhea, heat, or simply not drinking enough, the body concentrates and conserves urine"},
            {"q": "chronic kidney disease", "sev": "y", "min": 1, "max": 5, "dmin": 6, "dmax": 7, "spec": "Nephrology",
             "name": "Chronic kidney disease", "text": "a gradual decline in kidney function, often with swelling, tiredness, and changes in how much you pass over months"},
            {"q": "urinary retention", "sev": "r", "min": 3, "max": 8, "dmin": 0, "dmax": 1, "spec": "Urology",
             "name": "A blockage (urinary retention)", "text": "urine is being made but cannot get out — a full, painful lower belly with little or nothing passed needs prompt drainage"},
            {"q": "acute kidney injury", "sev": "r", "min": 2, "max": 8, "dmin": 0, "dmax": 1, "spec": "Emergency (ER)",
             "name": "Acute kidney injury", "text": "a sudden drop in kidney function from illness, dehydration, or medicines — often with swelling, confusion, or breathlessness, and needing urgent treatment"},
        ],
        "age_notes": [
            {"grp": "infant", "label": "Babies", "text": "Fewer wet diapers than usual — under about four in 24 hours, or no wet diaper for eight hours — with a dry mouth, no tears, or a sunken soft spot means a baby needs to be seen urgently."},
            {"grp": "senior", "label": "Older adults", "text": "Older adults are more prone to kidney injury during illness, and some common medicines (water tablets, anti-inflammatories, and blood-pressure drugs) can make it worse. Reduced urine output during an illness should be reviewed promptly."},
        ],
        "care": [
            "<b>If you are otherwise well, drink more fluids</b> and see whether output returns to normal over a few hours. Note any vomiting, diarrhea, fever, or new medicines, and whether you are passing small amounts or none at all.",
            "<b>Primary care or a kidney specialist</b> should review urine output that stays low, or that comes with ankle swelling, tiredness, or a known kidney problem — a blood and urine test checks kidney function.",
            "<b>ER / 911</b> if you pass little or no urine for several hours, cannot pass urine with a full painful belly, or have reduced output with confusion, breathlessness, swelling, or severe vomiting.",
        ],
        "seek": "Seek urgent care if you pass very little or no urine for several hours, cannot pass urine at all, or have low output with confusion, breathlessness, or swelling. Low output with a passing illness should still be reviewed.",
    },
    {
        "id": "skin-red-streak-spreading-from-a-wound-or-infected-area", "cat": "skin", "catLabel": "Skin",
        "sev": "r", "name": "Red Streak Spreading from a Wound or Infected Area",
        "desc": "A red line or streak spreading up an arm or leg from a cut, bite, or infected area, sometimes with tenderness along the streak",
        "pmin": 1, "pmax": 8, "dmin": 0, "dmax": 2, "age": [], "sex": [],
        "regions": ["arm", "forearm", "leg", "thigh"],
        "aliases": ["red streak up the arm", "red line spreading from wound", "red streak from infection",
                    "lymphangitis symptoms", "red line up the leg from cut", "streaking redness from bite"],
        "intro": "<p>A red line or streak spreading away from a wound, bite, or infected area is a warning sign that infection is travelling along the lymph channels or through the skin. It is not something to watch and wait on — it needs same-day medical care, and antibiotics usually settle it quickly when started early.</p>",
        "causes": [
            {"q": "cellulitis", "sev": "y", "min": 2, "max": 7, "dmin": 0, "dmax": 2, "spec": "Dermatology",
             "name": "Cellulitis (spreading skin infection)", "text": "a hot, red, tender, spreading area of skin around a break in the skin — treated with antibiotics"},
            {"q": "lymphangitis", "sev": "r", "min": 2, "max": 8, "dmin": 0, "dmax": 1, "spec": "Emergency (ER)",
             "name": "Lymphangitis (infection tracking up the limb)", "text": "the classic red streak running up the limb from a wound, often with tender, swollen glands and fever — needs urgent antibiotics"},
            {"q": "sepsis", "sev": "r", "min": 5, "max": 10, "dmin": 0, "dmax": 1, "spec": "Emergency (ER)",
             "name": "Sepsis (infection spreading body-wide)", "text": "a spreading infection with fever or shivering, a fast heartbeat, confusion, or feeling very unwell is a medical emergency"},
        ],
        "age_notes": [
            {"grp": "senior", "label": "Older adults", "text": "Older adults, and anyone with diabetes, a weakened immune system, or poor circulation, can develop a serious spreading infection with little pain and only a mild fever — do not wait for it to look dramatic before seeking care."},
        ],
        "care": [
            "<b>Do not treat this at home alone.</b> Wash the wound gently, cover it, and mark the edge of the redness with a pen and note the time — that shows a clinician how fast it is spreading. Arrange to be seen the same day.",
            "<b>Same-day primary care or urgent care</b> should assess any red streak from a wound — early antibiotics usually stop it quickly, and the wound may need cleaning or drainage.",
            "<b>ER / 911</b> for a spreading red streak with fever or shivering, a racing heart, confusion, vomiting, dizziness, rapidly advancing redness, or severe pain out of proportion to how the skin looks.",
        ],
        "seek": "A red streak spreading from a wound needs same-day medical care. Go to an emergency room if it comes with fever or shivering, a fast heartbeat, confusion, or redness that is spreading quickly.",
    },
]
