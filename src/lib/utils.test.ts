import { test } from "node:test";
import assert from "node:assert/strict";
import { cn } from "./utils.ts";

/**
 * Guards the one class joiner.
 *
 * `tailwind-merge` reads a custom `bg-*` utility by its shape, so it treated the
 * blueprint and dot-grid textures as background colours and dropped the band's
 * teal fill next to them. Every `tone="dark"` band then rendered as a grid on
 * the page surface with near-white copy on it - the tint was gone, and only a
 * human looking at the page noticed, because the markup was right at source.
 * These cases pin the pairing at the joiner every component goes through.
 */
test("a fill and its texture survive the class join, in either order", () => {
  for (const [fill, texture] of [
    ["bg-background", "bg-blueprint"],
    ["bg-card", "bg-blueprint"],
    ["bg-background", "bg-dotgrid"],
  ]) {
    assert.match(cn(fill, texture), new RegExp(`${fill}\\b`), `${fill} is kept before ${texture}`);
    assert.match(cn(texture, fill), new RegExp(`${fill}\\b`), `${fill} is kept after ${texture}`);
  }
});

test("the ink band keeps its fill, its texture and its colours together", () => {
  const joined = cn(
    "overflow-x-hidden",
    "dark bg-background bg-blueprint text-foreground",
    "py-8 sm:py-12",
  );
  for (const token of ["dark", "bg-background", "bg-blueprint", "text-foreground"]) {
    assert.ok(joined.split(" ").includes(token), `${token} survives the join`);
  }
});

test("a later fill still replaces an earlier one", () => {
  assert.equal(cn("bg-background", "bg-card"), "bg-card");
  assert.equal(cn("text-foreground", "text-muted-foreground"), "text-muted-foreground");
});
