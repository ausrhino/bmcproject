import { test } from "node:test";
import assert from "node:assert/strict";
import { readSource, scan } from "../lib/source-scan.ts";
import {
  apprenticeCopy,
  apprentices,
  assuranceTiles,
  audits,
  bsiMarkAlt,
  careersStats,
  certificationCodes,
  certificationList,
  certificationStandardList,
  certifications,
  civil,
  communityTiles,
  contactStats,
  established,
  headcount,
  hydrostaticTesting,
  hydrostaticTestingShort,
  hvPlant,
  impactStats,
  monadelphous,
  publishedStats,
  qualityNarrative,
  safetyNarrative,
  snapshotStats,
  testing,
  weldingProcedures,
  workshopCopy,
  workshopFacts,
  workshopSpecs,
  workshops,
  yearsDelivering,
} from "./claims.ts";
import { qualityBullets, safetyPillars } from "./how-we-work.ts";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

test("no on-time delivery percentage is published", () => {
  const published = publishedStats.flat();

  for (const item of published) {
    assert.doesNotMatch(item.value, /99%/, `unexpected 99% in ${item.value}`);
    assert.doesNotMatch(item.label, /on-time/i, `unexpected on-time claim in ${item.label}`);
    assert.doesNotMatch(item.label, /99%/);
  }
});

test("headcount is 180+ and every usage labels it as people", () => {
  assert.equal(headcount.count, 180);
  assert.equal(headcount.display, "180+");
  assert.equal(headcount.label, "people");

  const headcountRows = publishedStats.flat().filter(
    (item) => item.value === headcount.display,
  );
  assert.ok(headcountRows.length > 0, "headcount should appear in the published stats");
  for (const row of headcountRows) {
    assert.match(row.label, /people/i, `headcount label must name people: ${row.label}`);
  }
});

test("certifications are exactly ISO 9001, ISO 14001 and ISO 45001", () => {
  assert.deepEqual(
    certifications.map((certification) => certification.code),
    ["ISO 9001", "ISO 14001", "ISO 45001"],
  );
  for (const certification of certifications) {
    assert.ok(certification.standard.startsWith(certification.code));
    assert.ok(certification.scope.length > 0, `${certification.code} needs a scope`);
  }

  for (const code of certifications.map((certification) => certification.code)) {
    assert.ok(certificationList.includes(code), `${code} missing from ${certificationList}`);
    assert.ok(certificationCodes.includes(code.replace("ISO ", "")));
  }
  assert.equal(certificationCodes, "9001 · 14001 · 45001");
  assert.match(certificationList, /ISO 9001, ISO 14001 and ISO 45001/);
  for (const certification of certifications) {
    assert.ok(
      certificationStandardList.includes(certification.standard),
      `${certification.standard} missing from ${certificationStandardList}`,
    );
  }
});

test("the BSI mark alt text names all three ISO standards and AS/NZS 4801", () => {
  assert.match(bsiMarkAlt, /ISO 9001/);
  assert.match(bsiMarkAlt, /ISO 14001/);
  assert.match(bsiMarkAlt, /ISO 45001/);
  assert.match(bsiMarkAlt, /AS\/NZS 4801/);
});

test("the HSE narrative opens the safety section on the claim set's certifications", () => {
  assert.equal(safetyNarrative.length, 2, "the client supplied two paragraphs");
  for (const paragraph of safetyNarrative) {
    assert.ok(paragraph.trim().length > 0);
  }

  const narrative = safetyNarrative.join(" ");
  const codes = narrative.match(/ISO \d{4,5}/g) ?? [];
  assert.deepEqual(
    [...new Set(codes)].sort(),
    ["ISO 14001", "ISO 45001"],
    "the narrative names the safety and environment standards and nothing else",
  );
  for (const code of codes) {
    assert.ok(
      certifications.some((certification) => certification.code === code),
      `${code} is not in the claim set`,
    );
  }
});

