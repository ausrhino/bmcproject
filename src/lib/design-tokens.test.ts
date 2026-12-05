import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Guards the design system at its public interface: the tokens in the global
 * stylesheet. Contrast is calculated here rather than eyeballed, so a palette
 * change that quietly drops below WCAG 2.2 AA fails the build.
 */
const stylesheet = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);

function tokenBlock(selector: string): Map<string, string> {
  const match = stylesheet.match(
    new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([\\s\\S]*?)\\n\\}`),
  );
  assert.ok(match, `globals.css declares ${selector}`);
  return new Map(
    [...match[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((entry) => [
      entry[1],
      entry[2].trim(),
    ]),
  );
}

const light = tokenBlock(":root");
const dark = tokenBlock(".dark");

type Rgb = [number, number, number];

function rgb(value: string): Rgb {
  const hex = value.replace("#", "");
  assert.equal(hex.length, 6, `${value} is a six-digit hex colour`);
  return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16)) as Rgb;
}

function luminance(value: string): number {
  const channels = rgb(value).map((channel) => {
    const unit = channel / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Composite a colour over another at the given alpha, as CSS does. */
function over(foreground: string, background: string, alpha: number): string {
  const front = rgb(foreground);
  const back = rgb(background);
  return `#${front
    .map((channel, index) =>
      Math.round(channel * alpha + back[index] * (1 - alpha))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function token(set: Map<string, string>, name: string): string {
  const value = set.get(name);
  assert.ok(value, `token --${name} exists`);
  return value;
}

test("the page is a faint teal-grey and cards sit on white", () => {
  assert.equal(token(light, "background"), "#f7f9f8");
  assert.equal(token(light, "card"), "#ffffff");
  assert.ok(
    luminance(token(light, "card")) > 0.85,
    "the card surface is light, not a second page tint",
  );
});

test("the light surface's action is brand teal and takes a white label", () => {
  assert.equal(token(light, "primary"), "#00788a");
  assert.equal(token(light, "highlight"), "#00788a");
  assert.ok(
    contrast(token(light, "primary-foreground"), token(light, "primary")) >= 4.5,
    "solid teal carries at least 4.5:1 for its white label",
  );
  assert.ok(
    contrast(token(light, "highlight-foreground"), token(light, "highlight")) >= 4.5,
    "the white label on the decorative teal fill passes",
  );
});

test("the contrast-safe teal clears AA on every light surface", () => {
  const link = token(light, "link");
  for (const surface of ["background", "card", "muted", "secondary", "accent"]) {
    const ratio = contrast(link, token(light, surface));
    assert.ok(
      ratio >= 4.5,
      `--link on --${surface} is ${ratio.toFixed(2)}:1, expected at least 4.5:1`,
    );
  }
});

/**
 * The statement green is the interaction state on every surface, and white on
 * it measures 3.06:1. That clears the 3:1 large-text threshold but not body
 * AA; the client chose it over the near-black label after seeing the
 * interaction, and ADR 0005 records the exception. Pinning the value here
 * means the ratio cannot drift unnoticed, and every other pairing still has to
 * clear 4.5:1.
 */
const greenHover = "#77a02e";
const greenHoverLabel = "#ffffff";
const greenHoverRatio = 3.06;

test("button hover fills carry a readable label", () => {
  const sets = [
    ["light", light],
    ["dark", dark],
  ] as const;

  for (const [name, set] of sets) {
    const primaryHover = token(set, "primary-hover");
    assert.notEqual(
      primaryHover,
      token(set, "primary"),
      `the ${name} primary hover is a visible step, not its rest fill`,
    );

    const primaryLabel = contrast(
      token(set, "primary-hover-foreground"),
      primaryHover,
    );
    if (primaryHover === greenHover) {
      assert.equal(
        token(set, "primary-hover-foreground"),
        greenHoverLabel,
        `the ${name} primary hover is the statement green, which takes white`,
      );
      assert.equal(
        Number(primaryLabel.toFixed(2)),
        greenHoverRatio,
        `the ${name} primary hover label sits at the recorded exception`,
      );
    } else {
      assert.ok(
        primaryLabel >= 4.5,
        `the ${name} primary hover labels at ${primaryLabel.toFixed(2)}:1, expected at least 4.5:1`,
      );
    }

    const secondaryHover = token(set, "secondary-hover");
    assert.notEqual(
      secondaryHover,
      token(set, "background"),
      `the ${name} secondary hover lifts off the page surface`,
    );
    assert.equal(
      token(set, "secondary-hover-border"),
      secondaryHover,
      `the ${name} filled outline keeps one shape, so the border takes the fill`,
    );

    const secondaryLabel = contrast(
      token(set, "secondary-hover-foreground"),
      secondaryHover,
    );
    if (secondaryHover === greenHover) {
      assert.equal(
        token(set, "secondary-hover-foreground"),
        greenHoverLabel,
        `the ${name} filled outline takes the white label on green`,
      );
      assert.equal(
        Number(secondaryLabel.toFixed(2)),
        greenHoverRatio,
        `the ${name} filled outline label sits at the recorded exception`,
      );
    } else {
      assert.ok(
        secondaryLabel >= 4.5,
        `the ${name} secondary hover labels at ${secondaryLabel.toFixed(2)}:1, expected at least 4.5:1`,
      );
    }
  }
});

test("the dark band's action is white, turning green on interaction", () => {
  assert.equal(token(dark, "primary"), "#ffffff", "the band's action is white");
  assert.equal(
    token(dark, "primary-foreground"),
    "#231f20",
    "the white fill carries the palette ink",
  );
  assert.equal(
    token(dark, "primary-hover"),
    "#77a02e",
    "the action turns the statement green on hover and press",
  );
  assert.equal(token(dark, "primary-hover-foreground"), "#ffffff");

  const rest = contrast(token(dark, "primary-foreground"), token(dark, "primary"));
  assert.ok(
    rest >= 4.5,
    `the ink label on the white fill is ${rest.toFixed(2)}:1, expected at least 4.5:1`,
  );

  // A fill only reads as a control when it separates from what is behind it.
  // The photograph bands run at 30% over the deep teal, so that is the worst
  // surface the button can land on.
  const washed = over("#ffffff", token(dark, "background"), 0.3);
  for (const surface of [token(dark, "background"), token(dark, "card"), washed]) {
    const edge = contrast(token(dark, "primary"), surface);
    assert.ok(
      edge >= 3,
      `the white fill against ${surface} is ${edge.toFixed(2)}:1, expected at least 3:1`,
    );
  }
});

test("the pressed market pill keeps moss of its own", () => {
  // The band's action is white since #155, so the selected pill can no longer
  // borrow it: moss is the thing being pointed at, not the thing to press.
  const fill = token(dark, "pill-active");
  assert.equal(fill, "#a9c398");
  assert.equal(token(dark, "pill-active-foreground"), "#231f20");
  assert.equal(token(light, "pill-active"), "#a9c398");

  const label = contrast(token(dark, "pill-active-foreground"), fill);
  assert.ok(
    label >= 4.5,
    `the ink label on the pill is ${label.toFixed(2)}:1, expected at least 4.5:1`,
  );

  const washed = over("#ffffff", token(dark, "background"), 0.3);
  for (const surface of [token(dark, "background"), token(dark, "card"), washed]) {
    const edge = contrast(fill, surface);
    assert.ok(
      edge >= 3,
      `the pill against ${surface} is ${edge.toFixed(2)}:1, expected at least 3:1`,
    );
  }
});

test("the capability outcome panel is a quiet muted note, not a colour block", () => {
  // The client read the green, white-on-green panel as too loud, so the panel
  // now borrows tokens that already exist and nothing in it is under body AA.
  // The outcome pair is gone: one "restoring" it would bring the 3.06:1
  // exception back without a new record.
  assert.equal(light.has("outcome"), false, "--outcome is retired");
  assert.equal(light.has("outcome-foreground"), false, "--outcome-foreground is retired");
  assert.doesNotMatch(stylesheet, /--color-outcome/, "the theme drops the outcome colours");

  const fill = token(light, "muted");
  for (const copy of ["foreground", "link"]) {
    const ratio = contrast(token(light, copy), fill);
    assert.ok(
      ratio >= 4.5,
      `--${copy} on the outcome panel's --muted fill is ${ratio.toFixed(2)}:1, expected at least 4.5:1`,
    );
  }

  // A hairline edge carries the panel against the page; no fill or shadow does.
  const edge = contrast(token(light, "border"), token(light, "background"));
  assert.ok(edge > 1, "the border edge separates the muted panel from the page");
});

test("the markets panel is a light island inside the dark band", () => {
  const panel = token(light, "panel");
  assert.equal(panel, "#f7f9f8", "the card is the page's own off-white");
  assert.equal(token(light, "panel-foreground"), "#122b30");
  assert.equal(token(light, "panel-muted-foreground"), "#4f6469");
  assert.equal(token(light, "panel-link"), "#5c7c24");

  for (const copy of ["panel-foreground", "panel-muted-foreground", "panel-link"]) {
    const ratio = contrast(token(light, copy), panel);
    assert.ok(
      ratio >= 4.5,
      `--${copy} on the panel is ${ratio.toFixed(2)}:1, expected at least 4.5:1`,
    );
  }

  // The card has to stay light while everything around it inverts, so none of
  // these may be redefined inside .dark.
  for (const key of [
    "panel",
    "panel-foreground",
    "panel-muted-foreground",
    "panel-link",
  ]) {
    assert.equal(dark.has(key), false, `--${key} is not redefined inside .dark`);
  }
});

test("muted body copy clears AA on the page and on cards", () => {
  for (const surface of ["background", "card", "muted", "secondary", "accent"]) {
    const ratio = contrast(token(light, "muted-foreground"), token(light, surface));
    assert.ok(
      ratio >= 4.5,
      `--muted-foreground on --${surface} is ${ratio.toFixed(2)}:1, expected at least 4.5:1`,
    );
  }
});

test("text set over card imagery is white on a scrim that clears AA", () => {
  const ratio = contrast(token(light, "overlay-foreground"), token(light, "overlay"));
  assert.ok(
    ratio >= 4.5,
    `caption text on the overlay is ${ratio.toFixed(2)}:1, expected at least 4.5:1`,
  );

  // The scrim is 88% overlay over whatever the photograph shows; even against
  // a blown-out white image the caption still clears 4.5:1.
  const worstCase = over(token(light, "overlay"), "#ffffff", 0.88);
  const worstRatio = contrast(token(light, "overlay-foreground"), worstCase);
  assert.ok(
    worstRatio >= 4.5,
    `caption text at the top of the scrim is ${worstRatio.toFixed(2)}:1, expected at least 4.5:1`,
  );
});

test("dark sections keep near-white body copy above AA, even over a 30% image", () => {
  const background = token(dark, "background");
  const worstCase = over("#ffffff", background, 0.3);

  for (const surface of [background, token(dark, "card"), worstCase]) {
    for (const copy of ["foreground", "muted-foreground"]) {
      const ratio = contrast(token(dark, copy), surface);
      assert.ok(
        ratio >= 4.5,
        `--${copy} on ${surface} is ${ratio.toFixed(2)}:1, expected at least 4.5:1`,
      );
    }
  }

  assert.ok(
    contrast(token(dark, "link"), background) >= 4.5,
    "dark-section links clear AA",
  );
});

const srcRoot = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

/**
 * Browser metadata has to hand the platform a literal value. Those two files
 * may only repeat a colour already declared in globals.css; every other source
 * file must use semantic utilities.
 */
const tokenConsumers = new Set(["app/layout.tsx", "app/manifest.ts"]);

// This guard states the approved values as independent expectations, so it is
// the one source file allowed to spell them out.
const guardFile = "lib/design-tokens.test.ts";

// The colour rule's own suite names a literal as a rejection fixture: to prove
// the scanner catches a hex colour, it has to contain one. It is a test double,
// never rendered.
const colourGuardFile = "lib/colour-rule.test.ts";

const colourLiteral = new RegExp("#[0-9a-fA-F]{3,8}\\b", "g");
const colourFunction = new RegExp("\\b(?:rgb|rgba|hsl|hsla)\\(", "g");
const transparentLiteral = new RegExp("\\b(?:white|black)/", "g");
const paletteUtility = new RegExp(
  "\\b(?:bg|text|border|from|via|to|ring|fill|stroke|shadow|divide|outline|decoration|placeholder|caret|accent)-(?:white|black|(?:slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3})\\b",
  "g",
);

const tokenValues = new Set(
  [...light.values(), ...dark.values()].map((value) => value.toLowerCase()),
);

function offenders(pattern: RegExp): string[] {
  return sourceFiles(srcRoot).flatMap((file) =>
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .flatMap((line, index) =>
        [...line.matchAll(pattern)].map(
          (match) => `${relative(srcRoot, file)}:${index + 1}: ${match[0]}`,
        ),
      ),
  );
}

test("no source file introduces a colour literal", () => {
  const patterns: Array<[string, RegExp]> = [
    ["hex", colourLiteral],
    ["colour function", colourFunction],
    ["white or black alpha", transparentLiteral],
    ["palette utility", paletteUtility],
  ];

  for (const [name, pattern] of patterns) {
    const found = offenders(pattern).filter((offender) => {
      const file = offender.split(":")[0].replace(/\\/g, "/");
      if (file === guardFile || file === colourGuardFile) return false;
      // Metadata may repeat a token value, but still may not use utilities or
      // functions outside the stylesheet.
      return !(name === "hex" && tokenConsumers.has(file));
    });
    assert.deepEqual(found, [], `${name} in ${found.length} place(s)`);
  }
});

test("browser metadata reuses token values instead of inventing colours", () => {
  for (const consumer of tokenConsumers) {
    const source = readFileSync(join(srcRoot, consumer), "utf8");
    const literals = [...source.matchAll(colourLiteral)].map((match) =>
      match[0].toLowerCase(),
    );
    assert.ok(literals.length > 0, `${consumer} declares its platform colours`);
    for (const literal of literals) {
      assert.ok(
        tokenValues.has(literal),
        `${consumer} uses ${literal}, which is not declared in globals.css`,
      );
    }
  }
});

function sourceOffenders(pattern: RegExp): string[] {
  return sourceFiles(srcRoot)
    .filter((file) => !/\.test\.ts$/.test(file))
    .flatMap((file) =>
      readFileSync(file, "utf8")
        .split(/\r?\n/)
        .flatMap((line, index) =>
          pattern.test(line)
            ? [`${relative(srcRoot, file)}:${index + 1}: ${line.trim()}`]
            : [],
        ),
    );
}

test("one sans-serif family replaces the display and mono voices", () => {
  const layout = readFileSync(join(srcRoot, "app/layout.tsx"), "utf8");
  assert.match(layout, /Instrument_Sans/);
  assert.match(layout, /variable: "--font-instrument-sans"/, "the family is exposed as one CSS variable");
  assert.doesNotMatch(layout, /Archivo|IBM_Plex_Mono|Geist_Mono/);
  assert.doesNotMatch(stylesheet, /--font-display|--font-mono|--font-\*/);
});

test("mono labels and routine uppercase tracking are gone", () => {
  assert.deepEqual(sourceOffenders(/font-display|font-mono/), []);
  assert.deepEqual(sourceOffenders(/uppercase/), []);
  assert.deepEqual(sourceOffenders(/tracking-\[|tracking-wide|tracking-wider|tracking-widest/), []);
});

test("body copy gets its line height from one central rule", () => {
  const bodyRule = stylesheet.match(/\bline-height:\s*1\.45;/g) ?? [];
  assert.ok(bodyRule.length > 0, "globals.css tightens the body leading");
  // The sized body copy shares the same tightened leading; headings keep theirs.
  for (const size of ["sm", "base", "lg"]) {
    assert.match(
      stylesheet,
      new RegExp(`--text-${size}--line-height:\\s*1\\.(?:4|45);`),
      `text-${size} shares the tightened body leading`,
    );
  }
  assert.deepEqual(sourceOffenders(/leading-relaxed/), []);
});

test("dark utilities follow the .dark wrapper, not the operating system", () => {
  assert.match(
    stylesheet,
    /@custom-variant dark \(&:where\(\.dark, \.dark \*\)\);/,
    "the dark variant is an active custom variant scoped to .dark",
  );
  assert.doesNotMatch(
    stylesheet,
    /prefers-color-scheme\s*:\s*dark/,
    "no utility falls back to the OS colour scheme",
  );
  assert.match(stylesheet, /:root\s*\{[\s\S]*?color-scheme:\s*light;/, "the page opts out of OS dark form controls");
  assert.match(stylesheet, /\.dark\s*\{[\s\S]*?color-scheme:\s*dark;/, "the wrapper opts its own subtree in");
});
