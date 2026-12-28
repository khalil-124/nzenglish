#!/usr/bin/env python3
"""Extract all 108 pages of kiwi-english-trainer-without-pdf-guide (1).pdf into personal.js."""
import json
import os
import re
import unicodedata
import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_PATH = os.path.join(ROOT, "kiwi-english-trainer-without-pdf-guide (1).pdf")
OUT_PATH = os.path.join(ROOT, "personal.js")

AR = re.compile(r"[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]")
FIELD_LABELS = [
    "المعنى:",
    "الفراغ:",
    "الترتيب:",
    "بينسمع:",
    "الأصل:",
    "ركّز على:",
    "إمتى وكيف:",
    "ليش هيك؟",
    "الفرق عن العربي:",
    "القالب:",
    "غلطة الترجمة الحرفية:",
    "مثال جديد:",
    "خط الزمن:",
    "المشهد:",
    "المعنى الكيوي:",
    "إمتى منقولها:",
    "مش إمتى:",
    "تمرين تحويل:",
    "تمرين حكي:",
    "تمرين الحكي:",
    "تنبيه سريع:",
    "الفكرة:",
    "متى منقولها؟",
    "ثلاثة مشاهد لـ flick:",
]

def vis_to_logical(line: str) -> str:
    if not AR.search(line):
        return line.strip()
    rev = line[::-1].translate(str.maketrans("()[]{}«»<>", ")(][}{»«><"))
    rev = re.sub(
        r"[A-Za-z0-9][A-Za-z0-9\s'’.,?!:/+\-_&%$#@=]*[A-Za-z0-9]|[A-Za-z0-9]+",
        lambda m: m.group(0)[::-1],
        rev,
    )
    out = unicodedata.normalize("NFKC", rev)
    out = re.sub(r"\s+([\u064B-\u065F])", r"\1", out)
    out = re.sub(r"\s+", " ", out).strip()
    return out

def fix_known_artifacts(s: str) -> str:
    if not s:
        return s
    replacements = {
        "/ədʊk/": "/kʊdə/",
        "/əʒdʊk/": "/kʊdʒə/",
        "/ətɪma/": "/maɪtə/",
        "/ət/": "/tə/",
        "s booked out till Sunday'éThe caf": "The café's booked out till Sunday",
        "٠٠١٪": "100%",
        "ما تحفظ flick": "ما تحفظ flick",
        "فّك الدمج": "فكّ الدمج",
        "حّول": "حوّل",
        "لّطف": "لطّف",
        "تّع": "تعّ",
        "وّصلك": "وصّلك",
        "مّرر": "مرّر",
        "شّغل": "شغّل",
        "بّدل": "بدّل",
        "جّوا": "جوّا",
        "خّدي": "خدّي",
        "أخّف": "أخفّ",
        "يلّين": "يليّن",
        "يعّود": "يعوّد",
        "رّوق": "روّق",
        "هّدي": "هدّي",
        "خّفف": "خفّف",
        "سّطحة": "سطّحة",
        "بّدو": "بدّو",
        "رّكز": "ركّز",
        "وّدعه": "ودّعه",
        "ضّيع": "ضيّع",
        "سجّل": "سجّل",
        "ظبّط": "ظبّط",
        "حّضر": "حضّر",
        "دّور": "دوّر",
        "بّين": "بيّن",
        "قّدم": "قدّم",
        "تّف": "تفّ",
        "متحّمس": "متحمّس",
        "مهّذب": "مهذّب",
        "ملّطف": "ملطّف",
        "مخّف": "مخفّ",
        "مدّرب": "مدرّب",
        "مّيز": "ميّز",
        "عّرف": "عرّف",
        "جّرب": "جرّب",
        "تغّير": "تغيّر",
        "صّف": "صفّ",
        "نّص": "نصّ",
        "شّد": "شدّ",
        "دّق": "دقّ",
        "صّح": "صحّ",
        "حّب": "حبّ",
        "فّخ": "فخّ",
        "زّعل": "زعّل",
        "فّضل": "فضّل",
        "إّن": "إنّ",
        "لأّن": "لأنّ",
        "مّيت": "ميّت",
        "يدّرب": "يدرّب",
        "نبّهو": "نبّهه",
        "عمّ ": "عم ",
        "الّ": "ال",
        "فّين": "فين",
    }
    for old, new in replacements.items():
        if old in s:
            s = s.replace(old, new)
    # Fix stray leading punctuation on pure English lines
    s = re.sub(r"^\s*([?.!])\s*([A-Za-z])", r"\2", s)
    return re.sub(r"\s+", " ", s).strip()

def clean_en(s: str) -> str:
    s = (s or "").strip()
    if not s:
        return ""
    # Move inverted leading punctuation to end
    m = re.match(r"^([?.!])\s*(.+)$", s)
    if m and not s.endswith((".", "?", "!")):
        s = m.group(2).strip() + m.group(1)
    # Remove stray leading Arabic artifacts like "؟" or "."
    s = re.sub(r"^[؟.?!،,]+\s*", "", s).strip()
    s = s.replace("“", '"').replace("”", '"').replace("’", "'")
    s = re.sub(r"\s+", " ", s).strip()
    if s.startswith("؟"):
        s = s[1:].strip()
    return s

def clean_ar_line(s: str) -> str:
    s = fix_known_artifacts(s)
    # Repair specific punctuation flips inside mixed Arabic+English lines
    s = s.replace("s booked out till Sunday'éThe caf", "The café's booked out till Sunday")
    return s.strip()

def slugify(text: str) -> str:
    s = unicodedata.normalize("NFD", text.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:40] or "item"

