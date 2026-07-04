from __future__ import annotations

import csv
import hashlib
import os
import re
import shutil
import zipfile
from collections import defaultdict
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageOps, ImageDraw


ROOT = Path(".data")
OUTPUT_ROOT = Path("asset-review")
ORG_ROOT = OUTPUT_ROOT / "website-ready-assets"
CONTACT_ROOT = OUTPUT_ROOT / "contact-sheets"
INDEX_CSV = OUTPUT_ROOT / "bmc-group-asset-master-index.csv"
RENAME_CSV = OUTPUT_ROOT / "bmc-group-rename-mapping.csv"
BEST_IMAGES_MD = OUTPUT_ROOT / "website-ready-image-list.md"
NEEDS_REVIEW_MD = OUTPUT_ROOT / "needs-review-list.md"
DUPLICATES_MD = OUTPUT_ROOT / "duplicate-and-low-quality-list.md"
FOLDER_STRUCTURE_MD = OUTPUT_ROOT / "folder-structure-recommendation.md"
SUMMARY_MD = OUTPUT_ROOT / "review-summary.md"
DOC_REVIEW_MD = OUTPUT_ROOT / "document-review.md"
LOGO_REVIEW_MD = OUTPUT_ROOT / "logo-review.md"
WEBP_RECOMMENDATIONS_MD = OUTPUT_ROOT / "webp-conversion-recommendations.md"

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".tif", ".tiff", ".avif"}
VECTOR_EXTS = {".svg", ".eps"}
DOC_EXTS = {".pdf", ".doc", ".docx", ".xls", ".xlsx", ".txt"}