test("the quality narrative reads its standard and figures from the claim set", () => {
  assert.equal(qualityNarrative.length, 2, "the client supplied two paragraphs");

  const narrative = qualityNarrative.join(" ");
  assert.ok(
    narrative.includes(certifications[0].standard),
    `the quality standard should be ${certifications[0].standard}`,
  );
  assert.ok(narrative.includes(`more than ${weldingProcedures.count.toLocaleString("en-AU")}`));
  assert.ok(narrative.includes(`over ${monadelphous.years} years`));
  assert.doesNotMatch(
    narrative,
    /ISO 14001|ISO 45001/,
    "the HSE standards are named by the narrative above it",
  );
});

test("the assurance tiles are the three certifications plus the welding library", () => {
  assert.deepEqual(
    assuranceTiles.map((tile) => tile.value),
    [...certifications.map((certification) => certification.code), weldingProcedures.display],
  );
  assert.equal(assuranceTiles.length, 4);

  for (const certification of certifications) {
    const tile = assuranceTiles.find((entry) => entry.value === certification.code);
    assert.ok(tile, `${certification.code} needs a tile`);
    assert.equal(
      tile.label,
      certification.scope,
      `${certification.code} tile must reuse the approved scope`,
    );
  }
});

test("hydrostatic testing is claimed against the laboratory, not BMC", () => {
  assert.match(hydrostaticTesting, /NATA-accredited laboratories/);
  assert.match(hydrostaticTesting, /ISO\/IEC 17025/);
  assert.doesNotMatch(hydrostaticTesting, /BMC/);

  assert.match(hydrostaticTestingShort, /NATA-accredited laboratories/);
  assert.doesNotMatch(hydrostaticTestingShort, /BMC/);
});

test("workshop totals are derived from the three workshop records", () => {
  assert.equal(workshops.length, 3);
  assert.equal(workshopFacts.count, 3);
  assert.equal(workshopFacts.countWord, "Three");
  assert.equal(sum(workshops.map((workshop) => workshop.floorAreaSqm)), 6_900);
  assert.equal(workshopFacts.undercoverAreaSqm, 6_900);
  assert.equal(workshopFacts.undercoverArea, "6,900 m²");
  assert.equal(workshopFacts.hardstandAreaSqm, 14_000);
  assert.equal(workshopFacts.hardstandArea, "14,000 m²");
  assert.equal(workshopFacts.acres, 13);
});

test("workshop specs render from numeric records with a space before m²", () => {
  const specs = workshops.flatMap((workshop) => workshopSpecs(workshop));
  assert.ok(specs.length >= workshops.length);
  for (const spec of specs) {
    assert.match(spec.value, /^\d{1,3}(,\d{3})* m²$/, `badly formatted area: ${spec.value}`);
  }
  assert.ok(specs.some((spec) => spec.value === "1,800 m²"));
  assert.ok(specs.some((spec) => spec.value === "8,000 m²"));
});

test("workshop copy never conflates acreage with the undercover area", () => {
  const copies: string[] = Object.values(workshopCopy).filter(
    (value) => typeof value === "string",
  );
  assert.ok(copies.length > 0);

  for (const copy of copies) {
    assert.doesNotMatch(copy, /13 acres? of workshops?/i, copy);
    assert.doesNotMatch(copy, /(13|thirteen) acres? of (undercover|workshop)/i, copy);
    assert.doesNotMatch(copy, /undercover[^.]*\b(13|thirteen)[- ]acres?\b/i, copy);
    for (const sentence of copy.split(/(?<=[.!?])\s+/)) {
      if (/\b(13|thirteen)[- ]acres?\b/i.test(sentence)) {
        assert.doesNotMatch(
          sentence,
          /acres? of (undercover|workshop)/i,
          `acreage must not stand for floor area: ${sentence}`,
        );
      }
    }
  }
});

test("the delivery snapshot carries the six approved figures in order", () => {
  assert.deepEqual(
    snapshotStats.map((item) => item.value),
    ["180+", "3", "ISO", "2003", "6,900 m²", "2,100+"],
  );
  assert.deepEqual(
    snapshotStats.map((item) => item.label),
    [
      "Local people",
      "Morwell workshops",
      certificationCodes,
      "Established",
      "Undercover workshop area",
      "Welding procedures",
    ],
  );
  assert.equal(certificationCodes, "9001 · 14001 · 45001");
});