def extract_pages():
    pages = {}
    with pdfplumber.open(PDF_PATH) as pdf:
        for i, pg in enumerate(pdf.pages, start=1):
            raw = pg.extract_text(x_tolerance=1.5, y_tolerance=7) or ""
            out = []
            for ln in raw.splitlines():
                v = vis_to_logical(ln)
                if not v:
                    continue
                if re.match(r"^صفحة\s+\d+\s*/\s*\d+$", v):
                    continue
                out.append(fix_known_artifacts(v))
            pages[i] = out
    return pages

# ---------- Parse Notes (P3-P5) ----------
def parse_notes(pages):
    lines = []
    for p in (3, 4, 5):
        for ln in pages[p]:
            if ln in ("—", "ملاحظاتك الـ11 أهم قسم بالملف"):
                continue
            if ln.startswith("هاي ملاحظاتك حرفياً") or ln.startswith("ساعات، وما بيتنفذ"):
                continue
            if ln.startswith("قاعدة she'd (ملاحظة 11)"):
                break
            lines.append(ln)
    notes = []
    cur = None
    header_re = re.compile(r"^(\d{1,2})\s+ملاحظتك\s*—\s*(.+?)\s*—\s*(.+?)\s+(مطبقة|مطبّقة|معلقة\s*—\s*بانتظار Gemini)\s*$")
    mode = None
    for ln in lines:
        m = header_re.match(ln)
        if m:
            if cur:
                notes.append(cur)
            num = int(m.group(1))
            status = "مطبّقة ✅" if num != 11 else "مطبّقة الآن ✅ (بطاقات she'd مضافة)"
            cur = {
                "num": num,
                "date": m.group(2).strip(),
                "topic": m.group(3).strip(),
                "quote": "",
                "insight": "",
                "action": "",
                "status": status,
            }
            mode = "quote"
            continue
        if not cur:
            continue
        if ln.startswith("شو كشفت عن تعلمك:"):
            cur["insight"] = ln.split(":", 1)[1].strip()
            mode = "insight"
        elif ln.startswith("شو تغيّر بالتطبيق:") or ln.startswith("شو تغّير بالتطبيق:"):
            cur["action"] = ln.split(":", 1)[1].strip()
            mode = "action"
        elif mode == "quote":
            cur["quote"] = (cur["quote"] + " " + ln).strip()
        elif mode == "insight":
            cur["insight"] = (cur["insight"] + " " + ln).strip()
        elif mode == "action":
            cur["action"] = (cur["action"] + " " + ln).strip()
    if cur:
        notes.append(cur)
    for n in notes:
        n["quote"] = n["quote"].strip("«»\"' ")
        if n["num"] == 11:
            n["action"] = "أُضيفت بطاقات she'd الكاملة في مسار الضمائر: she'd + V1 = would، وshe'd + V3 = had، واستثناءات she'd rather / she'd better."
    return notes

# ---------- Generic Item Block Parser ----------
FIELD_MAP = [
    ("المعنى:", "ar"),
    ("المعنى الكيوي:", "kiwiMeaning"),
    ("إمتى وكيف:", "how"),
    ("إمتى منقولها:", "whenSay"),
    ("مش إمتى:", "whenNot"),
    ("ليش هيك؟", "why"),
    ("الفرق عن العربي:", "arDiff"),
    ("القالب:", "template"),
    ("غلطة الترجمة الحرفية:", "arTrap"),
    ("مثال جديد:", "newEx"),
    ("خط الزمن:", "timeline"),
    ("المشهد:", "sceneCtx"),
    ("الفراغ:", "clozeRaw"),
    ("الترتيب:", "orderRaw"),
    ("بينسمع:", "heardRaw"),
    ("الأصل:", "origRaw"),
    ("ركّز على:", "focus"),
    ("تمرين تحويل:", "transformRaw"),
    ("تمرين حكي:", "speakPrompt"),
    ("تمرين الحكي:", "speakPrompt"),
    ("تنبيه سريع:", "quickNote"),
]

def starts_field(ln):
    for prefix, key in FIELD_MAP:
        if ln.startswith(prefix):
            return key, ln[len(prefix):].strip()
    return None, None

def is_header_line(ln, track_id):
    # Patterns:
    # "blend-whaddaya 1"
    # "flat white 5"
    # "break in 3 مطبقة · الصوت من تسجيلات التطبيق"
    # "order-asked-me" followed by "2"
    # "chur" followed by "4"
    # "cheeky 13 عم تتعالج — ..."
    if any(ln.startswith(p) for p, _ in FIELD_MAP):
        return None
    if ln in ("—",):
        return None
    if "=" in ln or "—" in ln and not re.search(r"(?:مطبقة|عم تتعالج)", ln):
        return None
    if AR.search(ln) and not re.search(r"(?:مطبقة|عم تتعالج)", ln):
        return None
    if any(ln.startswith(p) for p in ("هم:", "إنت:", "?", ".", "If I'd", "I wanted", "I could", "Could you", "Flick ", "He'd've", "ثلاثة مشاهد", "التواصل", "البيت", "الصور", "الفكرة:", "متى منقولها؟", "انتبه:")):
        return None
    # Strip trailing status badges from starred pages
    m_star = re.match(r"^([A-Za-z][A-Za-z0-9'’/\- ,]{1,40}?)\s+(\d{1,2})\s+(?:مطبقة|عم تتعالج).*$", ln)
    if m_star:
        return m_star.group(1).strip(), int(m_star.group(2))
    # Standard item header: ascii phrase + number
    m = re.match(r"^([A-Za-z][A-Za-z0-9'’/\- ,]{0,38}?)\s+(\d{1,2})$", ln)
    if m:
        title = m.group(1).strip()
        num = int(m.group(2))
        if 1 <= num <= 30 and not re.search(r"[|:]", title):
            if len(title.split()) <= 5 and not title.endswith(("?", ".", "!")):
                return title, num
    return None

