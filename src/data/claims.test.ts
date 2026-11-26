import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  apprentices,
  audits,
  bsiMarkAlt,
  buildProofBar,
  certificationCodes,
  certificationList,
  certificationStandardList,
  certifications,
  established,
  headcount,
  impactStats,
  monadelphous,
  optionalProofFigures,
  snapshotStats,
  weldingProcedures,
  workshopCopy,
  workshopFacts,
  workshopSpecs,
  workshops,
  yearsDelivering,
} from "./claims.ts";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

test("no on-time delivery percentage is published", () => {
  const published = [
    ...snapshotStats,
    ...impactStats,
    ...buildProofBar(),
  ];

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

  const headcountRows = [...snapshotStats, ...impactStats].filter(
    (item) => item.value === headcount.display,
  );
  assert.ok(headcountRows.length > 0, "headcount should appear in snapshot or impact stats");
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

test("the proof bar defaults to the three approved figures in order", () => {
  const proofBar = buildProofBar();
  assert.deepEqual(
    proofBar.map((item) => item.value),
    ["2003", "6,900 m²", "2,100+"],
  );
  assert.deepEqual(
    proofBar.map((item) => item.label),
    ["Established", "Undercover workshop area", "Welding procedures"],
  );
  for (const item of proofBar) {
    assert.equal(typeof item.animate, "boolean", `${item.label} needs an animate flag`);
  }
});

test("unsupplied optional figures stay out of the proof bar", () => {
  assert.equal(optionalProofFigures.fleetSize, null);
  assert.equal(optionalProofFigures.majorOutagesPerYear, null);
  assert.equal(optionalProofFigures.peakWorkforce, null);
  assert.equal(buildProofBar().length, 3);
});

test("supplying an optional figure appends it without changing the defaults", () => {
  const defaults = buildProofBar();
  const withFleet = buildProofBar({ fleetSize: "40+" });

  assert.deepEqual(withFleet.slice(0, defaults.length), defaults);
  assert.equal(withFleet.length, 4);
  assert.equal(withFleet[3].value, "40+");
  assert.equal(withFleet[3].label, "Fleet size");
  assert.equal(withFleet[3].animate, true);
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

const sourceRoot = "src";
const claimSetPath = "src/data/claims.ts";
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
  "3–4",
  "ISO 9001",
  "50+",
  "20+ years",
  "three to four",
  "more than 20 years",
  "over 20 years",
  "twenty years",
  "50 years",
  "thirteen",
  "sixteen",
];

const toRepoPath = (path: string) => path.replaceAll("\\", "/");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = toRepoPath(join(directory, entry.name));
    if (entry.isDirectory()) {
      return sourceFiles(path);
    }
    if (path === claimSetPath || entry.name.endsWith(".test.ts")) {
      return [];
    }
    return entry.name.endsWith(".ts") || entry.name.endsWith(".tsx") ? [path] : [];
  });
}

test("no source outside the claim set hardcodes a published claim", () => {
  const files = sourceFiles(sourceRoot);
  assert.ok(files.length > 0, "expected to scan the source tree");
  assert.ok(files.includes("src/data/site.ts"), "the scan should reach data modules too");
  assert.ok(!files.includes(claimSetPath), "the claim set is the source of truth");

  const failures: string[] = [];
  for (const file of files) {
    const source = readFileSync(file, "utf8").toLowerCase();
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