test("claims the ticket does not mandate stay shaped, not pinned", () => {
  // Apprentice figures and audit frequency remain [REVIEW], so assert their
  // shape only: pinning them would turn unapproved numbers into a contract.
  assert.ok(
    Number.isInteger(apprentices.current) && apprentices.current > 0,
    `apprentices.current should be a positive integer: ${apprentices.current}`,
  );
  assert.match(apprentices.intakePerYear, /^\d+\s*[–-]\s*\d+$/, apprentices.intakePerYear);
  assert.match(audits.perYear, /^\d+\s*[–-]\s*\d+$/, audits.perYear);
  assert.match(yearsDelivering.display, /^\d[\d,]*\+?$/, yearsDelivering.display);
  assert.match(monadelphous.yearsDisplay, /^\d[\d,]*\+?$/, monadelphous.yearsDisplay);
  assert.match(monadelphous.peopleDisplay, /^\d[\d,]*\+?$/, monadelphous.peopleDisplay);

  // Mandated by the ticket: keep these exact.
  assert.equal(established.display, "2003");
  assert.equal(weldingProcedures.display, "2,100+");
});

test("the civil continuous pour is a rating with its display derived", () => {
  assert.deepEqual(civil.largestPour, {
    value: 740,
    unit: "m³",
    display: "740 m³",
  });
});

test("the electrical capability figures publish the mandated display values", () => {
  // Mandated by ticket 117 from the 2026 statement: the workshop range and
  // on-site limit (p.12), the HV test compound (p.5) and the stator winding
  // test voltage (p.12).
  assert.deepEqual(hvPlant.workshopTransformerKva, {
    value: 5,
    unit: "kVA",
    display: "5 kVA",
  });
  assert.deepEqual(hvPlant.workshopTransformerMva, {
    value: 80,
    unit: "MVA",
    display: "80 MVA",
  });
  assert.deepEqual(hvPlant.onSiteTransformerMva, {
    value: 600,
    unit: "MVA",
    display: "600 MVA",
  });
  assert.deepEqual(hvPlant.testCompoundKv, {
    value: 100,
    unit: "kV",
    display: "100 kV",
  });
  assert.deepEqual(testing.statorWindingTestKv, {
    value: 25,
    unit: "kV AC",
    display: "25 kV AC",
  });
});

const sourceRoot = "src";
const claimSetPath = "src/data/claims.ts";
/**
 * The generated image manifest's numbers are pixel sizes and byte counts, not
 * claims, so a source image that happens to be 2100px wide is not a leak. It is
 * left out of the scan below.
 */
const forbiddenClaimLiterals = [
  "99%",
  "140+",
  "180+",
  "6,900",
  "6900",
  "13 acres",
  "2,100",
  "2100",
  "9,000",
  "9000",
  "16 apprentices",
  "3-4",
  "ISO 9001",
  "ISO 14001",
  "ISO 45001",
  "50+",
  "20+ years",
  "three to four",
  "more than 20 years",
  "over 20 years",
  "twenty years",
  "50 years",
  "thirteen",
  "sixteen",
  "5 kVA",
  "80 MVA",
  "600 MVA",
  "100 kV",
  "25 kV",
  "740 m",
  "4021/OT",
];

/** Every source file the claims guard scans, as repo-relative paths. */
const scannedFiles = scan({
  root: sourceRoot,
  include: "**/*.{ts,tsx}",
  exclude: [
    "data/claims.ts",
    "data/image-manifest.ts",
    "**/*.test.ts",
    "**/*.test.tsx",
  ],
}).map((line) => `${sourceRoot}/${line.file}`);

test("no source outside the claim set hardcodes a published claim", () => {
  const files = [...new Set(scannedFiles)];
  assert.ok(files.length > 0, "expected to scan the source tree");
  assert.ok(files.includes("src/data/site.ts"), "the scan should reach data modules too");
  assert.ok(!files.includes(claimSetPath), "the claim set is the source of truth");

  const failures: string[] = [];
  for (const file of files) {
    const source = (readSource(sourceRoot, file.slice(`${sourceRoot}/`.length)) ?? "").toLowerCase();
    for (const literal of forbiddenClaimLiterals) {
      const index = source.indexOf(literal.toLowerCase());
      if (index === -1) {
        continue;
      }
      const line = source.slice(0, index).split("\n").length;
      failures.push(`${file}:${line} hardcodes "${literal}"`);
    }
  }

  assert.deepEqual(failures, [], `claim literals found outside ${claimSetPath}:\n${failures.join("\n")}`);
});