IMAGE_OVERRIDES = {
    "images_civil_capability/20250919_081707.jpg": {
        "name": "bmc-group-civil-excavator-site-works-victoria.jpg",
        "desc": "Excavator working on a civil construction site under blue sky conditions.",
        "alt": "Excavator working on a BMC Group civil construction site in Victoria",
        "use": "civil service page image",
    },
    "images_civil_capability/20251002_091528.jpg": {
        "name": "bmc-group-civil-pipeline-installation-victoria.jpg",
        "desc": "Excavator positioning large pipeline sections within an open trench.",
        "alt": "Excavator installing pipeline infrastructure on a BMC Group civil project",
        "use": "civil service page hero image",
    },
    "images_civil_capability/img_0242.jpg": {
        "name": "bmc-group-civil-concrete-pour-at-dusk.jpg",
        "desc": "Concrete works taking place at dusk on a large civil or industrial slab project.",
        "alt": "BMC Group crew delivering concrete works on a major project at dusk",
        "use": "homepage hero or civil service page image",
    },
    "images_civil_capability/img_3903.jpg": {
        "name": "bmc-group-civil-crane-lift-rural-project.jpg",
        "desc": "Large crane operating over a rural project site with open landscape background.",
        "alt": "Crane lift in progress on a BMC Group rural civil project",
        "use": "project gallery image",
    },
    "images_civil_capability/jimblebar civil _253.jpg": {
        "name": "bmc-group-civil-reinforcement-concrete-works.jpg",
        "desc": "Workers installing reinforcement and preparing concrete works on a civil site.",
        "alt": "BMC Group workers preparing reinforced concrete works on site",
        "use": "civil service page image",
    },
    "images_civil_capability/meg tank bund floor 7052020 (3).jpg": {
        "name": "bmc-group-civil-tank-bund-construction.jpg",
        "desc": "Crew working on tank bund floor construction with reinforcement and plant nearby.",
        "alt": "Tank bund floor construction delivered by BMC Group",
        "use": "project gallery image",
    },
    "images_civil_capability/road crew in action (2).jpg": {
        "name": "bmc-group-civil-road-crew-in-action.jpg",
        "desc": "Road crew and heavy rollers working along a formed earthworks corridor.",
        "alt": "BMC Group road crew and plant in action on a civil project",
        "use": "civil service page image",
    },
    "images_elec_capability/20260417_164034.jpg": {
        "name": "bmc-group-electrical-powerline-upgrade-victoria.jpg",
        "desc": "Elevated line work being carried out on utility poles and electrical distribution infrastructure.",
        "alt": "BMC Group technicians completing an electrical powerline upgrade",
        "use": "electrical service page image",
    },
    "images_elec_capability/20260501_145308.jpg": {
        "name": "bmc-group-electrical-substation-line-work.jpg",
        "desc": "Cranes and elevated work platforms operating within a substation at sunset.",
        "alt": "Substation line work being completed by BMC Group technicians",
        "use": "homepage hero or electrical service page hero image",
    },
    "images_elec_capability/basslink - tx testing.jpg": {
        "name": "bmc-group-electrical-transformer-testing.jpg",
        "desc": "Testing activities being performed on transformer or high-voltage substation equipment.",
        "alt": "BMC Group performing transformer testing on electrical infrastructure",
        "use": "electrical service page image",
    },
    "images_elec_capability/switchboards.png": {
        "name": "bmc-group-electrical-switchboard-installation.png",
        "desc": "Industrial switchboards and electrical control equipment prepared for service work.",
        "alt": "Industrial switchboard installation and maintenance by BMC Group",
        "use": "electrical service page image",
    },
    "images_elec_capability/ywps - arc flash upgrade 01.jpg": {
        "name": "bmc-group-electrical-arc-flash-upgrade.jpg",
        "desc": "Electrical infrastructure upgrade associated with arc flash mitigation works.",
        "alt": "BMC Group delivering an arc flash upgrade project",
        "use": "project gallery image",
    },
    "images_elec_capability/ywps - insulator bushing testing.jpg": {
        "name": "bmc-group-electrical-insulator-bushing-testing.jpg",
        "desc": "Specialist testing of insulator bushing equipment on electrical infrastructure.",
        "alt": "Insulator bushing testing carried out by BMC Group",
        "use": "electrical service page image",
    },
    "images_fleet_service_capability/20220519_153129 plant & equipment.jpg": {
        "name": "bmc-group-plant-and-equipment-fleet.jpg",
        "desc": "BMC Group plant and equipment presented as part of the operating fleet.",
        "alt": "BMC Group plant and equipment fleet",
        "use": "equipment page hero image",
    },
    "images_general/20160513dt_0617v1.jpg": {
        "name": "bmc-group-team-on-industrial-site.jpg",
        "desc": "Two workers standing within a large industrial structure or facility.",
        "alt": "BMC Group team members on an industrial project site",
        "use": "about page image",
    },
    "images_general/image (2).jpg": {
        "name": "bmc-group-team-site-walkthrough.jpg",
        "desc": "Team members walking through a site compound or modular infrastructure area.",
        "alt": "BMC Group team members during a site walkthrough",
        "use": "about page image",
    },
    "images_general/img_1560_ret.jpg": {
        "name": "bmc-group-team-overlooking-industrial-facility.jpg",
        "desc": "Workers overlooking a major industrial or processing facility from an elevated platform.",
        "alt": "BMC Group personnel overlooking an industrial facility",
        "use": "about page image",
    },
    "images_general/img_5401.jpg": {
        "name": "bmc-group-industrial-pipework-facility.jpg",
        "desc": "Large industrial pipework assembly inside a workshop or processing environment.",
        "alt": "Industrial pipework and mechanical equipment prepared by BMC Group",
        "use": "mechanical service page image",
    },
    "images_general/img_9750 (1).jpg": {
        "name": "bmc-group-team-group-photo.jpg",
        "desc": "Large BMC Group team photo taken in front of electrical infrastructure.",
        "alt": "BMC Group team photo at a project site",
        "use": "about page or careers page image",
    },
    "images_locations/bmc version aus map.png": {
        "name": "bmc-group-operating-locations-australia.png",
        "desc": "Map graphic showing BMC Group operating locations across Australia.",
        "alt": "Map of BMC Group operating locations across Australia",
        "use": "contact page or locations page graphic",
    },
    "images_locations/elec_workshop_branch_office.png": {
        "name": "bmc-group-electrical-workshop-and-branch-office.png",
        "desc": "Exterior view of a BMC Group workshop and branch office facility.",
        "alt": "BMC Group electrical workshop and branch office",
        "use": "locations page image",
    },
    "images_locations/fab_mech_workshop.jpg": {
        "name": "bmc-group-fabrication-and-mechanical-workshop.jpg",
        "desc": "Exterior view of a BMC Group fabrication and mechanical workshop.",
        "alt": "BMC Group fabrication and mechanical workshop",
        "use": "locations page image",
    },
    "images_locations/machining_fitting_workshop.jpg": {
        "name": "bmc-group-machining-and-fitting-workshop.jpg",
        "desc": "Exterior image of the BMC Group machining and fitting workshop.",
        "alt": "BMC Group machining and fitting workshop",
        "use": "locations page image",
    },
    "images_mech_capability/20140212ar_1118v1.jpg": {
        "name": "bmc-group-mechanical-welding-sparks-close-up.jpg",
        "desc": "Close-up welding image with heavy sparks in a mechanical or fabrication setting.",
        "alt": "BMC Group welding and fabrication work in progress",
        "use": "mechanical service page hero image",
    },
    "images_mech_capability/20251001_160259.jpg": {
        "name": "bmc-group-mechanical-pipe-installation-overhead-view.jpg",
        "desc": "Workers installing or servicing a large pipe section from an overhead work position.",
        "alt": "BMC Group crew carrying out mechanical pipe installation work",
        "use": "mechanical service page image",
    },
    "images_mech_capability/img_0432.jpg": {
        "name": "bmc-group-mechanical-workshop-interior.jpg",
        "desc": "Interior of a large workshop with overhead gantry cranes and fabrication bays.",
        "alt": "Interior of a BMC Group mechanical workshop",
        "use": "locations page or mechanical page image",
    },
    "images_mech_capability/img_6059.jpg": {
        "name": "bmc-group-mechanical-pipe-fabrication.jpg",
        "desc": "Worker grinding or finishing large pipework during fabrication.",
        "alt": "BMC Group pipe fabrication work in progress",
        "use": "mechanical service page image",
    },
    "images_mech_capability/webster street_13112025_apa works-9.jpg": {
        "name": "bmc-group-mechanical-webster-street-apa-works.jpg",
        "desc": "Project scene associated with APA works at Webster Street.",
        "alt": "BMC Group APA works project at Webster Street",
        "use": "project gallery image",
    },
    "images_our_difference/210411_monadelphous_072-ret.jpg": {
        "name": "bmc-group-team-members-on-site.jpg",
        "desc": "Two team members in PPE standing together at an industrial site.",
        "alt": "BMC Group team members on site",
        "use": "about page hero image",
    },
    "images_our_difference/monadelphous-readyaimmedia-276_ret.jpg": {
        "name": "bmc-group-team-walking-on-site.jpg",
        "desc": "Three workers walking across an active site in PPE.",
        "alt": "BMC Group team members walking across a project site",
        "use": "about page image",
    },
    "images_our_experience/10_fulham_solar_farm.avif": {
        "name": "bmc-group-project-fulham-solar-farm.avif",
        "desc": "Aerial-style view of a solar farm project with extensive panel arrays.",
        "alt": "Fulham Solar Farm project supported by BMC Group",
        "use": "projects page hero image",
    },
    "images_our_experience/11_webster_st.jpg": {
        "name": "bmc-group-project-webster-street-apa-works.jpg",
        "desc": "Project activity at Webster Street involving pipework and site labour.",
        "alt": "BMC Group Webster Street APA works project",
        "use": "projects page image",
    },
    "images_our_experience/12_roma_power_station.jpg": {
        "name": "bmc-group-project-roma-power-station.jpg",
        "desc": "Technicians working on complex power station equipment and control systems.",
        "alt": "BMC Group personnel at Roma Power Station",
        "use": "projects page image",
    },
    "images_our_experience/1_loy_yang_a_elec_services.jpg": {
        "name": "bmc-group-project-loy-yang-a-electrical-services.jpg",
        "desc": "Electrical service work taking place inside an industrial plant setting.",
        "alt": "BMC Group electrical services at Loy Yang A",
        "use": "projects page image",
    },
    "images_our_experience/4_valley power_mech_elec.jpg": {
        "name": "bmc-group-project-valley-power-mechanical-electrical.jpg",
        "desc": "Large industrial energy infrastructure associated with mechanical and electrical work.",
        "alt": "BMC Group mechanical and electrical works at Valley Power",
        "use": "projects page image",
    },
    "images_our_experience/7_iona_gas_plant.jpg": {
        "name": "bmc-group-project-iona-gas-plant.jpg",
        "desc": "Gas plant infrastructure and elevated work platforms at an industrial site.",
        "alt": "BMC Group works at the Iona Gas Plant",
        "use": "projects page image",
    },
    "images_our_experience/9_wooreen_bess.jpg": {
        "name": "bmc-group-project-wooreen-bess.jpg",
        "desc": "Battery energy storage system infrastructure and cabins on a project site.",
        "alt": "BMC Group works at the Wooreen battery energy storage site",
        "use": "projects page image",
    },
}