def parse_section_items(pages, page_nums, track_id, starred_mode=False):
    raw_lines = []
    for p in page_nums:
        for ln in pages[p]:
            # Skip track title/sub headers
            if any(ln.startswith(x) for x in [
                "فكّ الدمج", "Pronouns & helpers", "الضمائر والأفعال المساعدة",
                "Sentence order", "ترتيب الجملة", "Kiwi expressions", "تعابير كيوي",
                "Kiwi pronunciation", "النطق الكيوي", "كلمات مركّبة Phrasal verbs",
                "Modals would / might / will", "«المهمة عندي»", "هدول كلماتك إنت:",
                "وجملتها. وbreak in", "مقاطعة الحكي —"
            ]):
                continue
            if re.match(r"^\d+\s+عنصر\s*—", ln):
                continue
            if ln == "—":
                continue
            raw_lines.append(ln)

    # Combine split headers like ["order-asked-me", "2"] -> ["order-asked-me 2"]
    lines = []
    i = 0
    while i < len(raw_lines):
        ln = raw_lines[i]
        if (
            i + 1 < len(raw_lines)
            and re.match(r"^\d{1,2}$", raw_lines[i + 1])
            and re.match(r"^[A-Za-z][A-Za-z0-9'’/\- ]{1,34}$", ln)
            and len(ln.split()) <= 4
        ):
            lines.append(f"{ln} {raw_lines[i + 1]}")
            i += 2
        else:
            lines.append(ln)
            i += 1

    # Split into item chunks
    chunks = []
    cur = None
    for ln in lines:
        hdr = is_header_line(ln, track_id)
        if hdr:
            # Guard against false positives (e.g., inside scene or after a non-sentence line)
            title, num = hdr
            expected = (cur["num"] + 1) if cur else 1
            if not cur or num == expected or (num == 1 and cur["num"] != 1) or abs(num - expected) <= 1:
                if cur:
                    chunks.append(cur)
                cur = {"title": title, "num": num, "lines": []}
                continue
        if cur:
            cur["lines"].append(ln)
    if cur:
        chunks.append(cur)

    items = []
    for ch in chunks:
        items.append(build_item(ch, track_id, starred_mode=starred_mode))
    return items

def parse_scene_lines(scene_ctx, lines_after):
    them = ""
    you = ""
    extra_ctx = []
    for ln in lines_after:
        if ln.endswith(":هم") or ln.startswith("هم:"):
            raw = ln[:-3].strip() if ln.endswith(":هم") else ln[3:].strip()
            them = clean_en(raw)
        elif ln.endswith(":إنت") or ln.startswith("إنت:"):
            raw = ln[:-4].strip() if ln.endswith(":إنت") else ln[4:].strip()
            you = clean_en(raw)
        else:
            extra_ctx.append(ln)
    ctx = (scene_ctx + (" " + " ".join(extra_ctx) if extra_ctx else "")).strip()
    if ctx or them or you:
        return {"ctx": ctx, "them": them, "you": you}
    return None

def parse_cloze(cloze_raw):
    # Example: ".She told ___ that theirs was ready الجواب: him (him / he / his)"
    # or "?you flick me that email when you get a chance ___ الجواب: Could (Could / Might / Must)"
    if not cloze_raw:
        return "", "", []
    parts = re.split(r"الجواب:\s*", cloze_raw, maxsplit=1)
    q = parts[0].strip()
    # Fix visually reversed leading ? or .
    m = re.match(r"^([?.!])\s*(.+)$", q)
    if m:
        body, punc = m.group(2).strip(), m.group(1)
        if body.endswith("___"):
            # "you flick ... ___" originally started with "___"
            q = "___ " + body[:-3].strip() + punc
        else:
            q = body + punc
    q = re.sub(r"\s+", " ", q).strip()
    ans = ""
    opts = []
    if len(parts) > 1:
        rest = parts[1].strip()
        m_opts = re.search(r"\(([^)]+)\)\s*$", rest)
        if m_opts:
            ans = rest[:m_opts.start()].strip()
            opts = [o.strip() for o in m_opts.group(1).split("/") if o.strip()]
        else:
            ans = rest
    return q, ans, opts

def parse_transform(t_raw):
    if not t_raw:
        return None
    # "Send me that email today. ← لطّفها على الطريقة الكيوية: could you flick me..."
    parts = re.split(r"[←→]", t_raw)
    if len(parts) >= 2:
        left = clean_en(parts[0].strip())
        right = parts[1].strip()
        if ":" in right:
            instr, cue = right.split(":", 1)
            return {"prompt": left, "instr": instr.strip(), "cue": cue.strip()}
        return {"prompt": left, "instr": right, "cue": ""}
    return {"prompt": t_raw.strip(), "instr": "", "cue": ""}

def parse_heard_orig(heard_raw):
    # "?Whaddaya up to this weekend الأصل: ?What are you up to this weekend"
    if not heard_raw:
        return "", ""
    parts = re.split(r"الأصل:\s*", heard_raw, maxsplit=1)
    heard = clean_en(parts[0])
    orig = clean_en(parts[1]) if len(parts) > 1 else ""
    return heard, orig