test("the contact and careers strips read their figures from the claim set", () => {
  assert.deepEqual(
    contactStats.map((item) => [item.value, item.label]),
    [
      [headcount.display, `Local ${headcount.label}`],
      [String(apprentices.current), "Apprentices today"],
      [apprentices.intakePerYear, "New apprentices each year"],
      [yearsDelivering.display, "Years of local delivery"],
    ],
  );
  assert.deepEqual(
    careersStats.map((item) => [item.value, item.label]),
    [
      [headcount.display, `Local ${headcount.label}`],
      [yearsDelivering.display, yearsDelivering.label],
      [String(workshopFacts.count), "Morwell workshops"],
      [monadelphous.peopleDisplay, "Monadelphous network"],
    ],
  );
});

test("the apprentice sentence is one template on the claim set's figures", () => {
  assert.ok(apprenticeCopy.programme.startsWith(String(apprentices.current)), apprenticeCopy.programme);
  assert.ok(apprenticeCopy.programme.includes(apprentices.intakePerYear), apprenticeCopy.programme);
  assert.ok(apprenticeCopy.intake.includes(String(apprentices.current)), apprenticeCopy.intake);
  assert.ok(apprenticeCopy.intake.includes(apprentices.intakeWords), apprenticeCopy.intake);
  assert.ok(
    apprenticeCopy.localInvestment.includes(apprentices.intakePerYear),
    apprenticeCopy.localInvestment,
  );

  const localInvestment = communityTiles.find((tile) => tile.title === "Local investment");
  assert.ok(localInvestment, "the community cards keep a local investment tile");
  assert.equal(localInvestment.copy, apprenticeCopy.localInvestment);
});

test("the How We Work copy lives in its data module, not the page", () => {
  assert.deepEqual(safetyPillars.map((pillar) => pillar.title), [
    "Nine golden safety rules",
    "Qualified people",
    "Subcontractor controls",
    "Independent auditing",
  ]);
  for (const pillar of safetyPillars) {
    assert.equal(typeof pillar.icon, "object", `${pillar.title} needs an icon component`);
    assert.ok(pillar.copy.trim().length > 0, `${pillar.title} needs copy`);
  }
  assert.ok(
    safetyPillars.some((pillar) => pillar.copy.includes(audits.perYearWords)),
    "the audit frequency reads from the claim set",
  );

  const bulletCopies = qualityBullets.map((bullet) => bullet.copy);
  assert.equal(qualityBullets.length, 4);
  for (const bullet of qualityBullets) {
    assert.equal(typeof bullet.icon, "object", "each bullet carries its icon");
    assert.ok(bullet.copy.trim().length > 0);
  }
  assert.ok(bulletCopies.includes(hydrostaticTesting), "the hydrostatic claim is not restated");

  const page = readSource(sourceRoot, "app/how-we-work/page.tsx") ?? "";
  assert.match(page, /from "@\/data\/how-we-work"/, "/how-we-work/ imports the copy module");
  assert.doesNotMatch(page, /\bconst (safetyPillars|qualityBullets)\b/, "no page-local copy array");
});

/**
 * A published figure must reach a page through its stat export. A page that
 * builds a `{ value, label }[]` itself has bypassed `claims.ts`, which is how
 * the contact and careers strips drifted before ticket 231.
 */
test("no page builds its own stat strip from literals", () => {
  const lines = scan({ root: sourceRoot, include: "app/**/page.tsx" });
  const offenders = lines
    .filter((line) => /^\s*(const|let)\s+\w+[^=]*=\s*\[\s*$/.test(line.text))
    .filter((line) => {
      const next = lines.find(
        (candidate) => candidate.file === line.file && candidate.line === line.line + 1,
      );
      return next ? /\bvalue:/.test(next.text) : false;
    })
    .map((line) => line.where);

  assert.deepEqual(
    offenders,
    [],`stat rows built in a page instead of an export in ${claimSetPath}:\n${offenders.join("\n")}`,
  );
});
