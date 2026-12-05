import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Guards the one-system rule for links and buttons at its public interface.
 *
 * The ticket is easy to regress: a page can quietly hand-roll a button, add a
 * second arrow glyph, or open a tab without telling a screen reader. These
 * assertions keep the treatments in the primitives and make every page consume
 * them.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

const linkPrimitive = "components/ui/link.tsx";
const buttonPrimitive = "components/ui/button.tsx";
const skipLink = "app/layout.tsx";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

type SourceLine = { file: string; line: string; text: string };

const sourceLines: SourceLine[] = sourceFiles(srcRoot)
  .filter((file) => !/\.test\.ts$/.test(file))
  .flatMap((file) =>
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .map((line, index) => {
        const filePath = relative(srcRoot, file).replace(/\\/g, "/");
        return {
          file: filePath,
          line,
          text: `${filePath}:${index + 1}: ${line.trim()}`,
        };
      }),
  );

function offenders(pattern: RegExp, allowed: string[] = []): string[] {
  return sourceLines
    .filter(({ file, line }) => pattern.test(line) && !allowed.includes(file))
    .map(({ text }) => text);
}

test("content links are rendered by the one link primitive", () => {
  assert.deepEqual(
    offenders(/<a[\s>]/, [linkPrimitive, skipLink]),
    [],
    "no page or component writes its own <a>; the skip link is the one exception",
  );
  assert.deepEqual(
    offenders(/from "next\/link"/, [linkPrimitive]),
    [],
    "only the link primitive imports next/link",
  );
  assert.deepEqual(
    offenders(/<Link[\s>]/, [linkPrimitive]),
    [],
    "no page imports the Next.js Link directly; use ActionLink",
  );
});

test("there is one arrow glyph, defined once", () => {
  const arrowGlyphs =
    /[\u00AB\u00BB\u2039\u203A\u2190-\u21FF\u2794-\u27BF\u2B00-\u2BFF]/;
  assert.deepEqual(
    offenders(arrowGlyphs, [linkPrimitive]),
    [],
    "the only arrow glyph lives in the link primitive",
  );

  // The browser's key names ("ArrowLeft", "ArrowRight") are comparisons, not
  // icon identifiers, so the guard ignores an arrow name inside a string.
  const arrowIcons =
    /(?<!")\bArrow(?:UpRight|DownRight|UpLeft|DownLeft|Right|Left|Up|Down)\b(?!")/;
  assert.deepEqual(
    offenders(arrowIcons),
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
    assert.deepEqual(offenders(pattern, allowed), [], description);
  }
});

test("the three button tiers live only in the button primitive", () => {
  assert.deepEqual(
    offenders(/bg-primary text-primary-foreground hover:bg-primary-hover/, [
      buttonPrimitive,
    ]),
    [],
    "solid teal button styling is defined once",
  );
  assert.deepEqual(
    offenders(/(?<!group-)hover:underline|underline-offset-4/, [
      buttonPrimitive,
      linkPrimitive,
    ]),
    [],
    "the tertiary and text-link treatment is defined in the primitives only",
  );
});

test("every button tier declares a hover state", () => {
  const source = readFileSync(join(srcRoot, buttonPrimitive), "utf8");
  const block = source.match(/variant:\s*\{([\s\S]*?)\n\s*\},/);
  assert.ok(block, "the button primitive declares its variants as a map");

  const declared = [...block[1].matchAll(/(\w+):\s*"([^"]*)"/g)];
  assert.ok(declared.length >= 3, "primary, secondary and tertiary exist");
  for (const [, tier, classes] of declared) {
    assert.match(classes, /hover:/, `${tier} declares a hover state`);
  }
});

test("button hover is a token step, never an opacity shim", () => {
  // Badges are metadata, not one of the three tiers, so their link hover stays
  // out of the rule until they are mapped onto a tier.
  assert.deepEqual(
    offenders(/hover:bg-(?:primary|secondary|link)\/\d+/, ["components/ui/badge.tsx"]),
    [],
    "hover fills read a token instead of compositing the rest colour",
  );
});

test("an outline that fills on hover restates its border and label", () => {
  // Once the outline fills with a colour, the teal cue underneath it would sit
  // on green at low contrast, so the fill has to bring its own label and edge.
  const source = readFileSync(join(srcRoot, buttonPrimitive), "utf8");
  const secondary = source.match(/secondary:\s*"([^"]*)"/)?.[1] ?? "";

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
  const source = readFileSync(join(srcRoot, buttonPrimitive), "utf8");
  const block = source.match(/variant:\s*\{([\s\S]*?)\n\s*\},/);
  assert.ok(block, "the button primitive declares its variants as a map");

  const declared = new Map(
    [...block[1].matchAll(/(\w+):\s*"([^"]*)"/g)].map(([, tier, classes]) => [
      tier,
      classes,
    ]),
  );

  for (const tier of ["primary", "secondary"]) {
    assert.match(declared.get(tier) ?? "", /font-semibold/, `${tier} is semibold`);
  }
  assert.doesNotMatch(
    declared.get("tertiary") ?? "",
    /font-semibold/,
    "tertiary reads as copy, so it keeps the body weight",
  );
});