@dataclass
class AssetRecord:
    original_file_name: str
    new_file_name: str
    current_folder: str
    proposed_folder: str
    file_type: str
    asset_category: str
    image_description: str
    suggested_alt_text: str
    suggested_website_use: str
    seo_filename_reason: str
    quality_rating: str
    duplicate_status: str
    action_required: str
    notes: str
    full_path: str
    webp_recommendation: str = ""
    webp_file_name: str = ""
    width: str = ""
    height: str = ""
    size_bytes: int = 0


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def slugify(text: str) -> str:
    text = text.lower()
    text = text.replace("&", " and ")
    text = re.sub(r"\b(img|dsc|pxl|image|picture|photo|ret|bw|rgb|cmyk|copy|final|new)\b", " ", text)
    text = re.sub(r"\d{6,}", " ", text)
    text = re.sub(r"[_()]+", " ", text)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    text = re.sub(r"-{2,}", "-", text).strip("-")
    return text


def sentence(text: str) -> str:
    text = re.sub(r"[-_]+", " ", text).strip()
    text = re.sub(r"\s+", " ", text)
    return text[:1].upper() + text[1:] if text else ""


def read_docx_text(path: Path) -> str:
    try:
        with zipfile.ZipFile(path) as zf:
            data = zf.read("word/document.xml").decode("utf-8", errors="ignore")
        text = re.sub(r"<[^>]+>", " ", data)
        text = re.sub(r"\s+", " ", text).strip()
        return text[:500]
    except Exception:
        return ""


