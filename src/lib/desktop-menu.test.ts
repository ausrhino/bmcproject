import { test } from "node:test";
import assert from "node:assert/strict";
import {
  closeMenu,
  openMenu,
  shouldOpenOnFocus,
  toggleMenu,
  type MenuState,
} from "./desktop-menu.ts";

type Menu = "capabilities" | "company";

const closed: MenuState<Menu> = { open: null, openedBy: null };

test("openMenu opens the menu with the given source", () => {
  assert.deepEqual(openMenu(closed, "capabilities", "hover"), {
    open: "capabilities",
    openedBy: "hover",
  });
  assert.deepEqual(openMenu(closed, "company", "focus"), {
    open: "company",
    openedBy: "focus",
  });
});

test("clicking a trigger while nothing is open opens it as a click", () => {
  assert.deepEqual(toggleMenu(closed, "capabilities"), {
    open: "capabilities",
    openedBy: "click",
  });
});

test("clicking a hover-opened menu pins it open instead of closing it", () => {
  const hovered = openMenu(closed, "capabilities", "hover");
  assert.deepEqual(toggleMenu(hovered, "capabilities"), {
    open: "capabilities",
    openedBy: "click",
  });
});

test("clicking a focus-opened menu pins it open instead of closing it", () => {
  const focused = openMenu(closed, "company", "focus");
  assert.deepEqual(toggleMenu(focused, "company"), {
    open: "company",
    openedBy: "click",
  });
});

test("the second click on a pinned menu closes it", () => {
  const pinned = openMenu(closed, "capabilities", "click");
  assert.deepEqual(toggleMenu(pinned, "capabilities"), closed);
});

test("clicking another trigger switches to it as a click", () => {
  const hovered = openMenu(closed, "capabilities", "hover");
  assert.deepEqual(toggleMenu(hovered, "company"), {
    open: "company",
    openedBy: "click",
  });
});

test("a stale close for a different menu leaves the open menu alone", () => {
  const state = openMenu(closed, "company", "hover");
  assert.equal(closeMenu(state, "capabilities"), state);
});

test("closing the open menu resets it to closed", () => {
  const state = openMenu(closed, "capabilities", "click");
  assert.deepEqual(closeMenu(state, "capabilities"), closed);
});

test("visible keyboard focus opens a menu", () => {
  assert.equal(
    shouldOpenOnFocus({ focusVisible: true, suppressed: false }),
    true,
  );
});

test("mouse or touch focus does not open a menu", () => {
  assert.equal(
    shouldOpenOnFocus({ focusVisible: false, suppressed: false }),
    false,
  );
});

test("suppressed focus does not reopen a menu after Escape", () => {
  assert.equal(
    shouldOpenOnFocus({ focusVisible: true, suppressed: true }),
    false,
  );
});

test("suppressed non-visible focus stays closed", () => {
  assert.equal(
    shouldOpenOnFocus({ focusVisible: false, suppressed: true }),
    false,
  );
});