def build_item(ch, track_id, starred_mode=False):
    lines = ch["lines"]
    fields = {}
    cur_key = None
    sub_tag = ""
    en_lines = []
    scene_dialogue = []
    summary_lines = []

    for ln in lines:
        # Sub-tag for break in: [1/3] اقتحام
        if not fields and re.match(r"^\[[123]/3\]", ln):
            sub_tag = ln.strip()
            continue
        key, val = starts_field(ln)
        if key:
            cur_key = key
            if key in fields:
                fields[key] += " " + val
            else:
                fields[key] = val
            continue
        # Scene dialogue lines right after المشهد:
        if cur_key == "sceneCtx" and (ln.endswith(":هم") or ln.endswith(":إنت") or ln.startswith(("هم:", "إنت:"))):
            scene_dialogue.append(ln)
            continue
        # Detect end of whenNot -> summary paragraph
        if cur_key == "whenNot" and re.match(r"^[A-Za-z]", ln) and not ln.startswith(("busy ", "flat ", "top ", "head ", "leave", "may ", "I will", "she ", "as ", "dead ", "windshield", "mechanic", "naughty", "mischievous", "cheeky", "bird", "be +", "flick")):
            cur_key = "summary"
            summary_lines.append(ln)
            continue
        if cur_key == "sceneCtx" and not scene_dialogue and (":" not in ln) and not ln.startswith(("المعنى", "إمتى", "مش ", "ليش ")):
            # Continuation of Arabic or English context line
            fields[cur_key] = (fields[cur_key] + " " + ln).strip()
            continue
        if cur_key is None:
            en_lines.append(ln)
        elif cur_key == "summary":
            summary_lines.append(ln)
        elif cur_key == "clozeRaw" and re.match(r"^\([A-Za-z'’ /]+\)\s*$", ln):
            fields[cur_key] += " " + ln
        elif cur_key in ("ar", "how", "why", "arDiff", "template", "arTrap", "newEx", "timeline", "kiwiMeaning", "whenSay", "whenNot", "transformRaw", "speakPrompt", "quickNote", "focus", "heardRaw", "orderRaw"):
            # Skip redundant PDF recap headers
            if ln.startswith(("ثلاثة مشاهد لـ flick:", "خط الزمن:")):
                continue
            fields[cur_key] = (fields[cur_key] + " " + ln).strip()

    en = clean_en(" ".join(en_lines))
    # Fix rare case where en has bracket tag inside (e.g. "[2/3] تليين البوط")
    if re.search(r"\[[123]/3\]", en):
        m = re.search(r"(\[[123]/3\][^\n]*)", en)
        if m and not sub_tag:
            sub_tag = m.group(1).strip()
        en = re.sub(r"\[[123]/3\].*$", "", en).strip()

    # Check if sub_tag appeared in how
    how = fields.get("how", "").strip()
    if how.startswith("[2/3]"):
        m = re.match(r"^(\[[123]/3\]\s+\S+\s+\S+)\s*(.*)$", how)
        if m:
            sub_tag = sub_tag or m.group(1)
            how = m.group(2)

    cloze, cloze_ans, cloze_opts = parse_cloze(fields.get("clozeRaw", ""))
    heard, orig = parse_heard_orig(fields.get("heardRaw", ""))
    transform = parse_transform(fields.get("transformRaw", ""))
    scene = parse_scene_lines(fields.get("sceneCtx", ""), scene_dialogue) if ("sceneCtx" in fields or scene_dialogue) else None

    # Handle special order items where orderRaw was extracted
    order_chunks = []
    if fields.get("orderRaw"):
        parts = [clean_en(p) if not AR.search(p) else p.strip() for p in fields["orderRaw"].split("|")]
        # PDF displayed RTL order -> reverse to get logical English order
        order_chunks = list(reversed([p for p in parts if p]))

    # Clean template & arTrap
    template = fields.get("template", "").strip()
    ar_trap = fields.get("arTrap", "").strip()
    why = fields.get("why", "").strip()
    ar_diff = fields.get("arDiff", "").strip()
    if ar_diff and ar_diff not in why:
        why = (why + ("\n" if why else "") + "الفرق عن العربي: " + ar_diff).strip()
    if fields.get("focus") and not why:
        why = f"ركّز على: {fields['focus']}"
    if fields.get("quickNote") and not why:
        why = fields["quickNote"]

    # Determine phrasal family
    family = ""
    if track_id == "phrasal":
        tl = ch["title"].lower()
        if any(k in tl for k in ["top out", "sort out", "booked out", "burn out", "flat out"]):
            family = "OUT"
        elif any(k in tl for k in ["top up", "pick up", "wrap up", "pitch in / wrap up"]):
            family = "UP"
        elif any(k in tl for k in ["call off", "head off"]):
            family = "OFF"
        elif any(k in tl for k in ["clock in", "break in", "pitch in"]):
            family = "IN"
        elif any(k in tl for k in ["calm down", "slow down"]):
            family = "DOWN"
        else:
            family = "OTHER"

    # Build blind listening target
    blind_target, blind_accept = derive_blind(track_id, ch["title"], en, cloze_ans, heard)

    # Display title
    title = ch["title"]
    if sub_tag:
        title = f"{title} {sub_tag}"

    # Clean stable ASCII id
    if sub_tag:
        idx_m = re.search(r"([123])/3", sub_tag)
        base_id = f"p-{track_id}-{slugify(ch['title'])}-{idx_m.group(1) if idx_m else ch['num']}"
    else:
        base_id = f"p-{track_id}-{slugify(ch['title'])}"
    if base_id in ("p-phrasal-booked-out",) and "We're booked out" in en:
        base_id = "p-phrasal-booked-out-state"

    # Clean transform answer
    if transform:
        transform["answer"] = en

    # Clean scene text
    if scene:
        ctx_clean = re.sub(r"[،,]\s*$", ".", scene["ctx"]).strip()
        scene["ctx"] = ctx_clean
        for side in ("them", "you"):
            v = scene[side].strip()
            # Fix em-dash reversed halves like "what are you going to do about it — That dent looks pretty bad?"
            if " — " in v:
                parts = [p.strip() for p in v.split(" — ", 1)]
                if parts[0] and parts[0][0].islower() and parts[1] and parts[1][0].isupper():
                    v = f"{parts[1].rstrip('?.!')} — {parts[0]}"
            # Add '?' if it looks like an English question
            if v and not v.endswith((".", "?", "!")) and re.match(r"^(Are|Is|Do|Does|Did|Can|Could|Would|Will|What|Where|When|Why|Who|How|Any|Ready|Keen|Have|Morning!)", v):
                v += "?"
            elif v and not v.endswith((".", "?", "!")):
                v += "."
            scene[side] = v

    # Strip trailing PDF recap lines from whenNot when they repeat the item title/en sentence
    when_not = fields.get("whenNot", "").strip()
    if "be + booked out =" in when_not:
        when_not = when_not.split("be + booked out =", 1)[0].strip()
    for recap_marker in [
        "flat out يعني مشغول كتير ومضغوط",
        "head off يعني غادر وامشي",
        "top out يعني يوصل للحد الأقصى",
        "top up يعني اشحن",
        "sort out يعني ظبط",
        "pitch in يعني الكل",
        "booked out يعني محجوزين",
        "call off يعني ألغي",
        "clock in يعني سجّل",
        "pick up يعني جيب",
        "flick through =",
        "flick =",
        "flick me that email يعني",
        "might head off وداع كيوي",
        "chunky (تشنكي) =",
        "cheeky =",
        "mischievous =",
        "rego =",
        "tyre (",
        "windscreen =",
        "panel beater =",
        "jumper leads بنيوزيلندا",
        "battery went flat =",
        "one at a time يعني:",
        "فلات وايت (Flat white):",
        "yeah nah رفض مهذّب",
        "she'll be right تعبير كيوي",
        "keen as يعني متحمس",
        "all sorted يعني كل شي",
        "knackered يعني تعبان",
        "yeah right بنبرة ساخرة",
        "dairy بنيوزيلندا هي الدكانة",
        "jandals هي الشحاطة",
        "chilly bin هو صندوق",
        "بهاد التمرين بس (",
    ]:
        if recap_marker in when_not:
            when_not = when_not.split(recap_marker, 1)[0].strip()
    if "flat out" in title.lower() and "busy out" not in when_not:
        when_not = (when_not + " ومش busy out — ما بتنقال بنيوزيلندا.").strip()

    yg = derive_yg(track_id, ch["title"], en, cloze_ans, blind_target, heard)

    item = {
        "id": base_id,
        "track": track_id,
        "num": ch["num"],
        "title": title,
        "en": en,
        "ar": fields.get("ar", "").strip(),
        "starred": bool(starred_mode),
        "family": family,
        "heard": heard,
        "orig": orig,
        "cloze": cloze,
        "clozeAns": cloze_ans,
        "clozeOpts": cloze_opts,
        "orderChunks": order_chunks,
        "blindTarget": blind_target,
        "blindAccept": blind_accept,
        "how": how,
        "why": why,
        "template": template,
        "arTrap": ar_trap,
        "newEx": clean_en(fields.get("newEx", "")) if fields.get("newEx") else "",
        "scene": scene,
        "kiwiMeaning": fields.get("kiwiMeaning", "").strip(),
        "whenSay": fields.get("whenSay", "").strip(),
        "whenNot": when_not,
        "transform": transform,
        "speakPrompt": fields.get("speakPrompt", "").strip(),
        "yg": yg,
    }
    return item