def infer_category(rel_folder: str, suffix: str) -> tuple[str, str]:
    name = rel_folder.lower()
    if "logos_bmc" in name:
        return "Logos", "assets/brand/logos"
    if "logos_customers" in name:
        return "Brand assets", "assets/brand/customer-logos"
    if "logos_monadelphous" in name:
        return "Brand assets", "assets/brand/partner-logos"
    if "icons_values" in name:
        return "Brand assets", "assets/brand/icons"
    if "images_people" in name or "who_we_are" in name:
        return "Team or people images", "assets/images/team"
    if "our_difference" in name:
        return "General images", "assets/images/general"
    if "our_experience" in name:
        return "Project images", "assets/images/projects"
    if "civil_capability" in name:
        return "Service images", "assets/images/services/civil"
    if "elec_capability" in name:
        return "Service images", "assets/images/services/electrical"
    if "fleet_service_capability" in name:
        return "Equipment images", "assets/images/equipment"
    if "mech_capability" in name:
        return "Service images", "assets/images/services/mechanical"
    if "locations" in name:
        return "General images", "assets/images/locations"
    if "general" in name:
        return "General images", "assets/images/general"
    if suffix == ".pdf":
        if "capability statement" in name:
            return "Reports", "assets/documents/reports"
        return "PDFs", "assets/documents/pdf"
    if suffix in {".doc", ".docx"}:
        return "Documents", "assets/documents/word"
    if suffix in {".xls", ".xlsx"}:
        return "Documents", "assets/documents/excel"
    if suffix == ".txt":
        return "Admin or reference material", "assets/documents/reference"
    return "Unknown or needs review", "assets/needs-review"


def guess_logo_variant(name: str) -> tuple[str, str, str]:
    lower = name.lower()
    if "white" in lower:
        return "Light/white logo variant", "Logo for dark backgrounds", "Use on dark footer or dark hero overlays"
    if "colour" in lower or "color" in lower:
        return "Primary colour logo", "BMC Group logo", "Use in site header, default brand applications, and social previews"
    if "mono" in lower:
        return "Monochrome logo", "Monochrome logo", "Use when colour is not suitable"
    if "vertical" in lower:
        return "Vertical logo lockup", "Vertical logo", "Use in constrained stacked layouts or print"
    if "horizontal" in lower:
        return "Horizontal logo lockup", "Horizontal logo", "Use in headers and horizontal placements"
    return "Logo asset", "Logo asset", "Needs review before website use"


def quality_from_dims(width: int | None, height: int | None) -> tuple[str, str]:
    if not width or not height:
        return "Needs Review", "Dimensions unavailable"
    if width >= 1800 and height >= 1200:
        return "High", ""
    if width >= 1200 and height >= 800:
        return "Medium", ""
    return "Low", "Low resolution for modern website use"