test("new-tab links carry screen-reader text instead of a second arrow", () => {
  assert.deepEqual(
    offenders(/target="_blank"/, [linkPrimitive]),
    [],
    "ActionLink owns target=_blank and its 'opens in new tab' hint",
  );
  assert.deepEqual(
    offenders(/rel="noopener/, [linkPrimitive]),
    [],
    "ActionLink owns the new-tab rel attribute",
  );
});

test("the market pills hover like the secondary tier", () => {
  // The pills used to hover to a translucent wash with a cyan label, which was
  // the last surface wearing its own interaction colour. They now read the same
  // tokens as the outline, so one hover language covers the whole site.
  const source = readFileSync(
    join(srcRoot, "components/market-selector.tsx"),
    "utf8",
  );

  assert.match(source, /hover:bg-secondary-hover/);
  assert.match(source, /hover:text-secondary-hover-foreground/);
  assert.match(source, /hover:border-secondary-hover-border/);
  assert.doesNotMatch(
    source,
    /hover:bg-background\/70/,
    "the translucent hover wash is retired",
  );
});

test("the markets panel is a light card with its own link colour", () => {
  // The card sits inside .dark but must stay light, so it may only use the
  // panel tokens; anything borrowed from the band would invert with it.
  const source = readFileSync(
    join(srcRoot, "components/market-selector.tsx"),
    "utf8",
  );

  assert.match(source, /bg-panel/, "the panel carries its own light surface");
  assert.match(source, /text-panel-link/, "the links use the panel's green");
  assert.match(
    source,
    /rounded-\[0\.75rem\]/,
    "the card keeps the 12px corner rather than a theme radius step",
  );
  assert.doesNotMatch(
    source,
    /text-link-project/,
    "the retired band link token cannot come back",
  );
});

test("the filled tiers declare a press state as well as a hover", () => {
  // "Clicked" has to be a defined state, not whatever the hover happens to be.
  const source = readFileSync(join(srcRoot, buttonPrimitive), "utf8");
  const block = source.match(/variant:\s*\{([\s\S]*?)\n\s*\},/);
  assert.ok(block, "the button primitive declares its variants as a map");

  const declared = new Map(
    [...block[1].matchAll(/(\w+):\s*"([^"]*)"/g)].map(([, tier, classes]) => [
      tier,
      classes,
    ]),
  );

  for (const tier of ["primary", "secondary"]) {
    assert.match(
      declared.get(tier) ?? "",
      /active:bg-/,
      `${tier} defines its press fill`,
    );
  }
});

test("navigation links carry the teal interactive cue", () => {
  const linkSource = readFileSync(join(srcRoot, linkPrimitive), "utf8");
  assert.match(linkSource, /hover:text-link/);
  assert.match(linkSource, /aria-\[current=page\]:text-link/);

  for (const file of ["components/site-header.tsx", "components/site-footer.tsx"]) {
    assert.match(
      readFileSync(join(srcRoot, file), "utf8"),
      /ActionLink/,
      `${file} consumes the shared link treatment`,
    );
  }
});

test("the interactive primitives use the documented transition", () => {
  for (const file of [buttonPrimitive, linkPrimitive]) {
    const source = readFileSync(join(srcRoot, file), "utf8");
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
  const offenders: string[] = [];

  for (const file of sourceFiles(srcRoot).filter((path) => !/\.test\.ts$/.test(path))) {
    const text = readFileSync(file, "utf8");
    const name = relative(srcRoot, file).replace(/\\/g, "/");

    for (
      let index = text.indexOf(cue);
      index !== -1;
      index = text.indexOf(cue, index + cue.length)
    ) {
      const opening = text.lastIndexOf("<", index);
      const tag = (opening === -1 ? "" : text.slice(opening)).match(
        /^<([A-Za-z][\w.]*)/,
      )?.[1];

      if (!tag || !allowed.has(tag)) {
        offenders.push(`${name}: <${tag ?? "unknown"}> carries ${cue}`);
      }
    }
  }

  assert.deepEqual(
    offenders,
    [],
    "a plain container with the link's hover cue reads as a button that does nothing",
  );
});

test("buttons bring the hand cursor up, since Tailwind v4 leaves them on the arrow", () => {
  const stylesheet = readFileSync(join(srcRoot, "app/globals.css"), "utf8");

  assert.match(
    stylesheet,
    /button:not\(:disabled\)\s*\{\s*cursor:\s*pointer;/,
    "the base layer gives every enabled button the pointer cursor",
  );
});