def derive_blind(track_id, title, en, cloze_ans, heard):
    tl = title.lower()
    en_l = en.lower()
    # Explicit curated targets for tricky compressed/pronoun items
    MAP = {
        "blend-whaddaya": ("what are you", ["whaddaya", "what are you", "what do you"]),
        "blend-wanna": ("want to", ["wanna", "want to"]),
        "blend-gonna": ("going to", ["gonna", "going to"]),
        "blend-whaddidya": ("what did you", ["whaddidya", "what did you"]),
        "flat white": ("get a flat white", ["get a flat white", "gedda flat white", "flat white"]),
        "blend-dunno": ("don't know", ["dunno", "don't know", "do not know"]),
        "blend-lemme": ("let me", ["lemme", "let me"]),
        "blend-didja": ("did you", ["didja", "did you", "with you", "with ya"]),
        "blend-kinda": ("kind of", ["kinda", "kind of"]),
        "blend-gimme": ("give me", ["gimme", "give me"]),
        "blend-wouldja": ("would you", ["wouldja", "would you", "cuppa"]),
        "would've told him": ("would've told him", ["would've told him", "would have told him", "would've told 'im", "would've", "would have"]),
        "blend-hedev-sorted": ("he'd've", ["he'd've", "he would have", "he'd have", "he would've"]),
        "blend-tell-em-her": ("tell them", ["tell 'em", "tell them", "tell em"]),
        "blend-shouldve-asked-him": ("should've asked him", ["should've", "should have", "should've asked him", "should've asked 'im", "should have asked him"]),
        "blend-wanna-her-place": ("want to go to her place", ["wanna", "want to", "want to go to her place", "wanna go to her place"]),
        "blend-wouldntve": ("wouldn't have", ["wouldn't've", "wouldn't have", "would not have", "wouldntve"]),
        "blend-ask-im": ("ask him", ["ask 'im", "ask him", "ask im"]),
        "blend-give-er": ("give her", ["give 'er", "give her", "give er"]),
        "blend-gotta": ("gotta", ["gotta", "got to", "have got to", "i've gotta"]),
        "blend-sort-of": ("sort of", ["sorta", "sort of", "kinda", "kind of"]),
        "blend-used-to": ("supposed to", ["s'posed to", "supposed to", "used to"]),
        "blend-hedev-when": ("he'd've", ["he'd've", "he would have", "he would've", "he'd have"]),
    }
    if tl in MAP:
        return MAP[tl]
    if cloze_ans:
        ans = cloze_ans.strip()
        accepts = [ans]
        al = ans.lower()
        exp = {
            "she'd": ["she would", "she had"],
            "he'd": ["he would", "he had"],
            "could've": ["could have"],
            "might've": ["might have"],
            "would've": ["would have"],
            "should've": ["should have"],
            "couldn't": ["could not", "couldn't've", "couldn't have"],
            "wouldn't": ["would not", "wouldn't've", "wouldn't have"],
            "there's": ["there is"],
            "i'll": ["i will"],
            "have to": ["hafta", "have to"],
        }
        if al in exp:
            accepts.extend(exp[al])
        return ans, list(dict.fromkeys(accepts))
    if track_id in ("kiwi", "phrasal", "pron") and len(title.split()) <= 4 and not title.startswith(("sound-", "order-")):
        clean_t = re.sub(r"\[[123]/3\].*$", "", title).strip()
        return clean_t, [clean_t]
    # Fallback: pick meaningful short chunk
    m = re.search(r"\b(flat out|head off|break in|top up|top out|sort out|pitch in|wrap up|booked out|burn out|call off|clock in|calm down|slow down|pick up|flick through|flick me|could you|would you|might|should|have to|she'd|he'd've|would've|could've|might've|theirs|hers|ours|there's)\b", en_l)
    if m:
        return m.group(1), [m.group(1)]
    return "", []

