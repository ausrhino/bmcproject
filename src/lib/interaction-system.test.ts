import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportedRecord, offenders, readSource, scan } from "./source-scan.ts";

/**
 * Guards the one-system rule for links and buttons.
 *
 * The rules about the tiers are asserted against the variant record the button
 * primitive exports (`buttonVariantClasses`), read by name and parsed, so
 * reordering or re-indenting `button.tsx` moves nothing. The market pill's
 * hover is asserted against `PILL_CLASS.hover` in `components/market-selector.tsx`,
 * the constant the pill is rendered with, and the panel against
 * `lib/market-panel.ts`.
 *
 * What still checks at source level, and why:
 *
 * - The link variant's nav cue is the same: `linkVariantClasses.nav` in
 *   `components/ui/link.tsx`, read by name.
 *
 * - "One arrow glyph": the rule is about a character appearing in a file, which
 *   no export carries; the glyph has to live in `components/ui/link.tsx` alone.
 * - "No page writes its own `<a>`, `<Link>`, `target="_blank"` or an ad-hoc
 *   hover": these are properties of markup a page can hand-write without any
 *   module seeing it, so the scanner reads every non-test source line.
 * - "The interactive primitives use the documented transition": `MOTION` is
 *   a module (the unit suite imports it), but that a primitive *applies* it is
 *   visible only in the binding, which is a source fact.
 * - The pointer cursor on buttons is a base-layer CSS rule in `globals.css`.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

const linkPrimitive = "components/ui/link.tsx";
const buttonPrimitive = "components/ui/button.tsx";
const marketSelector = "components/market-selector.tsx";
const skipLink = "app/layout.tsx";

const sourceLines = scan({
  root: srcRoot,
  include: "**/*.{ts,tsx}",
  exclude: ["**/*.test.ts", "**/*.test.tsx"],
});

const read = (file: string) => readSource(srcRoot, file) ?? "";

/** An exported record from a component, read by name and parsed. */
function record(file: string, name: string): Record<string, string> {
  const parsed = exportedRecord(read(file), name);
  assert.ok(parsed, `${file} exports ${name}`);
  return parsed;
}

/** One variant's classes, e.g. `buttonVariantClasses.secondary`. */
function variant(file: string, recordName: string, key: string): string {
  const classes = record(file, recordName)[key];
  assert.ok(classes, `${recordName}.${key} is declared`);
  return classes;
}

