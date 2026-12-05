import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readSource } from "./source-scan.ts";
import { capabilities } from "../data/capabilities.ts";
import { contact } from "../data/contact.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

const glossary = read("GLOSSARY.md");
const agentRules = read("CLAUDE.md");
const designDecision = read("docs/adr/0002-design-direction.md");

test("the glossary names the eight capabilities exactly as the data model does", () => {
  const section = glossary.split("## Capabilities")[1]?.split("\n## ")[0];
  assert.ok(section, "GLOSSARY.md has a Capabilities section");

  const names = [...section.matchAll(/^- \*\*(.+?)\*\*/gm)].map((match) => match[1]);

  assert.deepEqual(names, capabilities.map((capability) => capability.name));
});

test("the capability statement reference exists and names every capability", () => {
  const path = ".docs/content/BMC-Capability-Statement-2026.md";

  assert.ok(
    existsSync(new URL(`../../${path}`, import.meta.url)),
    "the 2026 capability statement is transcribed into the repository",
  );

  const statement = read(path);

  for (const capability of capabilities) {
    assert.ok(statement.includes(capability.name), `statement reference names ${capability.name}`);
  }

  const pages = [...statement.matchAll(/^#{2,6} Statement p\.(\d+)/gm)].map((match) =>
    Number(match[1]),
  );
  assert.deepEqual(
    [...new Set(pages)].sort((a, b) => a - b),
    Array.from({ length: 25 }, (_, index) => index + 1),
    "the transcription marks every one of the statement's 25 pages",
  );

  // The map table names the capabilities on its own, so assert a sentence that
  // only the statement body carries: deleting the body must fail this test.
  assert.ok(
    statement.includes(
      "BMC has completed large concrete foundations of up to 740m3 placed in one continuous pour.",
    ),
    "the statement body carries its verbatim wording, not just the map table",
  );
});

test("the glossary separates the estimating and service centre inboxes", () => {
  assert.ok(glossary.includes(contact.email.estimating), "estimating address");
  assert.ok(glossary.includes(contact.email.serviceCentre), "service centre address");
  assert.match(glossary, /estimating inbox/i);
  assert.match(glossary, /service centre inbox/i);
});

test("the glossary and the intent ADR agree on the three contact intents", async () => {
  const { contactIntents } = await import("../data/contact.ts");
  const intentDecision = read("docs/adr/0009-contact-intents-live-in-a-module.md");

  assert.deepEqual(contactIntents, ["start", "service", "apply"]);
  for (const intent of contactIntents) {
    assert.ok(glossary.includes(`\`${intent}\``), `the glossary names the ${intent} intent`);
    assert.ok(intentDecision.includes(`\`${intent}\``), `the ADR names the ${intent} intent`);
  }
  assert.match(glossary, /contact intent/i);
  assert.match(intentDecision, /never send fleet or maintenance traffic to the estimating inbox/);
});

test("the glossary and the nav ADR agree on the one model and one row", () => {
  const navDecision = read("docs/adr/0010-one-nav-model-one-nav-row.md");

  assert.match(glossary, /src\/data\/nav\.ts/);
  assert.match(glossary, /NavLink/);
  assert.match(glossary, /ADR 0010/);

  for (const projection of ["bar()", "capabilitiesMenu()", "companyMenu()", "column()"]) {
    assert.ok(
      navDecision.includes(projection),
      `the nav ADR names ${projection}`,
    );
  }
  assert.match(navDecision, /desktop-menu\.ts.*untouched|`desktop-menu\.ts` is untouched/);
  assert.match(navDecision, /state side/);
});

test("the glossary states the legal-name rule for BMC and Monadelphous", () => {
  assert.match(glossary, /BMC Holdings \(Vic\) Pty Ltd/);
  assert.match(glossary, /Monadelphous Group Limited/);
  assert.match(glossary, /legal name/i);
});

test("the agent rules point at the design decision instead of the retired type system", () => {
  assert.ok(agentRules.includes("ADR 0002"));
  assert.ok(agentRules.includes("WCAG 2.2 AA"));
  assert.ok(agentRules.includes("→"), "the one arrow style is stated");
  assert.ok(
    !/Archivo|IBM Plex Mono|font-display/.test(agentRules),
    "CLAUDE.md no longer prescribes the retired typefaces",
  );
});

test("the design decision keeps the accessibility target and the measured contrast finding", () => {
  assert.match(designDecision, /WCAG 2\.2 AA/);
  assert.match(designDecision, /white text on lime/i);
  assert.match(designDecision, /3\.0:1/);
  assert.match(designDecision, /dark text on lime/i);
  assert.match(designDecision, /5\.0:1/);
});