def infer_image_details(path: Path, rel_folder: str, width: int | None, height: int | None) -> tuple[str, str, str, str, str]:
    base = path.stem
    lower = f"{rel_folder} {base}".lower()
    rel_key = str(Path(rel_folder) / path.name).replace("\\", "/").lower()
    quality, q_note = quality_from_dims(width, height)
    use = "Not recommended"
    override = IMAGE_OVERRIDES.get(rel_key)
    if override:
        desc = override["desc"]
        alt = override["alt"]
        use = override["use"]
        reason = "Filename is tailored to the visible subject, service context, and likely website placement"
        if q_note:
            desc = f"{desc} {q_note}"
        return desc, alt, use, reason, quality
    if "logo" in lower:
        return ("Logo graphic", "BMC Group logo", "logo", "Logo filenames should stay close to the brand asset purpose", quality)
    if "map" in lower:
        return ("Map showing BMC Group operating locations in Australia", "Map of BMC Group operating locations", "locations page or contact page", "Filename reflects the location map content", quality)
    desc = ""
    if "civil" in lower or "road" in lower or "bund" in lower or "tank" in lower:
        desc = "Likely civil construction, roadworks, or site infrastructure activity"
        use = "service page image or project gallery"
    elif "elec" in lower or "switchboard" in lower or "bushing" in lower or "arc flash" in lower or "testing" in lower:
        desc = "Likely electrical infrastructure, testing, or technician work"
        use = "service page image or project gallery"
    elif "mech" in lower or "workshop" in lower or "welding" in lower or "gas" in lower:
        desc = "Likely mechanical workshop, fabrication, or gas infrastructure work"
        use = "service page image or project gallery"
    elif "fleet" in lower or "equipment" in lower or "truck" in lower or "plant" in lower:
        desc = "Likely fleet, plant, or equipment asset"
        use = "equipment page image or supporting gallery"
    elif "people" in lower or "difference" in lower or "who we are" in lower:
        desc = "Likely team members, workplace culture, or people-focused scene"
        use = "about page image or culture section"
    elif "experience" in lower or re.match(r"^\d+_", base.lower()):
        desc = "Project or experience image tied to a named client site or job"
        use = "project gallery or case study image"
    elif "adobestock" in lower:
        desc = "Stock image requiring licence verification before public use"
        use = "needs licence review"
        quality = "Needs Review"
    elif "location" in lower or "internal" in lower or "office" in lower or "workshop" in lower:
        desc = "Facility, office, or workshop location image"
        use = "locations page or facilities section"
    else:
        desc = "Image content is not clear from the filename and needs visual confirmation"
        use = "needs review"
        quality = "Needs Review"

    alt = sentence(desc)
    reason = "Filename uses BMC Group context plus the most likely subject for clearer website and search relevance"
    if q_note:
        desc = f"{desc}. {q_note}"
    return desc, alt, use, reason, quality


def propose_filename(path: Path, rel_folder: str, category: str) -> str:
    ext = path.suffix.lower()
    name = path.stem
    lower = f"{rel_folder} {name}".lower()
    rel_key = str(Path(rel_folder) / path.name).replace("\\", "/").lower()

    override = IMAGE_OVERRIDES.get(rel_key)
    if override:
        return override["name"]

    if category == "Logos":
        if "white" in lower:
            return f"bmc-group-logo-white{ext}"
        if "colour" in lower or "color" in lower:
            return f"bmc-group-logo-primary{ext}"
        return path.name

    if "logos_customers" in rel_folder.lower():
        core = slugify(name)
        return f"customer-logo-{core}{ext}" if core else path.name.lower()

    if "logos_monadelphous" in rel_folder.lower():
        core = slugify(name)
        return f"monadelphous-{core}{ext}" if core else path.name.lower()

    if "icons_values" in rel_folder.lower():
        core = slugify(name)
        return f"bmc-group-value-icon-{core}{ext}" if core else path.name.lower()

    prefix = "bmc-group"
    if "civil_capability" in rel_folder.lower():
        prefix += "-civil"
    elif "elec_capability" in rel_folder.lower():
        prefix += "-electrical"
    elif "mech_capability" in rel_folder.lower():
        prefix += "-mechanical"
    elif "fleet_service_capability" in rel_folder.lower():
        prefix += "-equipment"
    elif "people" in rel_folder.lower() or "who_we_are" in rel_folder.lower():
        prefix += "-team"
    elif "experience" in rel_folder.lower():
        prefix += "-project"
    elif "locations" in rel_folder.lower():
        prefix += "-location"
    else:
        prefix += "-general"

    core = slugify(name)
    if not core:
        core = "image"
    if core.startswith(prefix.replace("bmc-group-", "")):
        return f"bmc-group-{core}{ext}"
    return f"{prefix}-{core}{ext}"


def safe_name(name: str, used: set[str]) -> str:
    stem = Path(name).stem
    ext = Path(name).suffix
    candidate = name.lower()
    i = 2
    while candidate in used:
        candidate = f"{stem}-{i}{ext}".lower()
        i += 1
    used.add(candidate)
    return candidate


