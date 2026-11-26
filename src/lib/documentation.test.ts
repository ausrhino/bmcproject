import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { capabilities } from "../data/capabilities.ts";
import { contact } from "../data/contact.ts";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

const glossary = read("GLOSSARY.md");
const agentRules = read("CLAUDE.md");
const designDecision = read("docs/adr/0002-design-direction.md");

test("the glossary names the eight capabilities exactly as the data model does", () => {
  const section = glossary.split("## Capabilities")[1]?.split("\n## ")[0];
  assert.ok(section, "GLOSSARY.md has a Capabilities section");

  const names = [...section.matchAll(/^- \*\*(.+?)\*\*/gm)].map((match) => match[1]);

  assert.deepEqual(names, capabilities.map((capability) => capability.name));
});

test("the glossary separates the estimating and service centre inboxes", () => {
  assert.ok(glossary.includes(contact.email.estimating), "estimating address");
  assert.ok(glossary.includes(contact.email.serviceCentre), "service centre address");
  assert.match(glossary, /estimating inbox/i);
  assert.match(glossary, /service centre inbox/i);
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