/** A `const NAME = "…"` string, read by name. */
function stringConstant(source: string, name: string): string {
  const value = new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`).exec(source)?.[1];
  assert.ok(value, `${name} is declared as a string`);
  return value;
}

test("content links are rendered by the one link primitive", () => {
  assert.deepEqual(
    offenders(sourceLines, /<a[\s>]/, [linkPrimitive, skipLink]).map((line) => line.where),
    [],
    "no page or component writes its own <a>; the skip link is the one exception",
  );
  assert.deepEqual(
    offenders(sourceLines, /from "next\/link"/, [linkPrimitive]).map((line) => line.where),
    [],
    "only the link primitive imports next/link",
  );
  assert.deepEqual(
    offenders(sourceLines, /<Link[\s>]/, [linkPrimitive]).map((line) => line.where),
    [],
    "no page imports the Next.js Link directly; use ActionLink",
  );
});

test("there is one arrow glyph, defined once", () => {
  const arrowGlyphs =
    /[\u00AB\u00BB\u2039\u203A\u2190-\u21FF\u2794-\u27BF\u2B00-\u2BFF]/;
  assert.deepEqual(
    offenders(sourceLines, arrowGlyphs, [linkPrimitive]).map((line) => line.where),
    [],
    "the only arrow glyph lives in the link primitive",
  );

  // The browser's key names ("ArrowLeft", "ArrowRight") are comparisons, not
  // icon identifiers, so the guard ignores an arrow name inside a string.
  const arrowIcons =
    /(?<!")\bArrow(?:UpRight|DownRight|UpLeft|DownLeft|Right|Left|Up|Down)\b(?!")/;
  assert.deepEqual(
    offenders(sourceLines, arrowIcons).map((line) => line.where),
    [],
    "arrow icons are replaced by the one glyph and its screen-reader hint",
  );
});

test("no page reintroduces an ad-hoc button or CTA override", () => {
  const treatments: Array<[string, RegExp, string[]]> = [
    ["primary hover override", /hover:opacity-90/, []],
    ["fake button span", /border-input bg-background/, []],
    ["old text-link gap animation", /group-hover:gap-3/, []],
    ["retired button variant", /variant="(?:ghost|link)"/, []],
    ["hand-rolled nav style", /navigationMenuTriggerStyle/, []],
    ["logo opacity override", /hover:opacity-80/, [linkPrimitive]],
  ];

  for (const [description, pattern, allowed] of treatments) {
    assert.deepEqual(
      offenders(sourceLines, pattern, allowed).map((line) => line.where),
      [],
      description,
    );
  }
});

test("the three button tiers live only in the button primitive", () => {
  assert.deepEqual(
    offenders(sourceLines, /bg-primary text-primary-foreground hover:bg-primary-hover/, [
      buttonPrimitive,
    ]).map((line) => line.where),
    [],
    "solid teal button styling is defined once",
  );
  assert.deepEqual(
    offenders(sourceLines, /(?<!group-)hover:underline|underline-offset-4/, [
      buttonPrimitive,
      linkPrimitive,
    ]).map((line) => line.where),
    [],
    "the tertiary and text-link treatment is defined in the primitives only",
  );
});

test("every button tier declares a hover state", () => {
  const tiers = record(buttonPrimitive, "buttonVariantClasses");
  assert.ok(Object.keys(tiers).length >= 3, "primary, secondary and tertiary exist");
  for (const [tier, classes] of Object.entries(tiers)) {
    assert.match(classes, /hover:/, `${tier} declares a hover state`);
  }
});

test("button hover is a token step, never an opacity shim", () => {
  // Badges are metadata, not one of the three tiers, so their link hover stays
  // out of the rule until they are mapped onto a tier.
  assert.deepEqual(
    offenders(sourceLines, /hover:bg-(?:primary|secondary|link)\/\d+/, [
      "components/ui/badge.tsx",
    ]).map((line) => line.where),
    [],
    "hover fills read a token instead of compositing the rest colour",
  );
});

test("an outline that fills on hover restates its border and label", () => {
  // Once the outline fills with a colour, the teal cue underneath it would sit
  // on green at low contrast, so the fill has to bring its own label and edge.
  const secondary = variant(buttonPrimitive, "buttonVariantClasses", "secondary");

  assert.match(secondary, /hover:bg-secondary-hover/, "the outline fills on hover");
  assert.match(
    secondary,
    /hover:text-secondary-hover-foreground/,
    "the filled outline restates its label",
  );
  assert.match(
    secondary,
    /hover:border-secondary-hover-border/,
    "the filled outline restates its border",
  );
});

test("the filled tiers carry a semibold label and the quiet tier does not", () => {
  for (const tier of ["primary", "secondary"]) {
    assert.match(
      variant(buttonPrimitive, "buttonVariantClasses", tier),
      /font-semibold/,
      `${tier} is semibold`,
    );
  }
  assert.doesNotMatch(
    variant(buttonPrimitive, "buttonVariantClasses", "tertiary"),
    /font-semibold/,
    "tertiary reads as copy, so it keeps the body weight",
  );
});

test("new-tab links carry screen-reader text instead of a second arrow", () => {
  assert.deepEqual(
    offenders(sourceLines, /target="_blank"/, [linkPrimitive]).map((line) => line.where),
    [],
    "ActionLink owns target=_blank and its 'opens in new tab' hint",
  );
  assert.deepEqual(
    offenders(sourceLines, /rel="noopener/, [linkPrimitive]).map((line) => line.where),
    [],
    "ActionLink owns the new-tab rel attribute",
  );
});

test("the market pills hover like the secondary tier", () => {
  // The pills used to hover to a translucent wash with a cyan label, which was
  // the last surface wearing its own interaction colour. They now read the same
  // tokens as the outline, so one hover language covers the whole site.
  const { hover } = record(marketSelector, "PILL_CLASS") as Record<string, string> & {
    hover?: string;
  };
  assert.ok(hover, "the pill declares its hover treatment as a constant");
  assert.match(hover, /hover:bg-secondary-hover/);
  assert.match(hover, /hover:text-secondary-hover-foreground/);
  assert.match(hover, /hover:border-secondary-hover-border/);

  const pill = record(marketSelector, "PILL_CLASS");
  assert.equal(
    Object.values(pill).some((classes) => classes.includes("hover:bg-background/70")),
    false,
    "the translucent hover wash is retired",
  );
});

test("the markets panel is a light card with its own link colour", () => {
  // The card sits inside .dark but must stay light, so it may only use the
  // panel tokens; anything borrowed from the band would invert with it.
  const panel = stringConstant(read("lib/market-panel.ts"), "MARKET_PANEL_CLASS");
  const link = stringConstant(read("lib/market-panel.ts"), "MARKET_PANEL_LINK_CLASS");

  assert.ok(panel, "the panel carries its own light surface");
  assert.match(panel, /bg-panel/, "the panel carries its own light surface");
  assert.match(link, /text-panel-link/, "the links use the panel's green");
  assert.match(
    panel,
    /rounded-\[0\.75rem\]/,
    "the card keeps the 12px corner rather than a theme radius step",
  );
  assert.doesNotMatch(
    `${panel} ${link}`,
    /text-link-project/,
    "the retired band link token cannot come back",
  );
  assert.deepEqual(
    offenders(sourceLines, /text-link-project/, ["lib/market-panel.ts"]).map((line) => line.where),
    [],
    "no surface borrows the retired band link token",
  );
});

test("the filled tiers declare a press state as well as a hover", () => {
  // "Clicked" has to be a defined state, not whatever the hover happens to be.
  for (const tier of ["primary", "secondary"]) {
    assert.match(
      variant(buttonPrimitive, "buttonVariantClasses", tier),
      /active:bg-/,
      `${tier} defines its press fill`,
    );
  }
});

test("navigation links carry the teal interactive cue", () => {
  const nav = variant(linkPrimitive, "linkVariantClasses", "nav");
  const text = variant(linkPrimitive, "linkVariantClasses", "text");
  assert.match(`${text} ${nav}`, /hover:text-link/);
  assert.match(nav, /aria-\[current=page\]:text-link/);

  for (const file of ["components/site-header.tsx", "components/site-footer.tsx"]) {
    assert.match(
      read(file),
      /ActionLink/,
      `${file} consumes the shared link treatment`,
    );
  }
});

test("the interactive primitives use the documented transition", () => {
  for (const file of [buttonPrimitive, linkPrimitive]) {
    const source = read(file);
    assert.match(
      source,
      /import \{ MOTION \} from "@\/lib\/motion"/,
      `${file} imports the documented transition rather than typing it`,
    );
    assert.match(source, /\$\{MOTION\}/, `${file} applies the transition constant`);
  }
});

test("the teal hover cue only sits on something the visitor can activate", () => {
  // The markets strip shipped a row of divs carrying link styling, so the
  // controls looked clickable and did nothing. Anything wearing the link's
  // hover cue now has to be a control or the card a control wraps.
  const cue = "hover:border-link";
  const allowed = new Set(["ActionLink", "Card", "ImageCard", "a", "button"]);
  const found: string[] = [];

  for (const line of scan({ root: srcRoot, include: "**/*.tsx" })) {
    if (/\.test\.tsx?$/.test(line.file)) continue;
    for (
      let index = line.text.indexOf(cue);
      index !== -1;
      index = line.text.indexOf(cue, index + cue.length)
    ) {
      const opening = line.text.lastIndexOf("<", index);
      const tag = (opening === -1 ? "" : line.text.slice(opening)).match(
        /^<([A-Za-z][\w.]*)/,
      )?.[1];

      if (!tag || !allowed.has(tag)) {
        found.push(`${line.file}:${line.line}: <${tag ?? "unknown"}> carries ${cue}`);
      }
    }
  }

  assert.deepEqual(
    found,
    [],
    "a plain container with the link's hover cue reads as a button that does nothing",
  );
});

test("buttons bring the hand cursor up, since Tailwind v4 leaves them on the arrow", () => {
  const stylesheet = read("app/globals.css");

  assert.match(
    stylesheet,
    /button:not\(:disabled\)\s*\{\s*cursor:\s*pointer;/,
    "the base layer gives every enabled button the pointer cursor",
  );
});

test("internal links do not prefetch the static export's route segments", () => {
  const link = read(linkPrimitive);

  assert.match(
    link,
    /<NextLink\s+href=\{href\}\s+prefetch=\{false\}/,
    "NextLink opts out of viewport prefetching so initial load stays quiet",
  );
});