def derive_yg(track_id, title, en, cloze_ans, blind_target, heard):
    tl = re.sub(r"^(blend|pron|order|sound)-", "", title.lower()).strip()
    tl = re.sub(r"\[[123]/3\].*$", "", tl).strip()
    CURATED = {
        "whaddaya": ["what are you up to", "what do you"],
        "wanna": ["want to grab a coffee", "want to"],
        "gonna": ["going to head off", "going to"],
        "whaddidya": ["what did you do", "what did you"],
        "flat white": ["flat white", "oat flat white"],
        "dunno": ["don't know if", "dunno"],
        "lemme": ["let me check", "get back to you"],
        "didja": ["did you bring", "with you"],
        "kinda": ["kind of tired", "kind of"],
        "gimme": ["give me a hand", "give me"],
        "wouldja": ["would you like", "cup of tea"],
        "would've told him": ["would've told him", "would have told"],
        "hedev-sorted": ["sorted it out", "would have sorted"],
        "tell-em-her": ["tell them", "send it to"],
        "shouldve-asked-him": ["should've asked", "should have asked"],
        "wanna-her-place": ["her place", "want to go"],
        "wouldntve": ["wouldn't have known", "wouldn't have"],
        "ask-im": ["ask him if", "ask him"],
        "give-er": ["give her a hand", "give her"],
        "gotta": ["gotta head off", "got to go"],
        "sort-of": ["sort of", "kind of"],
        "used-to": ["used to work", "supposed to"],
        "hedev-when": ["if you'd asked", "sorted it"],
        "told-him": ["told him", "theirs"],
        "mine": ["not hers", "hers"],
        "had-asked": ["would have helped", "if she had"],
        "theirs": ["theirs", "ours"],
        "they-were": ["waiting for her", "they were"],
        "could-me": ["could have told", "asked me to"],
        "her-book": ["her book", "lent her"],
        "would-them": ["would have called", "if we had known"],
        "hers-broken": ["hers", "borrowed his"],
        "were-late": ["missed the bus", "they were late"],
        "would-have": ["would have come", "if you had told"],
        "couldntve-given-her": ["couldn't have", "given her"],
        "hers-not-theirs": ["yeah nah", "theirs"],
        "ask-her-hers": ["she'd rather", "ask her"],
        "theres-theirs": ["there's a message", "theirs"],
        "shed-left-her": ["she'd already left", "she'd already"],
        "couldve-em": ["could've told", "could have told"],
        "ours": ["ours", "theirs"],
        "whether-rather": ["she'd rather", "rather stay"],
        "gave-her": ["gave her the", "gave him"],
        "asked-me": ["asked me to", "call him"],
        "looking-for": ["looking for a job", "looking for"],
        "would-be-late": ["would be late", "told me that"],
        "send-it": ["send it to me", "by email"],
        "had-finished": ["already finished", "had already"],
        "where-he-lives": ["where he lives", "don't know where"],
        "better-than": ["better at", "than I am"],
        "experience": ["experience working with", "I have experience"],
        "available": ["available to start", "next week"],
        "embedded-where": ["where she went", "do you know where"],
        "guy-i-met": ["the guy I met", "called me"],
        "if-id-known": ["if I'd known", "wouldn't have"],
        "have-him-send": ["have him send", "have her call"],
        "mate-lent-it": ["paid me back", "lent it to"],
        "interview-years": ["working in this field", "for a few years"],
        "tell-me-time": ["what time it starts", "could you tell me"],
        "last-role": ["in my last role", "responsible for"],
        "good-example": ["a good example", "settle in"],
        "ended-up": ["what I ended up doing", "ended up doing"],
        "make-sure": ["just to make sure", "got that right"],
        "second-conditional": ["if I had more time", "I would help"],
        "easy-going": ["easy-going", "keen to"],
        "typical-day": ["typical day", "in this role"],
        "head off": ["head off", "head home"],
        "flat out": ["flat out", "snowed under"],
        "break in": ["break in", "new boots"],
        "top out": ["top out", "top up"],
        "one at a time": ["one at a time", "chance to speak"],
        "rego": ["rego", "registration"],
        "tyre": ["tyre", "WOF"],
        "windscreen": ["windscreen", "fogged up"],
        "panel beater": ["panel beater", "car door"],
        "jumper leads": ["jumper leads", "jump start"],
        "battery went flat": ["battery went flat", "flat battery"],
        "chunky": ["chunky", "solid build"],
        "cheeky": ["cheeky", "grinned"],
        "mischievous": ["mischievous", "up to"],
        "pitch in / wrap up": ["pitch in", "wrap up"],
        "flick": ["flick me", "flick the light"],
        "flick through": ["flick through", "flick through the photos"],
        "booked out": ["booked out", "fully booked"],
        "might head off": ["I might head off", "cheers for the chat"],
        "could've": ["could've", "could have"],
        "might grab": ["I might grab", "before it shuts"],
        "could you": ["could you cover", "could you"],
        "I'll": ["I'll pick you up", "pick you up"],
        "would you mind": ["would you mind if", "would you mind"],
        "I wouldn't": ["I wouldn't do that", "if I were you"],
        "might rain": ["might rain", "clear up"],
        "may I": ["may I", "may I help you"],
        "should book": ["should book", "book early"],
        "have to": ["have to", "clock in"],
        "can start": ["I can start", "if that suits"],
        "might've": ["might've", "might have"],
        "could you flick": ["flick me", "when you get a chance"],
        "fish-chips": ["fish and chips", "fish"],
        "six": ["six", "six people"],
        "pen": ["pen", "have you got a pen"],
        "bed": ["bed", "time for bed"],
        "cant-dance": ["can't dance", "dance"],
        "here": ["come over here", "here"],
        "car": ["park the car", "car"],
        "better": ["much better", "better"],
        "asked-texts": ["asked her", "texts"],
        "park-van-bank": ["park the van", "bank"],
        "very-fine": ["very fine", "fine thanks"],
        "later-arvo": ["see you later", "this arvo"],
    }
    if tl in CURATED:
        return CURATED[tl]
    out = []
    if blind_target and len(blind_target) >= 3:
        out.append(blind_target)
    if title and not title.startswith(("blend-", "pron-", "order-", "sound-")):
        clean_t = re.sub(r"\[[123]/3\].*$", "", title).strip()
        if clean_t and clean_t not in out:
            out.append(clean_t)
    if cloze_ans and cloze_ans not in out:
        out.append(cloze_ans)
    if not out:
        out.append(" ".join(en.replace("?", "").replace(".", "").split()[:3]))
    return out[:3]

