"""Add the palette sheet to the client PDF reports.

The sheet itself is ``.docs/brand/palette-sheet.html``. It is printed to a single
A4 page with a headless browser, then appended to each report as its last page.
Every footer in the report is renumbered so the page count still adds up, and the
new page takes the same running footer as the pages before it.

Re-running the script is safe: a report that already ends with the sheet is left
alone.

Usage:
    python .docs/scripts/add_palette_sheet.py .docs/client/*.pdf
"""

from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
SHEET_HTML = ROOT / ".docs" / "brand" / "palette-sheet.html"
FOOTER_COLOUR = (148 / 255, 163 / 255, 184 / 255)
FOOTER_FONT = "helv"
FOOTER_SIZE = 7.6
FOOTER_BASELINE = 815.9
FOOTER_RIGHT = 550.3
FOOTER_LEFT = 45.0
SHEET_TITLE = "The palette"

BROWSERS = [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
]


def find_browser() -> Path:
    for candidate in BROWSERS:
        if candidate.exists():
            return candidate
    raise SystemExit("no Edge or Chrome found to print the palette sheet")


def render_sheet(destination: Path) -> Path:
    subprocess.run(
        [
            str(find_browser()),
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            f"--print-to-pdf={destination}",
            SHEET_HTML.as_uri(),
        ],
        check=True,
        capture_output=True,
    )
    # The headless browser can hand back before the file has been flushed.
    for _ in range(60):
        if destination.exists() and destination.stat().st_size:
            break
        time.sleep(0.25)
    page = pymupdf.open(destination)
    if page.page_count != 1:
        raise SystemExit(f"palette sheet printed {page.page_count} pages, expected 1")
    page.close()
    return destination


def footer_text(page: pymupdf.Page) -> str | None:
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            text = "".join(span["text"] for span in line["spans"]).strip()
            if text.startswith("Sentinel Data Solutions  \u00b7"):
                return text
    return None


def has_sheet(doc: pymupdf.Document) -> bool:
    return SHEET_TITLE in doc[doc.page_count - 1].get_text()


def renumber(page: pymupdf.Page, number: int, total: int, old_total: int) -> None:
    """Redraw one page's running footer for the new page count."""
    label = f"Page {number} of {old_total}"
    hits = page.search_for(label)
    if not hits:
        return
    page.add_redact_annot(hits[0] + (-1, -1, 1, 1), fill=(1, 1, 1))
    page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)
    new_label = f"Page {number} of {total}"
    width = pymupdf.get_text_length(new_label, fontname=FOOTER_FONT, fontsize=FOOTER_SIZE)
    page.insert_text(
        (FOOTER_RIGHT - width, FOOTER_BASELINE),
        new_label,
        fontname=FOOTER_FONT,
        fontsize=FOOTER_SIZE,
        color=FOOTER_COLOUR,
    )


def add_sheet(pdf: Path, sheet: Path) -> str:
    doc = pymupdf.open(pdf)
    if has_sheet(doc):
        doc.close()
        return f"{pdf.name}: already has the sheet, skipped"

    old_total = doc.page_count
    new_total = old_total + 1
    running = footer_text(doc[old_total - 1]) or ""

    for index in range(old_total):
        renumber(doc[index], index + 1, new_total, old_total)

    sheet_doc = pymupdf.open(sheet)
    doc.insert_pdf(sheet_doc)
    sheet_doc.close()

    last = doc[new_total - 1]
    if running:
        last.insert_text(
            (FOOTER_LEFT, FOOTER_BASELINE),
            running,
            fontname=FOOTER_FONT,
            fontsize=FOOTER_SIZE,
            color=FOOTER_COLOUR,
        )
    label = f"Page {new_total} of {new_total}"
    width = pymupdf.get_text_length(label, fontname=FOOTER_FONT, fontsize=FOOTER_SIZE)
    last.insert_text(
        (FOOTER_RIGHT - width, FOOTER_BASELINE),
        label,
        fontname=FOOTER_FONT,
        fontsize=FOOTER_SIZE,
        color=FOOTER_COLOUR,
    )

    metadata = dict(doc.metadata)
    doc.set_metadata(metadata)
    tmp = pdf.with_name(pdf.stem + ".tmp.pdf")
    doc.save(tmp, garbage=4, deflate=True)
    doc.close()
    shutil.move(tmp, pdf)
    return f"{pdf.name}: {old_total} -> {new_total} pages"


def main(paths: list[str]) -> None:
    if not paths:
        raise SystemExit("name at least one PDF")
    # A stable folder rather than a TemporaryDirectory: the headless browser
    # declines to write its PDF into a randomly named temp directory.
    workdir = Path(tempfile.gettempdir()) / "bmc-palette-sheet"
    workdir.mkdir(parents=True, exist_ok=True)
    sheet = render_sheet(workdir / "palette-sheet.pdf")
    for name in paths:
        print(add_sheet(Path(name), sheet))


if __name__ == "__main__":
    main(sys.argv[1:])
