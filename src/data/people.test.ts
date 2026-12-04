import { test } from "node:test";
import assert from "node:assert/strict";
import { people, personHref } from "./people.ts";

test("the leadership team is the seven expected names in order", () => {
  assert.deepEqual(
    people.map((person) => person.name),
    [
      "Emma Baptist",
      "Brett Ryan",
      "Chris Monteleone",
      "Eric Barclay",
      "Darryl Soppe",
      "Geoff Kyle",
      "Jason Giblett",
    ],
  );
});

test("every person has a unique, kebab-case slug matching their name", () => {
  const slugs = people.map((person) => person.slug);
  assert.equal(new Set(slugs).size, slugs.length, "slugs must be unique");

  for (const person of people) {
    const derived = person.name.toLowerCase().replaceAll(" ", "-");
    assert.equal(person.slug, derived, `${person.name} should slug from its name`);
    assert.match(person.slug, /^[a-z]+(?:-[a-z]+)+$/, `bad slug: ${person.slug}`);
  }
});

test("the bio link is the person's anchor on the people page", () => {
  for (const person of people) {
    assert.equal(personHref(person), `/people/#${person.slug}`);
  }
});

test("a personal LinkedIn link is an https profile URL or absent", () => {
  for (const person of people) {
    if (person.linkedin === undefined) continue;
    assert.match(
      person.linkedin,
      /^https:\/\/www\.linkedin\.com\/in\/[a-z0-9-]+\/$/,
      `${person.name}'s LinkedIn link should be a full profile URL`,
    );
  }
});

test("each accountability summary is one short line, not a second bio", () => {
  for (const person of people) {
    const summary = person.summary.trim();
    assert.ok(summary.length > 0, `${person.name} needs a summary`);
    assert.ok(
      summary.length <= 88,
      `${person.name}'s summary is too long for one line: ${summary.length} characters`,
    );
    assert.doesNotMatch(summary, /\.$/, `${person.name}'s summary is a fragment`);
    assert.notEqual(summary, person.bio, `${person.name}'s summary must be shorter than the bio`);
  }
});