def build_contact_sheet(folder: Path, images: list[Path], output: Path) -> None:
    thumbs = []
    size = (240, 180)
    for img_path in images[:12]:
        try:
            with Image.open(img_path) as im:
                im = ImageOps.exif_transpose(im.convert("RGB"))
                im.thumbnail(size)
                canvas = Image.new("RGB", size, "white")
                x = (size[0] - im.width) // 2
                y = (size[1] - im.height) // 2
                canvas.paste(im, (x, y))
                draw = ImageDraw.Draw(canvas)
                label = img_path.name[:28]
                draw.rectangle((0, size[1] - 26, size[0], size[1]), fill=(255, 255, 255))
                draw.text((6, size[1] - 20), label, fill=(0, 0, 0))
                thumbs.append(canvas)
        except Exception:
            continue
    if not thumbs:
        return
    cols = 3
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * size[0], rows * size[1]), "#dddddd")
    for idx, thumb in enumerate(thumbs):
        x = (idx % cols) * size[0]
        y = (idx // cols) * size[1]
        sheet.paste(thumb, (x, y))
    output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output, quality=90)


def should_create_webp(file_type: str, category: str, suffix: str, action: str) -> tuple[bool, str]:
    if file_type != "Image":
        return False, ""
    if suffix == ".webp":
        return False, "Already WebP"
    if suffix not in IMAGE_EXTS:
        return False, ""
    if action == "Archive duplicate":
        return False, "Skip duplicate"
    if category in {"Logos", "Brand assets"}:
        return False, "Keep original brand format"
    return True, "Convert to WebP for website delivery"