def main():
    pages = extract_pages()
    notes = parse_notes(pages)

    # Parse 14 starred items (P10-P23)
    starred_items = parse_section_items(pages, list(range(10, 24)), "kiwi", starred_mode=True)

    # Parse the 7 canonical tracks (P25-P107)
    track_defs = [
        ("pronouns", "الضمائر والأفعال المساعدة", "Pronouns & helpers", "🎯", "#ff4b4b", 1, list(range(39, 51))),
        ("blend", "فكّ الدمج — الكلام السريع", "Fast blended speech", "⚡", "#ff9600", 2, list(range(25, 39))),
        ("phrasal", "كلمات مركّبة (عائلات الإحساس)", "Phrasal verbs", "🧩", "#ce82ff", 3, list(range(80, 96))),
        ("modals", "سُلّم التلطيف والاحتمال", "Modals will / might / would", "⚖️", "#1cb0f6", 4, list(range(96, 108))),
        ("order", "ترتيب الجملة ومقابلات الشغل", "Sentence order & interviews", "💼", "#00cd9c", 5, list(range(51, 62))),
        ("kiwi", "تعابير كيوي", "Kiwi expressions", "🥝", "#58cc02", 6, list(range(62, 77))),
        ("pron", "النطق الكيوي", "Kiwi pronunciation", "🗣️", "#f59f00", 7, list(range(77, 80))),
    ]

    tracks = []
    items = []
    seen_ids = set()

    for tid, ar, en_name, icon, color, prio, pnums in track_defs:
        tracks.append({
            "id": tid,
            "ar": ar,
            "en": en_name,
            "icon": icon,
            "color": color,
            "priority": prio,
        })
        t_items = parse_section_items(pages, pnums, tid, starred_mode=False)
        for it in t_items:
            if it["id"] in seen_ids:
                it["id"] = f"{it['id']}-{it['num']}"
            seen_ids.add(it["id"])
            items.append(it)

    # Merge the 14 "المهمة عندي" items (avoiding duplicates for head off / flat out / break in [2/3] / chunky)
    merged_count = 0
    added_count = 0
    for st in starred_items:
        base_title = re.sub(r"\[[123]/3\].*$", "", st["title"]).strip().lower()
        match = None
        for existing in items:
            ex_base = re.sub(r"\[[123]/3\].*$", "", existing["title"]).strip().lower()
            if base_title == ex_base and existing["en"].lower() == st["en"].lower():
                match = existing
                break
            if base_title == "break in" and "break in" in ex_base and "boots" in existing["en"].lower():
                match = existing
                break
        if match:
            match["starred"] = True
            for k in ("why", "kiwiMeaning", "whenSay", "whenNot", "how"):
                if not match.get(k) and st.get(k):
                    match[k] = st[k]
            if not match.get("scene") and st.get("scene"):
                match["scene"] = st["scene"]
            merged_count += 1
        else:
            st["id"] = f"p-star-{slugify(st['title'])}"
            if st["id"] in seen_ids:
                st["id"] += f"-{st['num']}"
            seen_ids.add(st["id"])
            st["track"] = "kiwi"
            st["starred"] = True
            st["personalExtra"] = True
            items.append(st)
            added_count += 1

    # Inject Pending Note #11 mastery cards for she'd (would vs had + exceptions)
    shed_cards = [
        {
            "id": "p-pronouns-shed-would-v1",
            "track": "pronouns",
            "num": 20,
            "title": "she'd (= she would)",
            "en": "She'd love to come if she had time.",
            "ar": "رح تحب تجي لو كان عندها وقت (ملاحظة 11)",
            "starred": True,
            "family": "",
            "heard": "She'd love to come if she had time.",
            "orig": "She would love to come if she had time.",
            "cloze": "___ love to come if she had time.",
            "clozeAns": "She'd",
            "clozeOpts": ["She'd", "She's", "She'll"],
            "orderChunks": [],
            "blindTarget": "she'd love",
            "blindAccept": ["she'd", "she would", "she'd love", "she would love"],
            "how": "القاعدة الذهبية (ملاحظة 11): she'd + فعل مجرد (V1) = she would. هون بعد she'd إجا الفعل love (مجرد)، فمعناها would مش had.",
            "why": "الكلمة اللي بعد she'd هي المفتاح دايماً! قبل فعل أساسي (help / love / go) = she would. قبل تصريف تالت (left / gone / seen) = she had. مثال: She'd help if you asked.",
            "template": "She'd + فعل مجرد (V1) = she would",
            "arTrap": "لا تترجمها ماضي (كانت حبت) — هي افتراض هلأ: رح تحب لو...",
            "newEx": "She'd help us sort it out if we asked.",
            "scene": {"ctx": "رفيقك سألك إذا أختك جاية عالشوي بالويكند، بس عندها دوام.", "them": "Is your sister coming to the barbie?", "you": "She'd love to come if she had time."},
            "kiwiMeaning": "she would — افتراض ورغبة غير محققة هلأ، لأن بعدها فعل مجرد.",
            "whenSay": "لما نحكي عن شي رح تعمله أو تحبه لو توفر الشرط.",
            "whenNot": "مش ماضي! إذا بعدها تصريف تالت (left / gone) هيديك she had.",
            "transform": {"prompt": "She would love to come if she had time.", "instr": "اختصرها متل الحكي الكيوي الطبيعي بـshe'd", "cue": "She'd love...", "answer": "She'd love to come if she had time."},
            "speakPrompt": "صديقك سألك إذا زميلتك جاية عاللقاء. جاوب باستخدام she'd + love.",
            "yg": ["she'd love to", "she'd like to", "she'd"],
        },
        {
            "id": "p-pronouns-shed-better-rather",
            "track": "pronouns",
            "num": 21,
            "title": "she'd better / she'd rather",
            "en": "She'd better leave soon, or she'd rather stay here.",
            "ar": "الأحسن تمشي قريباً، أو بتفضّل تضل هون (ملاحظة 11)",
            "starred": True,
            "family": "",
            "heard": "She'd better leave soon, or she'd rather stay here.",
            "orig": "She had better leave soon, or she would rather stay here.",
            "cloze": "She'd ___ leave soon before the traffic hits.",
            "clozeAns": "better",
            "clozeOpts": ["better", "rather", "would"],
            "orderChunks": [],
            "blindTarget": "she'd better",
            "blindAccept": ["she'd better", "she had better", "she'd rather", "she would rather"],
            "how": "الاستثناءين المشهورين لملاحظة 11: she'd better = she had better (الأحسن/لازم عليها)، وshe'd rather = she would rather (بتفضّل). تنيناتهم بيجي بعدهم فعل مجرد بدون to!",
            "why": "حتى لو بعدها فعل مجرد، better دايماً أصلها had (نصيحة قوية)، وrather دايماً أصلها would (تفضيل شخصي). احفظها قطعتين جاهزين: had better / would rather.",
            "template": "She'd better + V1 (الأحسن) | She'd rather + V1 (بتفضّل)",
            "arTrap": "ما تقول She'd better to leave — بدون to دايماً!",
            "newEx": "We'd better head off before the rain starts.",
            "scene": {"ctx": "الجو عم يغبّم والساعة قربت خمسة ووقت الزحمة.", "them": "Is she still sticking around?", "you": "She'd better head off soon before the traffic hits."},
            "kiwiMeaning": "تعبيران يوميان: she'd better للنصيحة/الاستعجال، وshe'd rather للتفضيل.",
            "whenSay": "كل يوم بنيوزيلندا: We'd better head off / I'd rather grab a flat white.",
            "whenNot": "ما تحط to بعدهم، ولا تخلط better مع would.",
            "transform": {"prompt": "It is best if she leaves soon.", "instr": "قولها بنصيحة كيوية بـShe'd better", "cue": "She'd better...", "answer": "She'd better leave soon."},
            "speakPrompt": "المطر قرب يبلّش. انصح رفيقتك تمشي هلأ بـShe'd better.",
            "yg": ["she'd better", "she'd rather", "we'd better head off"],
        },
    ]
    for sc in shed_cards:
        if sc["id"] not in seen_ids:
            items.append(sc)
            seen_ids.add(sc["id"])

    # Clean up tiny trailing spaces in all strings
    def strip_obj(x):
        if isinstance(x, str):
            return re.sub(r"\s+", " ", x).strip()
        if isinstance(x, list):
            return [strip_obj(i) for i in x]
        if isinstance(x, dict):
            return {k: strip_obj(v) for k, v in x.items()}
        return x

    data = {
        "tracks": strip_obj(tracks),
        "items": strip_obj(items),
        "notes": strip_obj(notes),
    }

    js = (
        "// بيانات مدرّب خليل الشخصي — مستخرجة من kiwi-english-trainer-without-pdf-guide (1).pdf (108 صفحات)\n"
        "// لا يُعدّل يدوياً — أعد التوليد عبر: uv run --with pdfplumber python tools/extract-personal-pdf.py\n"
        "const PERSONAL = "
        + json.dumps(data, ensure_ascii=False, indent=2)
        + ";\n"
    )
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        f.write(js)

    # Summary report
    from collections import Counter
    tc = Counter(it["track"] for it in data["items"])
    sc = sum(1 for it in data["items"] if it["starred"])
    print(f"Generated {OUT_PATH}")
    print(f"Notes: {len(data['notes'])} | Total items: {len(data['items'])} | Starred: {sc} (merged={merged_count}, added={added_count})")
    print("By track:", dict(tc))

if __name__ == "__main__":
    main()
