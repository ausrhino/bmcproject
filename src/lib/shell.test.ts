import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { MOBILE_NAV_ITEM_CLASS } from "./shell-policy.ts";
import { exportedRecord, offenders, readSource, scan } from "./source-scan.ts";

/**
 * Guards the shared page frame: the header, the footer, the retired numbering,
 * the static figures and the skip target every page opens with.
 *
 * What still checks at source level, and why:
 *
 * - The header's rendering (the opaque surface, the logo's `Photo` tag, the
 *   single-row bar) is markup, not a value a module can hand the test: no
 *   runtime interface says "the header has no backdrop-blur".
 * - The link variant's type size is asserted against the exported
 *   `linkVariantClasses` record in `components/ui/link.tsx`, read by name and
 *   parsed here, so the table's layout is free.
 * - The footer's copy is read from `data/site.ts` rather than from this suite,
 *   because `node --test` cannot load that module with `@/` aliases; the tag
 *   that renders the copy is markup.
 * - The static figures are proven by the retired component's absence and by
 *   the absence of an `animate:` flag anywhere in source.
 * - The skip target is asserted against the attribute object each `<main>` is
 *   spread with, parsed from TSX, so attribute order and formatting are free.
 *
 * Everything that walks the tree goes through `source-scan.ts`.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

const read = (file: string) => readSource(srcRoot, file) ?? "";

const sourceLines = scan({
  root: srcRoot,
  include: "**/*.{ts,tsx}",
  exclude: ["**/*.test.ts", "**/*.test.tsx"],
});

/** A variant table exported from a component, read by name. */
function variantsFrom(file: string, name: string): Record<string, string> {
  const record = exportedRecord(read(file), name);
  assert.ok(record, `${file} exports ${name}`);
  return record;
}

const linkVariantClasses = () =>
  variantsFrom("components/ui/link.tsx", "linkVariantClasses");

test("numbering is retired and the curve ornament has gone with it", () => {
  assert.doesNotMatch(
    read("components/eyebrow.tsx"),
    /CurveMotif|curve-motif/,
    "the section label no longer leads with an ornament",
  );
  assert.deepEqual(
    offenders(sourceLines, /\bCurveMotif\b|curve-motif/).map((line) => line.where),
    [],
    "nothing references the retired curve ornament",
  );

  for (const file of [
    "components/section-heading.tsx",
    "components/eyebrow.tsx",
    "components/page-hero.tsx",
  ]) {
    assert.doesNotMatch(read(file), /\bindex\??:/, `${file} no longer takes a display index`);
  }

  assert.deepEqual(
    offenders(sourceLines, /\bindex=\{/).map((line) => line.where),
    [],
    "no page passes a numbering index to a heading",
  );
  assert.deepEqual(
    offenders(sourceLines, /\bstep\s*:/).map((line) => line.where),
    [],
    "How We Work steps carry no printed number, in the data or the pages",
  );
  assert.doesNotMatch(
    read("data/capabilities.ts"),
    /numberCapabilities|NumberedCapability/,
    "capability numbering plumbing is removed",
  );
});

test("the header is solid white and the logo scales 48 to 64 pixels", () => {
  const header = read("components/site-header.tsx");
  assert.doesNotMatch(header, /backdrop-blur/, "the header is opaque, not translucent");
  assert.doesNotMatch(header, /bg-background\/\d+/, "the header surface is the background token");
  assert.match(header, /bg-background\b/, "the header opts into the page surface");

  const logo = header.match(/<Photo[\s\S]*?\/>/g)?.find((tag) => tag.includes("brandLogos.bmcPrimary"));
  assert.ok(logo, "the header renders the BMC logo from the shared brand marks");
  assert.match(logo, /transform=\{false\}/, "the logo is served as committed, not transformed");
  assert.match(logo, /className=\{LOGO_CLASS\}/, "the logo scale comes from the shell policy");

  assert.match(
    read("components/site-header.tsx"),
    /lg:flex-nowrap/,
    "the desktop bar keeps its single row at lg",
  );
  assert.match(
    read("app/globals.css"),
    /scroll-padding-top:\s*6\.5rem;/,
    "in-page anchors clear the taller sticky header",
  );
});

test("the header navigation reads at 18 pixels, and its drawer rows wrap", () => {
  const nav = linkVariantClasses().nav;
  assert.match(nav, /\btext-lg\b/, "the bar and the drawer share the 18 px menu type");
  assert.equal(
    MOBILE_NAV_ITEM_CLASS,
    "h-auto w-full justify-start whitespace-normal py-1 text-left text-base",
    "a drawer row wraps and steps down from the bar's type",
  );
  assert.match(
    read("components/site-header.tsx"),
    /import \{[^}]*\bMOBILE_NAV_ITEM_CLASS\b[^}]*\} from "@\/lib\/shell-policy"/,
    "the drawer row takes its wrapping and condensed type from the shell policy",
  );
});