def export_webp(source: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
            im = im.convert("RGBA")
        else:
            im = im.convert("RGB")
        im.save(dest, format="WEBP", quality=82, method=6)


def main() -> None:
    OUTPUT_ROOT.mkdir(exist_ok=True)
    ORG_ROOT.mkdir(exist_ok=True)
    CONTACT_ROOT.mkdir(exist_ok=True)

    paths = sorted([p for p in ROOT.rglob("*") if p.is_file()])
    hashes = defaultdict(list)
    folder_images = defaultdict(list)
    raw = []

    for path in paths:
        rel = path.relative_to(ROOT)
        rel_folder = str(rel.parent).replace("\\", "/")
        suffix = path.suffix.lower()
        file_type = "Other"
        width = None
        height = None
        if suffix in IMAGE_EXTS:
            file_type = "Image"
            try:
                with Image.open(path) as im:
                    width, height = im.size
            except Exception:
                pass
            folder_images[rel_folder].append(path)
        elif suffix in VECTOR_EXTS:
            file_type = "Vector"
        elif suffix in DOC_EXTS:
            file_type = "Document"

        h = sha256(path)
        hashes[h].append(path)
        raw.append((path, rel, rel_folder, suffix, file_type, width, height, h))

    exact_dup_map = {}
    for same_hash in hashes.values():
        if len(same_hash) > 1:
            canonical = sorted(same_hash)[0]
            for dup in same_hash:
                exact_dup_map[dup] = canonical

    used_names = set()
    records: list[AssetRecord] = []
    website_ready: defaultdict[str, list[str]] = defaultdict(list)
    needs_review: list[str] = []
    duplicate_lines: list[str] = []
    doc_review_lines: list[str] = []
    logo_review_lines: list[str] = []
    webp_lines: list[str] = []

    for folder, images in folder_images.items():
        build_contact_sheet(Path(folder), images, CONTACT_ROOT / f"{slugify(folder) or 'root'}.jpg")

    for path, rel, rel_folder, suffix, file_type, width, height, h in raw:
        category, proposed_folder = infer_category(rel_folder, suffix)
        original_name = path.name
        new_name = original_name
        image_description = ""
        alt = ""
        website_use = "archive"
        reason = "Preserve original name until purpose is clear"
        quality = "Needs Review"
        notes = ""
        action = "Review"
        duplicate_status = "Unique"
        webp_recommendation = ""
        webp_file_name = ""

        if path in exact_dup_map and exact_dup_map[path] != path:
            duplicate_status = f"Exact duplicate of {exact_dup_map[path].name}"
            notes = "Keep one master copy and archive the duplicate"

        if file_type == "Image":
            new_name = safe_name(propose_filename(path, rel_folder, category), used_names)
            image_description, alt, website_use, reason, quality = infer_image_details(path, rel_folder, width, height)
            action = "Copy and rename"
            if category == "General images" and quality == "Needs Review":
                proposed_folder = "assets/needs-review"
                action = "Needs visual review"
            if duplicate_status != "Unique":
                action = "Archive duplicate"
        elif file_type == "Vector" or category == "Logos" or "logos_" in rel_folder.lower():
            new_name = safe_name(propose_filename(path, rel_folder, category), used_names)
            desc, alt_text, use = guess_logo_variant(original_name)
            image_description = desc
            alt = alt_text
            website_use = use
            quality = "High" if suffix in {".svg", ".eps"} else "Medium"
            reason = "Logo filenames are normalised by variant and intended use"
            action = "Copy to organised brand folder"
            if suffix == ".jpg":
                notes = "Raster logo is less flexible than PNG, SVG, or EPS"
        else:
            if suffix == ".pdf":
                image_description = "PDF document"
                website_use = "public website download" if "capability statement" in original_name.lower() else "needs review"
                quality = "Needs Review"
                if "guideline" in original_name.lower():
                    category = "Admin or reference material"
                    proposed_folder = "assets/documents/reference"
                    action = "Internal reference only"
                    notes = "Older brand guideline dated 2013; keep for reference, not public download"
                elif "capability statement" in original_name.lower():
                    category = "Reports"
                    proposed_folder = "assets/documents/reports"
                    action = "Copy to reports"
                    notes = "Suitable as a public capability statement after content approval"
                doc_review_lines.append(f"- `{original_name}`: PDF. Recommended use: {website_use}. Notes: {notes}")
            elif suffix in {".doc", ".docx"}:
                text = read_docx_text(path)
                image_description = "Word document"
                website_use = "internal reference"
                quality = "Needs Review"
                category = "Admin or reference material"
                proposed_folder = "assets/documents/reference"
                action = "Internal reference only"
                notes = "Working document. Review for private or draft content before any public use."
                if text:
                    notes += f" Extracted preview: {text[:140]}..."
                doc_review_lines.append(f"- `{original_name}`: Word document. Recommended use: internal reference. Notes: {notes}")
            elif suffix == ".txt":
                image_description = "Text reference file"
                website_use = "internal reference"
                quality = "Needs Review"
                action = "Archive or ignore"
                notes = "Not a website asset"
                doc_review_lines.append(f"- `{original_name}`: Text file. Recommended use: archive or ignore. Notes: {notes}")
            else:
                action = "Needs review"

        if quality in {"Low", "Needs Review"} or "needs review" in website_use.lower() or category == "Unknown or needs review":
            needs_review.append(f"{rel} - {action} - {notes or image_description}")

        if duplicate_status != "Unique" or quality == "Low":
            duplicate_lines.append(f"{rel} - {duplicate_status} - {quality} - {notes or image_description}")

        create_webp, webp_recommendation = should_create_webp(file_type, category, suffix, action)

        if category in {"Logos", "Brand assets"}:
            if "primary" in new_name:
                logo_review_lines.append(f"- `{original_name}` -> `{new_name}`: best choice for header and default website branding.")
            elif "white" in new_name:
                logo_review_lines.append(f"- `{original_name}` -> `{new_name}`: best choice for dark footers, overlays, or dark hero sections.")
            elif suffix == ".eps":
                logo_review_lines.append(f"- `{original_name}` -> `{new_name}`: best for print or master archive, not direct web delivery.")
            elif suffix == ".svg":
                logo_review_lines.append(f"- `{original_name}` -> `{new_name}`: strong web-friendly vector asset.")

        if file_type in {"Image", "Vector", "Document"} and action not in {"Archive duplicate"}:
            dest = ORG_ROOT / proposed_folder / new_name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, dest)
            if create_webp:
                webp_file_name = f"{Path(new_name).stem}.webp"
                webp_dest = ORG_ROOT / proposed_folder / "webp" / webp_file_name
                try:
                    export_webp(path, webp_dest)
                except Exception as exc:
                    webp_recommendation = f"WebP conversion failed: {exc}"
                    webp_file_name = ""

        if file_type == "Image" and quality in {"High", "Medium"} and "needs review" not in website_use.lower():
            website_ready[website_use].append(f"{new_name} ({rel})")
            if webp_file_name:
                webp_lines.append(f"- `{new_name}` -> `webp/{webp_file_name}`")

        records.append(
            AssetRecord(
                original_file_name=original_name,
                new_file_name=new_name,
                current_folder=rel_folder or ".",
                proposed_folder=proposed_folder,
                file_type=file_type,
                asset_category=category,
                image_description=image_description,
                suggested_alt_text=alt,
                suggested_website_use=website_use,
                seo_filename_reason=reason,
                quality_rating=quality,
                duplicate_status=duplicate_status,
                action_required=action,
                notes=notes,
                full_path=str(path),
                webp_recommendation=webp_recommendation,
                webp_file_name=webp_file_name,
                width=str(width or ""),
                height=str(height or ""),
                size_bytes=path.stat().st_size,
            )
        )

    with INDEX_CSV.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "Original File Name",
            "New File Name",
            "Current Folder",
            "Proposed Folder",
            "File Type",
            "Asset Category",
            "Image Description",
            "Suggested Alt Text",
            "Suggested Website Use",
            "SEO Filename Reason",
            "Quality Rating",
            "Duplicate Status",
            "Action Required",
            "Notes",
            "WebP Recommendation",
            "WebP File Name",
        ])
        for r in records:
            writer.writerow([
                r.original_file_name,
                r.new_file_name,
                r.current_folder,
                r.proposed_folder,
                r.file_type,
                r.asset_category,
                r.image_description,
                r.suggested_alt_text,
                r.suggested_website_use,
                r.seo_filename_reason,
                r.quality_rating,
                r.duplicate_status,
                r.action_required,
                r.notes,
                r.webp_recommendation,
                r.webp_file_name,
            ])

    with RENAME_CSV.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["Original File Name", "New File Name", "Current Folder", "Proposed Folder"])
        for r in records:
            writer.writerow([r.original_file_name, r.new_file_name, r.current_folder, r.proposed_folder])

    FOLDER_STRUCTURE_MD.write_text(
        "\n".join(
            [
                "# Folder Structure Recommendation",
                "",
                "```text",
                "assets/",
                "  brand/",
                "    logos/",
                "    icons/",
                "    customer-logos/",
                "    partner-logos/",
                "  images/",
                "    hero/",
                "    projects/",
                "    services/",
                "      civil/",
                "      electrical/",
                "      mechanical/",
                "    team/",
                "    equipment/",
                "    locations/",
                "    general/",
                "  documents/",
                "    reports/",
                "    pdf/",
                "    word/",
                "    excel/",
                "    reference/",
                "  archive/",
                "  needs-review/",
                "```",
                "",
                "Only files with a clear category were copied into `website-ready-assets`. Unclear items should stay in `needs-review` until a human confirms the content and intended use.",
            ]
        ),
        encoding="utf-8",
    )

    BEST_IMAGES_MD.write_text(
        "\n".join(
            ["# Website-ready Image List", ""]
            + [
                f"## {section}\n" + "\n".join(f"- {item}" for item in sorted(items)) + "\n"
                for section, items in sorted(website_ready.items())
            ]
        ),
        encoding="utf-8",
    )

    NEEDS_REVIEW_MD.write_text(
        "# Needs Review List\n\n" + "\n".join(f"- {line}" for line in sorted(needs_review)),
        encoding="utf-8",
    )

    DUPLICATES_MD.write_text(
        "# Duplicate and Low-quality File List\n\n" + "\n".join(f"- {line}" for line in sorted(duplicate_lines)),
        encoding="utf-8",
    )

    DOC_REVIEW_MD.write_text(
        "# Document Review\n\n" + "\n".join(doc_review_lines),
        encoding="utf-8",
    )

    LOGO_REVIEW_MD.write_text(
        "# Logo Review\n\n"
        + "\n".join(
            [
                "- Recommended header logo: `bmc-group-logo-primary.png`",
                "- Recommended footer or dark-background logo: `bmc-group-logo-white.png`",
                "- Recommended favicon/source icon: no standalone icon was supplied; derive one from the primary logo mark.",
                "- Recommended social preview logo: `bmc-group-logo-primary.png` on a branded background.",
                "- Recommended print/master logo: `BMC Logo Colour (CMYK).eps`",
                "- Customer and Monadelphous logos should only be used where approvals and brand rules allow.",
                "",
            ]
        )
        + "\n"
        + "\n".join(logo_review_lines),
        encoding="utf-8",
    )

    WEBP_RECOMMENDATIONS_MD.write_text(
        "# WebP Conversion Recommendations\n\n"
        + "WebP versions were generated for raster website imagery where appropriate. Logos and brand assets remain in their original preferred formats.\n\n"
        + "\n".join(webp_lines),
        encoding="utf-8",
    )

    counts = defaultdict(int)
    for r in records:
        counts[r.file_type] += 1

    SUMMARY_MD.write_text(
        "\n".join(
            [
                "# BMC Asset Review Summary",
                "",
                f"- Total files indexed: {len(records)}",
                f"- Images: {counts['Image']}",
                f"- Vectors/logos: {counts['Vector']}",
                f"- Documents: {counts['Document']}",
                f"- Contact sheets: {len(list(CONTACT_ROOT.glob('*.jpg')))}",
                "",
                "Outputs:",
                f"- {INDEX_CSV}",
                f"- {RENAME_CSV}",
                f"- {FOLDER_STRUCTURE_MD}",
                f"- {BEST_IMAGES_MD}",
                f"- {NEEDS_REVIEW_MD}",
                f"- {DUPLICATES_MD}",
                f"- {DOC_REVIEW_MD}",
                f"- {LOGO_REVIEW_MD}",
                f"- {WEBP_RECOMMENDATIONS_MD}",
                f"- Organised copies: {ORG_ROOT}",
            ]
        ),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
