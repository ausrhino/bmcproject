"""Export the published site copy as a proofreading PDF.

The source is the built static export in ``out/``: the copy is read from the
rendered HTML, so the document always matches what the site actually publishes.
The page furniture (cover, footer, type sizes, colours) follows the review
response report of 29 November 2026.

Usage:
    python .docs/scripts/export_copy.py --pdf .docs/client/SDS-BMC-Copy-Proof-29Nov26.pdf
    python .docs/scripts/export_copy.py --dump blocks.json
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString, Tag
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.platypus import (
    BaseDocTemplate,
    CondPageBreak,
    Frame,
    HRFlowable,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "out"
FONT_DIR = Path("C:/Windows/Fonts")
LOGO = ROOT / ".docs" / "brand" / "sds-lockup.png"

DOC_TITLE = "BMC website"
DOC_SUBTITLE = "Page copy for proofreading"
ISSUE_DATE = "29 November 2026"
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
FOOTER_LEFT = "Sentinel Data Solutions  ·  BMC website copy for proofreading  ·  " + ISSUE_DATE

# ---------------------------------------------------------------------------
# Pages, in site navigation order.
# ---------------------------------------------------------------------------

PAGES: list[tuple[str, str, str]] = [
    ("home", "Home", "index.html"),
    ("capabilities", "Capabilities", "capabilities/index.html"),
    ("capabilities/access-solutions", "Access Solutions", "capabilities/access-solutions/index.html"),
    ("capabilities/civil", "Civil", "capabilities/civil/index.html"),
    (
        "capabilities/electrical-instrumentation",
        "Electrical & Instrumentation",
        "capabilities/electrical-instrumentation/index.html",
    ),
    ("capabilities/fabrication", "Fabrication", "capabilities/fabrication/index.html"),
    (
        "capabilities/high-voltage-plant-services",
        "High Voltage Plant Services",
        "capabilities/high-voltage-plant-services/index.html",
    ),
    (
        "capabilities/plant-equipment-servicing",
        "Plant & Equipment Servicing",
        "capabilities/plant-equipment-servicing/index.html",
    ),
    (
        "capabilities/structural-mechanical-piping",
        "Structural, Mechanical & Piping",
        "capabilities/structural-mechanical-piping/index.html",
    ),
    (
        "capabilities/testing-commissioning",
        "Testing & Commissioning",
        "capabilities/testing-commissioning/index.html",
    ),
    ("projects", "Projects", "projects/index.html"),
    ("community", "Community", "community/index.html"),
    ("governance", "Governance", "governance/index.html"),
    ("how-we-work", "How We Work", "how-we-work/index.html"),
    ("people", "Our People", "people/index.html"),
    ("about", "Who We Are", "about/index.html"),
    ("careers", "Careers", "careers/index.html"),
    ("contact", "Contact", "contact/index.html"),
    ("privacy", "Privacy Policy", "privacy/index.html"),
]

SKIP_TAGS = {"script", "style", "noscript", "svg", "template"}
BLOCK_TAGS = {"h1", "h2", "h3", "h4", "h5", "p", "li", "blockquote", "figcaption"}
CARD_TAGS = ("h1", "h2", "h3", "h4", "h5", "p", "li", "blockquote", "figure")
INLINE_CONTAINERS = ("p", "li", "figcaption", "blockquote", "h1", "h2", "h3", "h4", "h5", "summary")
ARROWS = {"→", "›", "»", "·", "|"}


def clean(text: str) -> str:
    text = text.replace("\u00a0", " ")
    text = re.sub(r"\s+", " ", text)
    return text.strip(" ·")


def normalized(text: str) -> str:
    text = clean(text).lower().replace("&", " and ")
    return re.sub(r"\s+", " ", text).strip()


def visible_text(node: Tag) -> str:
    """Text a sighted reader sees: skips screen-reader-only and aria-hidden nodes."""
    parts: list[str] = []

    def walk(el):
        for child in el.children:
            if isinstance(child, NavigableString):
                parts.append(str(child))
                continue
            if not isinstance(child, Tag):
                continue
            if child.name in SKIP_TAGS:
                continue
            classes = child.get("class") or []
            if "sr-only" in classes or child.get("aria-hidden") == "true":
                continue
            if child.name == "br":
                parts.append(" ")
                continue
            if child.name == "img":
                continue
            walk(child)

    walk(node)
    return clean("".join(parts))


def has_ancestor_in(el: Tag, main: Tag, names: tuple[str, ...]) -> bool:
    parent = el.parent
    while isinstance(parent, Tag) and parent is not main:
        if parent.name in names:
            return True
        parent = parent.parent
    return False


def blocks_for(page: Tag) -> list[dict]:
    blocks: list[dict] = []

    def add(kind: str, text: str):
        text = clean(text)
        if not text or text in ARROWS:
            return
        if blocks and blocks[-1]["kind"] == kind and blocks[-1]["text"] == text:
            return
        blocks.append({"kind": kind, "text": text})

    for el in page.find_all(sorted(BLOCK_TAGS | {"a", "button", "img", "summary"})):
        classes = el.get("class") or []
        if "sr-only" in classes or el.get("aria-hidden") == "true":
            continue

        if el.name == "img":
            alt = clean(el.get("alt") or "")
            if alt:
                add("img", alt)
            continue

        if el.name in {"a", "button", "summary"}:
            # A card link wraps a heading and body copy; those are captured as
            # their own blocks, so only plain call-to-action labels are read here.
            if has_ancestor_in(el, page, INLINE_CONTAINERS) or el.find(CARD_TAGS) is not None:
                continue
            add("button", visible_text(el))
            continue

        if el.name in {"h1", "h2", "h3", "h4", "h5"}:
            add("h" + el.name[1], visible_text(el))
            continue

        if el.name in {"p", "li", "blockquote", "figcaption"}:
            add(el.name if el.name != "li" else "li", visible_text(el))

    return blocks


def page_data(route: str, title: str, rel: str) -> dict:
    soup = BeautifulSoup((OUT / rel).read_text(encoding="utf-8"), "html.parser")
    main = soup.find("main")
    if main is None:
        raise SystemExit(f"no <main> in {rel}")
    meta = soup.find("meta", attrs={"name": "description"})
    for tag in main.find_all(["header", "footer"]):
        tag.decompose()
    blocks = blocks_for(main)
    # The privacy page prints the build stamp; it is not copy.
    blocks = [b for b in blocks if not b["text"].startswith("Site version ")]
    return {
        "key": route,
        "route": "/" + route if route != "home" else "/",
        "title": title,
        "docTitle": clean(soup.title.get_text()) if soup.title else "",
        "metaDescription": clean(meta.get("content")) if meta else "",
        "blocks": blocks,
    }


def shared_data() -> list[dict]:
    """The copy the header and footer repeat on every page."""
    soup = BeautifulSoup((OUT / "index.html").read_text(encoding="utf-8"), "html.parser")

    labels: list[str] = []
    header = soup.find("header")
    if header:
        nav = header.find("nav", attrs={"aria-label": "Primary"})
        if nav:
            for el in nav.find_all(["a", "button"]):
                depth = 0
                parent = el.parent
                while parent is not nav:
                    depth += 1
                    parent = parent.parent
                text = visible_text(el)
                if depth <= 2 and text:
                    labels.append(text)
        # The bar's call to action sits outside the nav.
        for el in header.find_all(["a", "button"]):
            if nav and el.find_parent("nav") is nav:
                continue
            text = visible_text(el)
            if text:
                labels.append(text)

    footer = soup.find("footer", class_="dark")
    footer_blocks = blocks_for(footer) if footer else []
    # The BMC and Monadelphous logo alts are brand marks, not copy.
    footer_blocks = [b for b in footer_blocks if not (b["kind"] == "img" and b["text"] in {"BMC, a Monadelphous business", "Monadelphous"})]
    for block in footer_blocks:
        block["text"] = block["text"].replace("reserved.Privacy Policy", "reserved. Privacy Policy")
        if block["text"] in {"Capabilities", "Company", "Contact"}:
            block["kind"] = "h3"

    return (
        [
            {"kind": "note", "text": "The header and footer below appear on every page. The page sections that follow list only the copy unique to each page."},
            {"kind": "h2", "text": "Header"},
            {"kind": "h3", "text": "Menu"},
        ]
        + [{"kind": "button", "text": label} for label in labels]
        + [
            {"kind": "p", "text": "The Capabilities and Company labels open a menu holding the pages listed in this document under Capabilities and Company. The mobile menu carries the same links, and the logo links to the home page."},
            {"kind": "h2", "text": "Footer"},
        ]
        + footer_blocks
    )


def market_lines() -> list[list[str]]:
    """The seven market lines, which the home page shows one at a time."""
    source = (ROOT / "src" / "data" / "markets.ts").read_text(encoding="utf-8")
    pairs = re.findall(r'name:\s*"([^"]+)",[\s\S]*?line:\s*"((?:[^"\\]|\\.)*)"', source)
    return [[name, line.replace('\\"', '"')] for name, line in pairs]


# ---------------------------------------------------------------------------
# Editorial notes and inline flags.
# ---------------------------------------------------------------------------

FLAG_TEXT = {
    "draft": "drafted, needs your approval",
    "confirm": "please confirm",
    "tender": "keep verbatim for the tender writer",
}

NOTES: dict[str, dict] = {
    "shared": {
        "notes": [
            "The Acknowledgement of Country needs your approval of the final wording.",
            "Confirm the phone number, both inboxes, the ABN and the electrical licence number.",
            "The BSI mark still carries AS/NZS 4801 and no certificate number; the current artwork and the certificate number are outstanding.",
        ],
    },
    "home": {
        "notes": [
            "The seven market lines are shown one at a time when a tile is selected; each needs your sign-off (listed below the tiles).",
            "Confirm the apprentice number, which appears twice on this page.",
        ],
        "flags": [
            ("apprentices building local skills", "confirm"),
            ("Local employment, 16 apprentices", "confirm"),
        ],
    },
    "capabilities": {
        "notes": [
            "The introduction and the meta description are drafted; approve them or send corrections.",
        ],
        "flags": [("BMC brings together the trades, workshops and local crews", "draft")],
        "metaFlag": True,
    },
    "capabilities/fabrication": {
        "notes": [
            "The outcome, service list and market badges follow the 2026 statement and need your sign-off.",
            "“NATA-accredited” is kept as you wrote it; tell us which laboratory holds the accreditation.",
        ],
        "flags": [("NATA-accredited", "tender")],
    },
    "capabilities/civil": {
        "notes": [
            "The outcome, service list and market badges follow the 2026 statement and need your sign-off.",
            "Confirm the pour volume and that VESI-trained crews can be claimed for BMC.",
        ],
        "flags": [("continuous pours of up to", "confirm")],
    },
    "capabilities/structural-mechanical-piping": {
        "notes": [
            "The tagline, outcome, service list and market badges are drafted or aligned with the 2026 statement and need your sign-off.",
            "Please confirm the in-service welding line, and that the coatings split (workshop on Fabrication, site on this page) is how you want it published.",
        ],
        "flags": [("Structural steel, mechanical equipment and piping for new builds", "draft")],
    },
    "capabilities/electrical-instrumentation": {
        "notes": [
            "The tagline, outcome, service list and market badges are drafted or aligned with the 2026 statement and need your sign-off.",
            "“Registered electrical contractor” is kept as you wrote it; confirm it stays with BMC's details.",
        ],
        "flags": [
            ("for HV and LV installation, maintenance and testing", "draft"),
            ("Registered electrical contractor, approved", "tender"),
        ],
    },
    "capabilities/high-voltage-plant-services": {
        "notes": [
            "The outcome, service list and market badges follow the 2026 statement and need your sign-off.",
        ],
    },
    "capabilities/testing-commissioning": {
        "notes": [
            "The outcome, service list and market badges follow the 2026 statement and need your sign-off.",
            "“BMC's Testing Group” is kept as you wrote it for the tender writer.",
        ],
        "flags": [("BMC's Testing Group", "tender")],
    },
    "capabilities/access-solutions": {
        "notes": [
            "The outcome, service list and market badges follow the 2026 statement and need your sign-off.",
            "Confirm the IRATA membership 4021/OT belongs to the Monadelphous Group rather than BMC.",
        ],
        "flags": [("IRATA certified rope access", "confirm")],
    },
    "capabilities/plant-equipment-servicing": {
        "notes": [
            "The outcome, service list and market badges follow the 2026 statement and need your sign-off.",
        ],
    },
    "projects": {
        "notes": [
            "Confirm the periods and locations for the two projects added in this round: Sunshine Superhub and Heytesbury.",
        ],
    },
    "community": {
        "notes": [
            "Confirm the apprentice numbers: 16 people and three to four new starters a year.",
        ],
        "flags": [("16 apprentices across the business", "confirm")],
    },
    "how-we-work": {
        "notes": [
            "Name the laboratory that holds the ISO/IEC 17025 accreditation, or confirm the wording stands as written.",
            "The nine golden safety rules, qualifications and audit wording come from your copy; confirm the audit frequency (three to four a year).",
        ],
        "flags": [("ISO/IEC 17025", "confirm")],
    },
    "people": {
        "notes": [
            "The leadership biographies are your copy. Confirm the apprentice numbers in the figures at the top.",
        ],
        "flags": [("New apprentices each year", "confirm")],
    },
    "about": {
        "notes": [
            "The link cards mention “excellent retention”; confirm you are comfortable publishing that.",
        ],
    },
    "careers": {
        "notes": [
            "Confirm the apprentice numbers and the retention wording used twice on this page.",
        ],
        "flags": [
            ("16 apprentices across the business today", "confirm"),
            ("Strong staff retention", "confirm"),
        ],
    },
    "contact": {
        "notes": [
            "The seven one-line accountability summaries are new copy condensed from the biographies; please sign them off.",
            "Confirm the workshop addresses and floor areas, and the contact details.",
            "The BSI mark is flagged under Shared across every page.",
        ],
    },
    "governance": {"notes": []},
    "privacy": {
        "notes": [
            "The policy prints “Last updated: July 2026”; confirm the date suits your records.",
        ],
    },
}

CONFIRM_TABLE: list[tuple[str, str]] = [
    ("Shared pages", "Acknowledgement of Country wording; phone, inboxes, ABN and electrical licence; BSI artwork and certificate number."),
    ("Home", "Apprentice number (16); the seven market lines."),
    ("Capabilities", "Drafted introduction and meta description."),
    ("Access Solutions", "Service list, outcome and markets; IRATA membership 4021/OT."),
    ("Civil", "Service list, outcome and markets; pour volume; VESI-trained crews."),
    ("Electrical & Instrumentation", "Service list, outcome and markets; registered electrical contractor wording."),
    ("Fabrication", "Service list, outcome and markets; NATA-accredited wording and the laboratory."),
    ("High Voltage Plant Services", "Service list, outcome and markets."),
    ("Plant & Equipment Servicing", "Service list, outcome and markets."),
    ("Structural, Mechanical & Piping", "Service list, outcome and markets; in-service welding; coatings split."),
    ("Testing & Commissioning", "Service list, outcome and markets; “BMC's Testing Group”."),
    ("Projects", "Periods and locations for Sunshine Superhub and Heytesbury."),
    ("Community", "Apprentice numbers."),
    ("How We Work", "ISO/IEC 17025 laboratory; audit frequency."),
    ("Our People", "Apprentice numbers."),
    ("Who We Are", "Retention wording in the link cards."),
    ("Careers", "Apprentice numbers; retention wording."),
    ("Contact", "Seven accountability summaries; addresses and contact details."),
    ("Governance", "No open items."),
    ("Privacy Policy", "Last updated date."),
]

# ---------------------------------------------------------------------------
# Palette and styles, taken from the review response report.
# ---------------------------------------------------------------------------

INK = HexColor("#0F172A")
BODY = HexColor("#334155")
MUTED = HexColor("#64748B")
FAINT = HexColor("#94A3B8")
ACCENT = HexColor("#2563EB")
RULE = HexColor("#E2E8F0")
LINE = HexColor("#CBD5E1")
HEAD_BG = HexColor("#F1F5F9")
PANEL_BG = HexColor("#F8FAFC")
AMBER = HexColor("#B45309")

PAGE_W, PAGE_H = 595.28, 841.89
MARGIN = 45.0
COL_W = PAGE_W - 2 * MARGIN


def register_fonts() -> None:
    pdfmetrics.registerFont(TTFont("SDS", str(FONT_DIR / "segoeui.ttf")))
    pdfmetrics.registerFont(TTFont("SDS-Bold", str(FONT_DIR / "segoeuib.ttf")))
    pdfmetrics.registerFont(TTFont("SDS-Semi", str(FONT_DIR / "seguisb.ttf")))
    pdfmetrics.registerFont(TTFont("SDS-Italic", str(FONT_DIR / "segoeuii.ttf")))
    pdfmetrics.registerFontFamily("SDS", normal="SDS", bold="SDS-Bold", italic="SDS-Italic", boldItalic="SDS-Bold")


def esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


S = {
    "section": ParagraphStyle("section", fontName="SDS-Bold", fontSize=15.5, leading=19, textColor=INK, spaceBefore=28, spaceAfter=2, keepWithNext=1),
    "h1": ParagraphStyle("h1", fontName="SDS-Bold", fontSize=12.6, leading=17, textColor=INK, spaceBefore=8, spaceAfter=5, keepWithNext=1),
    "h2": ParagraphStyle("h2", fontName="SDS-Bold", fontSize=11.4, leading=15, textColor=HexColor("#1E293B"), spaceBefore=13, spaceAfter=3, keepWithNext=1),
    "h3": ParagraphStyle("h3", fontName="SDS-Semi", fontSize=10.2, leading=14, textColor=INK, spaceBefore=9, spaceAfter=2, keepWithNext=1),
    "h4": ParagraphStyle("h4", fontName="SDS-Semi", fontSize=10.2, leading=14, textColor=BODY, spaceBefore=7, spaceAfter=2, keepWithNext=1),
    "body": ParagraphStyle("body", fontName="SDS", fontSize=10.2, leading=15.6, textColor=BODY, spaceAfter=6),
    "list": ParagraphStyle("list", fontName="SDS", fontSize=10.2, leading=15.2, textColor=BODY, leftIndent=14, bulletIndent=2, spaceAfter=3),
    "button": ParagraphStyle("button", fontName="SDS-Semi", fontSize=10.0, leading=14.6, textColor=INK, spaceAfter=3),
    "caption": ParagraphStyle("caption", fontName="SDS", fontSize=9.4, leading=13.6, textColor=MUTED, leftIndent=10, spaceAfter=3),
    "note": ParagraphStyle("note", fontName="SDS-Italic", fontSize=9.4, leading=13.6, textColor=MUTED, spaceAfter=4),
    "quote": ParagraphStyle("quote", fontName="SDS-Italic", fontSize=10.0, leading=15.2, textColor=BODY, leftIndent=12, spaceAfter=6),
    "meta_label": ParagraphStyle("meta_label", fontName="SDS-Semi", fontSize=8.6, leading=12, textColor=FAINT),
    "meta_value": ParagraphStyle("meta_value", fontName="SDS", fontSize=9.2, leading=13, textColor=BODY),
    "note_title": ParagraphStyle("note_title", fontName="SDS-Semi", fontSize=8.8, leading=12, textColor=INK, spaceAfter=3),
    "note_item": ParagraphStyle("note_item", fontName="SDS", fontSize=9.2, leading=13.4, textColor=BODY, leftIndent=10, bulletIndent=0, spaceAfter=2),
    "toc": ParagraphStyle("toc0", fontName="SDS", fontSize=10.2, leading=15, textColor=BODY, spaceAfter=1),
    "table_head": ParagraphStyle("table_head", fontName="SDS-Semi", fontSize=8.6, leading=11.5, textColor=INK),
    "table_cell": ParagraphStyle("table_cell", fontName="SDS", fontSize=9.0, leading=12.6, textColor=BODY),
}


def tag(label: str) -> str:
    return f'<font name="SDS-Semi" size="7.8" color="#94A3B8">{label}</font>&nbsp;&nbsp;'


def flagged(text: str, flags: list[tuple[str, str]]) -> str:
    out = esc(text)
    for needle, kind in flags:
        if needle.replace("\n", " ") in text:
            word = FLAG_TEXT[kind]
            colour = "#B45309" if kind in {"draft", "confirm"} else "#2563EB"
            out += f' <font name="SDS-Italic" size="8.4" color="{colour}">— {word}</font>'
            break
    return out


def paragraph_for(text: str, flags: list[tuple[str, str]]) -> str:
    return flagged(text, flags)


# ---------------------------------------------------------------------------
# Build.
# ---------------------------------------------------------------------------

class SectionTitle(Paragraph):
    def __init__(self, text: str, style, level: int = 0):
        super().__init__(esc(text), style)
        self._toc = (level, text)


class TotalPages:
    value = 0


TOTAL = TotalPages()


def draw_body_footer(c: pdfcanvas.Canvas, doc=None) -> None:
    c.setFont("Helvetica", 7.6)
    c.setFillColor(FAINT)
    c.drawString(MARGIN, 36, FOOTER_LEFT)
    if TOTAL.value:
        c.drawRightString(PAGE_W - MARGIN, 36, f"Page {c.getPageNumber()} of {TOTAL.value}")


def draw_cover(c: pdfcanvas.Canvas, doc=None) -> None:
    y = lambda top: PAGE_H - top
    if LOGO.exists():
        w = 262.0
        h = w * (263 / 2548)
        c.drawImage(str(LOGO), 44, y(77), width=w, height=h, mask="auto")
    c.setFillColor(ACCENT)
    c.rect(MARGIN, y(98.25), 60, 3, stroke=0, fill=1)

    c.setFont("SDS-Semi", 9.8)
    c.setFillColor(ACCENT)
    c.drawString(MARGIN, y(240), "Client report")

    c.setFont("SDS-Bold", 33)
    c.setFillColor(INK)
    c.drawString(MARGIN, y(283.5), DOC_TITLE)

    c.setFont("SDS", 15)
    c.setFillColor(MUTED)
    c.drawString(MARGIN, y(315.8), DOC_SUBTITLE)

    rows = [
        ("Prepared for", "BMC, a Monadelphous business"),
        ("Prepared by", "Sentinel Data Solutions"),
        ("Date", ISSUE_DATE),
        ("Pages covered", "19 pages, plus the copy shared by every page"),
        ("Preview", "https://bmc-dev.sentdata.pro"),
    ]
    top = 359.2
    for label, value in rows:
        c.setFont("SDS-Semi", 8.8)
        c.setFillColor(FAINT)
        c.drawString(MARGIN, y(top), label)
        c.setFont("SDS", 10)
        c.setFillColor(INK)
        c.drawString(141.4, y(top + 1.6), value)
        top += 23.7

    c.setStrokeColor(RULE)
    c.setLineWidth(0.5)
    c.line(MARGIN, y(685.25), PAGE_W - MARGIN, y(685.25))

    c.setFont("SDS-Semi", 9)
    c.setFillColor(INK)
    c.drawString(MARGIN, y(707.2), "Clint Ryan")
    c.setFont("SDS", 9)
    c.setFillColor(MUTED)
    c.drawString(MARGIN, y(721.5), "0428 616 598  ·  clint@sentineldatasolutions.com.au")
    c.drawString(MARGIN, y(735.8), "sentineldatasolutions.com.au")


def meta_table(page: dict) -> Table:
    description = esc(page["metaDescription"])
    if page.get("metaFlag"):
        description += f' <font name="SDS-Italic" size="8.4" color="#B45309">— {FLAG_TEXT["draft"]}</font>'
    rows = [
        ["Page address", esc(page["route"])],
        ["Browser title", esc(page["docTitle"])],
    ]
    data = [
        [Paragraph(esc(label), S["meta_label"]), Paragraph(value, S["meta_value"])]
        for label, value in rows
    ]
    data.append([Paragraph("Meta description", S["meta_label"]), Paragraph(description, S["meta_value"])])
    table = Table(data, colWidths=[78, COL_W - 78])
    table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 1.5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5),
            ]
        )
    )
    return table


def notes_panel(notes: list[str]) -> Table:
    inner = [Paragraph("What needs your confirmation", S["note_title"])]
    inner += [Paragraph(esc(note), S["note_item"], bulletText="•") for note in notes]
    table = Table([[inner]], colWidths=[COL_W])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), PANEL_BG),
                ("LINEBEFORE", (0, 0), (0, -1), 2.5, ACCENT),
                ("LEFTPADDING", (0, 0), (-1, -1), 11),
                ("RIGHTPADDING", (0, 0), (-1, -1), 11),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    return table


def market_table(lines: list[list[str]]) -> Table:
    data = [[Paragraph("Market", S["table_head"]), Paragraph("Line shown when the tile is selected", S["table_head"])]]
    data += [[Paragraph(esc(name), S["table_cell"]), Paragraph(esc(line), S["table_cell"])] for name, line in lines]
    table = Table(data, colWidths=[95, COL_W - 95], repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), HEAD_BG),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    for i in range(1, len(data)):
        style.append(("LINEBELOW", (0, i - 1), (-1, i - 1), 0.5, RULE))
    table.setStyle(TableStyle(style))
    return table


def confirm_table() -> Table:
    data = [[Paragraph("Page", S["table_head"]), Paragraph("What needs your confirmation", S["table_head"])]]
    data += [[Paragraph(esc(page), S["table_cell"]), Paragraph(esc(item), S["table_cell"])] for page, item in CONFIRM_TABLE]
    table = Table(data, colWidths=[125, COL_W - 125], repeatRows=1)
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), HEAD_BG),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
    ]
    for i in range(1, len(data)):
        style.append(("LINEBELOW", (0, i - 1), (-1, i - 1), 0.5, RULE))
    table.setStyle(TableStyle(style))
    return table


def looks_metric(text: str) -> bool:
    if len(text) > 9:
        return False
    if text.strip().upper() == "ISO":
        return True
    return bool(re.search(r"\d", text)) and not text.endswith(".")


def content_flowables(page: dict, flags: list[tuple[str, str]]) -> list:
    out = []
    blocks = page["blocks"]

    def caption_paragraph(label: str, text: str, index: int) -> Paragraph:
        previous = blocks[index - 1]["kind"] if index > 0 else None
        prefix = "" if previous in {"img", "figcaption"} else tag(label)
        return Paragraph(prefix + esc(text), S["caption"])

    i = 0
    while i < len(blocks):
        b = blocks[i]
        kind, text = b["kind"], b["text"]
        nxt = blocks[i + 1] if i + 1 < len(blocks) else None

        if kind in {"h1", "h2", "h3", "h4", "h5"}:
            if kind == "h1" and normalized(text).startswith(normalized(page["title"])):
                i += 1
                continue
            out.append(Paragraph(esc(text), S[kind if kind in S else "h4"]))
            i += 1
            continue

        if kind == "img":
            if nxt and nxt["kind"] == "figcaption" and clean(nxt["text"]).lower() == clean(text).lower():
                out.append(caption_paragraph("Caption and alt text", nxt["text"], i + 1))
                i += 2
                continue
            alts = [text]
            j = i + 1
            while j < len(blocks) and blocks[j]["kind"] == "img":
                alts.append(blocks[j]["text"])
                j += 1
            out.append(caption_paragraph("Alt text", " · ".join(alts), i))
            i = j
            continue

        if kind == "figcaption":
            out.append(caption_paragraph("Caption", text, i))
            i += 1
            continue

        if kind == "button":
            labels = [text]
            j = i + 1
            while j < len(blocks) and blocks[j]["kind"] == "button":
                labels.append(blocks[j]["text"])
                j += 1
            if len(labels) == 1:
                out.append(Paragraph(tag("Button") + flagged(text, flags), S["button"]))
            else:
                out.append(Paragraph(tag("Buttons") + " · ".join(esc(label) for label in labels), S["button"]))
            i = j
            continue

        if kind == "note":
            out.append(Paragraph(esc(text), S["note"]))
            i += 1
            continue

        if kind == "li":
            out.append(Paragraph(flagged(text, flags), S["list"], bulletText="•"))
            i += 1
            continue

        if kind == "blockquote":
            out.append(Paragraph("“" + flagged(text, flags) + "”", S["quote"]))
            i += 1
            continue

        if kind == "p" and looks_metric(text) and nxt and nxt["kind"] == "p" and len(nxt["text"]) <= 46 and not nxt["text"].endswith("."):
            out.append(
                Paragraph(
                    f'<font name="SDS-Bold" size="10.6" color="#0F172A">{esc(text)}</font>&nbsp;&nbsp;&nbsp;{esc(nxt["text"])}',
                    S["body"],
                )
            )
            i += 2
            continue

        out.append(Paragraph(flagged(text, flags), S["body"]))
        i += 1

    return out


def build_story(data: list[dict]) -> list:
    story: list = [NextPageTemplate("body"), PageBreak()]

    toc = TableOfContents()
    toc.levelStyles = [S["toc"]]
    toc.dotsMinLevel = 0
    toc.tableStyle = TableStyle(
        [
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ]
    )

    story.append(Paragraph(esc("Contents"), S["section"]))
    story.append(HRFlowable(width="100%", thickness=0.9, color=RULE, spaceBefore=4, spaceAfter=14))
    story.append(toc)
    story.append(PageBreak())

    story.append(SectionTitle("How to use this document", S["section"]))
    story.append(HRFlowable(width="100%", thickness=0.9, color=RULE, spaceBefore=4, spaceAfter=12))
    intro = [
        "This document holds the copy the website publishes, page by page, for proofreading by BMC's tender writer. It is the export promised in our response to your review: the page copy and the capability copy in one file.",
        "The pages follow the site menu, starting with the copy the header and footer repeat everywhere, then Home and Capabilities, then the rest of the Company pages, Projects, Careers and Contact.",
        "For each page you will find its browser title and meta description, then every heading, paragraph, button label, image caption and alt text in the order it appears on the page.",
        "The copy is exactly as published, including the wording kept deliberately for the tender writer. Nothing here is a mock-up or a proposal.",
    ]
    for text in intro:
        story.append(Paragraph(esc(text), S["body"]))

    story.append(Paragraph("What is included", S["h2"]))
    for item in [
        "Headings, body copy and the lines under the figures.",
        "Button and link labels, including the capability statement download.",
        "Image captions and alt text. Where the two are identical, they appear once as “Caption and alt text”.",
        "The browser title and meta description, which search engines read.",
        "The header and footer copy shared by every page, listed once at the start.",
    ]:
        story.append(Paragraph(esc(item), S["list"], bulletText="•"))

    story.append(Paragraph("What is not included", S["h2"]))
    for item in [
        "Design notes and code. The review response covers those.",
        "Photography itself. Captions and alt text name each image so you can match them on the preview.",
    ]:
        story.append(Paragraph(esc(item), S["list"], bulletText="•"))

    story.append(Paragraph("How to read the flags", S["h2"]))
    story.append(
        Paragraph(
            "Some copy is still waiting on you. Those lines carry a short note in the colour shown here, and the pages that still need a decision open with a panel listing what is outstanding.",
            S["body"],
        )
    )
    flags_table = Table(
        [
            [
                Paragraph(f'<font name="SDS-Italic" color="#B45309">drafted, needs your approval</font>', S["table_cell"]),
                Paragraph("We wrote it, or redrafted it, and need you to approve or correct it.", S["table_cell"]),
            ],
            [
                Paragraph(f'<font name="SDS-Italic" color="#B45309">please confirm</font>', S["table_cell"]),
                Paragraph("A fact, figure or claim we cannot verify ourselves.", S["table_cell"]),
            ],
            [
                Paragraph(f'<font name="SDS-Italic" color="#2563EB">keep verbatim for the tender writer</font>', S["table_cell"]),
                Paragraph("Your wording, kept exactly, and not to be edited during proofreading.", S["table_cell"]),
            ],
        ],
        colWidths=[150, COL_W - 150],
    )
    flags_table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LINEBELOW", (0, 0), (-1, -2), 0.5, RULE),
            ]
        )
    )
    story.append(flags_table)

    story.append(Paragraph("Sending corrections back", S["h2"]))
    story.append(
        Paragraph(
            "This is a PDF, so it cannot hold tracked changes. Mark it up, or send your corrections by page and section, and we will apply them. If you would rather edit in Word with Track Changes on, ask us for the same file as a Word document.",
            S["body"],
        )
    )
    story.append(
        Paragraph(
            f"The copy was read from the published preview build of {ISSUE_DATE} (site version {VERSION}), so it reflects the site as it stands today.",
            S["note"],
        )
    )

    story.append(PageBreak())
    story.append(SectionTitle("What needs your confirmation", S["section"]))
    story.append(HRFlowable(width="100%", thickness=0.9, color=RULE, spaceBefore=4, spaceAfter=12))
    story.append(
        Paragraph(
            "The list below gathers every open item in this document. The same items appear again, in place, on the page they belong to.",
            S["body"],
        )
    )
    story.append(confirm_table())

    for page in data:
        story.append(CondPageBreak(260))
        title = page["title"]
        header = [
            SectionTitle(title, S["section"]),
            HRFlowable(width="100%", thickness=0.9, color=RULE, spaceBefore=4, spaceAfter=10),
        ]
        if page.get("docTitle"):
            header.append(meta_table(page))
        notes = page.get("notes") or []
        if notes:
            header.append(Spacer(1, 12))
            header.append(notes_panel(notes))
        header.append(Spacer(1, 10))

        flags = page.get("flags") or []
        content = content_flowables(page, flags)

        if page["key"] == "home":
            content.append(Spacer(1, 6))
            content.append(Paragraph("The seven market lines", S["h3"]))
            content.append(
                Paragraph(
                    "The home page shows one line under the market tiles, depending on which tile is selected. All seven are published copy.",
                    S["note"],
                )
            )
            content.append(market_table(market_lines()))

        story.append(KeepTogether(header + content[:2]))
        story.extend(content[2:])

    return story


class CopyDoc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        toc = getattr(flowable, "_toc", None)
        if not toc:
            return
        level, text = toc
        key = f"sec{self.seq.nextf('section')}"
        self.canv.bookmarkPage(key)
        self.canv.addOutlineEntry(re.sub("<[^>]+>", "", text), key, level, 0)
        self.notify("TOCEntry", (level, text, self.page, key))


def make_doc(path: Path) -> CopyDoc:
    doc = CopyDoc(
        str(path),
        pagesize=A4,
        leftMargin=MARGIN,
        rightMargin=MARGIN,
        topMargin=52,
        bottomMargin=64,
        title=f"{DOC_TITLE} - {DOC_SUBTITLE}",
        author="Clint Ryan, Sentinel Data Solutions",
        subject=f"Website copy for proofreading, {ISSUE_DATE}",
        creator="Sentinel Data Solutions",
    )
    doc.addPageTemplates(
        [
            PageTemplate(id="cover", frames=[Frame(MARGIN, PAGE_H - 100, COL_W, 1)], onPage=draw_cover),
            PageTemplate(
                id="body",
                frames=[Frame(MARGIN, 64, COL_W, PAGE_H - 52 - 64)],
                onPage=draw_body_footer,
            ),
        ]
    )
    return doc


def render_pdf(path: Path) -> None:
    register_fonts()
    path.parent.mkdir(parents=True, exist_ok=True)

    data = [page_data(*page) for page in PAGES]
    data.insert(
        0,
        {
            "key": "shared",
            "route": "shared",
            "title": "Shared across every page",
            "docTitle": "",
            "metaDescription": "",
            "blocks": shared_data(),
        },
    )
    for page in data:
        page.update(NOTES.get(page["key"], {"notes": []}))

    # First pass: paginate so the footer can carry the page total.
    probe = path.with_name(path.stem + ".probe.pdf")
    doc = make_doc(probe)
    doc.multiBuild(build_story(data))
    TOTAL.value = doc.page

    doc = make_doc(path)
    doc.multiBuild(build_story(data))
    probe.unlink(missing_ok=True)
    print(f"wrote {path} ({dt.date.today().isoformat()}, {TOTAL.value} pages)")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dump", type=Path, help="write the extracted blocks as JSON")
    parser.add_argument("--pdf", type=Path, help="write the proofreading PDF")
    args = parser.parse_args()

    if args.dump:
        data = [page_data(*page) for page in PAGES]
        data.insert(0, {"route": "shared", "title": "Shared across every page", "docTitle": "", "metaDescription": "", "blocks": shared_data()})
        args.dump.write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"wrote {args.dump} ({sum(len(p['blocks']) for p in data)} blocks)")

    if args.pdf:
        render_pdf(args.pdf)


if __name__ == "__main__":
    main()