test("the header and footer render the bar and the column from the nav model", () => {
  const header = read("components/site-header.tsx");
  const footer = read("components/site-footer.tsx");

  for (const [file, source] of [
    ["components/site-header.tsx", header],
    ["components/site-footer.tsx", footer],
  ]) {
    assert.match(
      source,
      /from "@\/data\/nav"/,
      `${file} reads the one nav model`,
    );
    assert.match(source, /<NavLink\b/, `${file} renders the shared navigation row`);
    assert.doesNotMatch(
      source,
      /capabilityNavigation|companyNavigation|navigation\.(company|policies|beforeCompany|afterCompany)/,
      `${file} assembles no list of its own`,
    );
  }

  assert.match(header, /\{bar\(\)\.map\(/, "the bar is the model's bar projection");
  assert.match(
    header,
    /\{drawerMenu\(\)\.map\(/,
    "the drawer's Company group renders the drawer projection",
  );
  assert.match(footer, /\{column\(\)\.map\(/, "the footer renders the Company column projection");
  assert.match(
    footer,
    /\{capabilitiesMenu\(\)\.map\(/,
    "the footer renders the capability menu from the model",
  );
  assert.match(footer, /grid-cols-2/, "the capability list is laid out to hold eight entries");

  // A phone keeps the brand and the contact block; the two site-map lists are
  // desktop-only, because the drawer already carries every one of those links.
  for (const label of ["Capabilities", "Company"]) {
    assert.match(
      footer,
      new RegExp(`<nav aria-label="${label}" className="hidden min-w-0 lg:block">`),
      `the ${label} site-map list is hidden on a phone`,
    );
  }

  assert.doesNotMatch(
    read("data/site.ts"),
    /export const (?:navigation|companyNavigation)/,
    "data/site.ts no longer holds a navigation list the model should own",
  );
});

test("one NavLink serves the bar, the drawer and the footer", () => {
  const link = read("components/ui/link.tsx");
  const row = read("components/nav-link.tsx");
  assert.match(
    link,
    /export \{ NavLink \} from "@\/components\/nav-link"/,
    "the row is reached through the one link treatment",
  );
  assert.match(row, /^"use client";/, "the row reads the route, so it is a client module");
  assert.match(row, /<ActionLink\b/, "the row is a navigation link, not a hand-built one");
  assert.match(row, /variant="nav"/);
  assert.match(
    row,
    /aria-current=\{pathname === href \? "page" : undefined\}/,
    "the row marks the current page itself",
  );

  const header = read("components/site-header.tsx");
  assert.doesNotMatch(header, /function BarLink\(/, "the header no longer keeps its own bar row");
  assert.doesNotMatch(
    header,
    /variant="nav"[\s\S]{0,120}aria-current=\{pathname === item\.href/,
    "the drawer no longer writes the current-page rule itself",
  );
});

test("the capabilities trigger still opens the capabilities page", () => {
  const header = read("components/site-header.tsx");
  assert.match(
    header,
    /<DesktopMenu[\s\S]{0,200}?menuKey=\{item\.menu\}[\s\S]{0,200}?href=\{item\.page\.href\}/,
    "the trigger takes its route from the bar's capabilities page",
  );
  assert.match(
    header,
    /href=\{href\}[^<>]{0,160}aria-expanded=\{isOpen\}/,
    "a linked trigger still announces the panel it opens",
  );
});

test("the company menu reads alphabetically", () => {
  const nav = read("data/nav.ts");
  assert.match(
    nav,
    /function byLabel/,
    "the model sorts its lists by the label it shows, in one place",
  );
  assert.match(nav, /a\.label\.localeCompare\(b\.label\)/);
  assert.match(
    nav,
    /\n  label: string;/,
    "a page carries its label, so a list never renames it at a call site",
  );
});

test("the acknowledgement names the Gippsland custodians and is stored once", () => {
  const footer = read("components/site-footer.tsx");
  assert.match(
    footer,
    /\{site\.acknowledgementOfCountry\}/,
    "the footer renders the stored copy rather than its own",
  );

  /**
   * `data/site.ts` imports `@/` aliases and the values' icons, so `node --test`
   * cannot load it the way it loads `claims.ts` and `contact.ts`. The copy is
   * asserted at its source instead, the same way brand-naming.test.ts guards
   * site-wide wording.
   */
  const siteData = read("data/site.ts");
  assert.match(siteData, /Gunaikurnai and Bunurong peoples/);
  assert.match(siteData, /Traditional Custodians of the lands and waters/);
  assert.match(siteData, /Elders past and present/);
  assert.match(siteData, /all Aboriginal and Torres Strait Islander peoples/);
  assert.doesNotMatch(
    siteData,
    /throughout Gippsland and Australia/,
    "the unnamed, Australia-wide wording is retired",
  );
});

test("the copyright year is frozen at build time on purpose", () => {
  const footer = read("components/site-footer.tsx");
  assert.equal(
    [...footer.matchAll(/new Date\(/g)].length,
    1,
    "the year is computed once, at module load",
  );
  assert.match(
    footer,
    /const COPYRIGHT_YEAR = new Date\(\)\.getFullYear\(\)/,
    "the year is a build-time constant",
  );
  assert.match(
    footer,
    /built[^.]*static export|static export[^.]*build/i,
    "the reason it is frozen is written next to it",
  );
});

test("the count-up animation is gone and figures are static", () => {
  assert.equal(
    existsSync(join(srcRoot, "components/animated-stat.tsx")),
    false,
    "the count-up component is deleted, not orphaned",
  );
  assert.deepEqual(
    offenders(sourceLines, /AnimatedStat|animated-stat/).map((line) => line.where),
    [],
    "nothing still renders the count-up",
  );
  assert.deepEqual(
    offenders(sourceLines, /\banimate\b\s*:/).map((line) => line.where),
    [],
    "the stat strips carry values, not animation flags",
  );
});

test("the release build preconnects to the image host, and only when it is set", () => {
  const layout = read("app/layout.tsx");

  assert.match(
    layout,
    /import \{ imageBaseUrl \} from "@\/lib\/images"/,
    "the layout reuses the host resolved with the image configuration",
  );
  assert.doesNotMatch(
    layout,
    /resolveImageBaseUrl|NEXT_PUBLIC_IMAGE_BASE_URL/,
    "the layout does not derive the configured host a second time",
  );

  const hint = layout.match(/<link\b[^>]*rel="preconnect"[^>]*\/>/);
  assert.ok(hint, "the layout emits a preconnect hint");
  assert.match(hint[0], /href=\{imageBaseUrl\}/, "the hint points at the image host");
  assert.match(
    hint[0],
    /crossOrigin="anonymous"/,
    "the hint matches a cross-origin image fetch",
  );

  assert.match(
    layout,
    /imageBaseUrl \? \([\s\S]{0,200}?rel="preconnect"/,
    "an unset host emits no hint, so the preview build stays same-origin",
  );
});

test("the 404 carries the skip-link target", () => {
  const source = read("app/not-found.tsx");
  assert.match(source, /mainContentId/, "the 404 imports the shared target id");
  assert.ok(
    mainCarriesSkipTarget("app/not-found.tsx"),
    "the 404 main spreads the skip target and can receive focus",
  );
});

test("the 404 has its own metadata and never claims a canonical", () => {
  const layout = read("app/layout.tsx");
  assert.doesNotMatch(
    layout,
    /alternates\s*:/,
    "the layout no longer imposes a sitewide canonical on every route",
  );
  assert.doesNotMatch(
    layout,
    /\bindex:\s*true/,
    "the layout no longer writes a second robots meta on an indexable build",
  );
  assert.doesNotMatch(
    layout,
    /openGraph\s*:|twitter\s*:/,
    "the layout leaves social metadata to each page, so the 404 inherits none",
  );
  assert.doesNotMatch(
    layout,
    /absoluteSiteUrl/,
    "the layout injects no sitewide social URL for the not-found route to inherit",
  );

  const notFound = read("app/not-found.tsx");
  assert.match(notFound, /title:\s*"Page not found"/, "the 404 names itself");
  assert.match(notFound, /description:\s*"[^"]+"/, "the 404 has its own description");
  assert.doesNotMatch(
    notFound,
    /robots\s*:/,
    "Next emits the not-found no-index itself; a second declaration duplicates it",
  );
  assert.doesNotMatch(
    notFound,
    /alternates|canonical/,
    "the not-found route has no canonical to inherit or claim",
  );

  assert.match(
    read("app/page.tsx"),
    /buildPageMetadata\(\{[\s\S]*?path:\s*"\/"/,
    "the home page still declares its own canonical through buildPageMetadata",
  );
});

/**
 * True when the first `<main>` in a TSX file is spread with the shared skip
 * target. The assertion is about the attribute object, so moving the spread to
 * the end of the tag, reordering it or only spreading it from `skipTarget()` is
 * a change no test sees.
 */
function mainCarriesSkipTarget(file: string): boolean {
  const text = read(file);
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  let found = false;
  const visit = (node: ts.Node) => {
    if (found) return;
    if (ts.isJsxOpeningElement(node) && node.tagName.getText(source) === "main") {
      found = node.attributes.properties.some(
        (property) =>
          ts.isJsxSpreadAttribute(property) &&
          ts.isCallExpression(property.expression) &&
          property.expression.expression.getText(source) === "skipTarget" &&
          property.expression.arguments.map((argument) => argument.getText(source)).join(",") ===
            "mainContentId",
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

test("every page-level main is the skip target the layout names", () => {
  const pages = scan({ root: join(srcRoot, "app"), include: "**/page.tsx" });
  const files = new Set(pages.map((line) => line.file));
  assert.ok(files.size >= 8, "the page set is discovered from src/app");

  for (const file of files) {
    assert.ok(
      mainCarriesSkipTarget(`app/${file}`),
      `${file} spreads the skip target onto its main`,
    );
  }
  assert.ok(
    mainCarriesSkipTarget("app/not-found.tsx"),
    "the 404 main spreads the skip target too",
  );
});
