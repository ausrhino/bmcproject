import { test } from "node:test";
import assert from "node:assert/strict";
import { careersRolesIntro, roleGroups } from "./careers.ts";
import { getCapability } from "./capabilities.ts";

test("role groups are listed once each, in reading order", () => {
  assert.deepEqual(
    roleGroups.map((group) => group.title),
    [
      "Civil and earthworks",
      "Mechanical and fabrication",
      "Electrical and instrumentation",
      "Fleet and workshop",
      "Project and site leadership",
    ],
  );
});

test("every group carries a title, a description and enough roles to scan", () => {
  for (const group of roleGroups) {
    assert.ok(group.title.trim(), "group has a title");
    assert.ok(group.copy.trim(), `${group.title} has a description`);
    assert.ok(
      group.roles.length >= 3,
      `${group.title} lists at least three roles`,
    );
    for (const role of group.roles) {
      assert.ok(role.trim(), `${group.title} has no blank role`);
    }
  }
});

test("titles open on a capital and the rest of the heading is sentence case", () => {
  for (const group of roleGroups) {
    const [first, ...rest] = group.title.split(" ");
    assert.match(first, /^[A-Z]/, `${group.title} opens on a capital`);
    for (const word of rest) {
      // Proper nouns and acronyms are allowed; a stray capital mid-sentence is not.
      assert.match(
        word,
        /^[a-z]|^[A-Z]{2,}s?$|^(and|&)$/,
        `${group.title} keeps "${word}" in sentence case`,
      );
    }
  }
});

test("a role title appears in exactly one group", () => {
  const seen = new Map<string, string>();
  for (const group of roleGroups) {
    for (const role of group.roles) {
      const key = role.toLowerCase();
      const previous = seen.get(key);
      assert.equal(
        previous,
        undefined,
        `"${role}" is listed under both ${previous} and ${group.title}`,
      );
      seen.set(key, group.title);
    }
  }
});

test("every capability link resolves to a published page", () => {
  const linked = roleGroups.filter(
    (group): group is typeof group & { capabilitySlug: string } =>
      group.capabilitySlug !== undefined,
  );
  assert.ok(linked.length > 0, "at least one group links to its capability");
  for (const group of linked) {
    assert.ok(
      getCapability(group.capabilitySlug),
      `${group.title} links to a published capability`,
    );
  }
});

test("the intro says where to apply", () => {
  assert.match(careersRolesIntro, /Monadelphous Careers/);
});
