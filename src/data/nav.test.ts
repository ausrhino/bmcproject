import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  bar,
  capabilitiesMenu,
  capabilityNavigation,
  column,
  companyMenu,
  drawerMenu,
  navPages,
} from "./nav.ts";

const srcRoot = fileURLToPath(new URL("../", import.meta.url));

const labels = (pages: readonly { label: string }[]) =>
  pages.map((page) => page.label);

test("the bar reads Home, Capabilities, Projects, Careers, then the Company menu", () => {
  assert.deepEqual(
    bar().map((item) =>
      item.kind === "menu" ? `[${item.page.label}]` : item.page.label,
    ),
    ["Home", "[Capabilities]", "Projects", "Careers", "[Company]"],
  );

  const menus = bar().flatMap((item) => (item.kind === "menu" ? [item] : []));
  assert.deepEqual(
    menus.map((menu) => menu.menu),
    ["capabilities", "company"],
  );
  assert.equal(
    menus[0].page.href,
    "/capabilities/",
    "the Capabilities trigger opens the landing page",
  );
  assert.equal(
    menus[1].page.href,
    undefined,
    "the Company trigger has no page of its own and only opens its panel",
  );
});

test("a page is named once, with one route, and carries a label", () => {
  const pages = [...navPages, ...capabilityNavigation].filter(
    (page) => page.href,
  );
  const hrefs = pages.map((page) => page.href as string);
  assert.equal(new Set(hrefs).size, hrefs.length, "no route is listed twice");

  for (const page of navPages) {
    assert.ok(page.label.trim(), "every nav page has a label");
    if (page.href) {
      assert.ok(
        page.href.startsWith("/") && page.href.endsWith("/"),
        `${page.href} is a trailing-slash route`,
      );
    }
  }
});

test("every page the site serves is in the model", () => {
  const pages = [
    "about",
    "capabilities",
    "careers",
    "community",
    "contact",
    "governance",
    "how-we-work",
    "privacy",
    "projects",
  ];
  const modelled = new Set(
    [...navPages, ...capabilityNavigation]
      .map((page) => page.href)
      .filter(Boolean),
  );

  assert.ok(modelled.has("/"), "the home page is in the model");
  for (const page of pages) {
    assert.ok(existsSync(join(srcRoot, "app", page, "page.tsx")), `${page} exists`);
    assert.ok(modelled.has(`/${page}/`), `/${page}/ is named in the nav model`);
  }
});

test("the bar's Company menu is alphabetical and tails with the privacy page", () => {
  const menu = companyMenu().map((page) => page.label);
  assert.deepEqual(
    [...menu.slice(0, -1)].sort(),
    menu.slice(0, -1),
    "the Company pages read alphabetically",
  );
  assert.equal(menu.at(-1), "Privacy Policy", "the privacy page tails the menu");
  assert.ok(
    companyMenu().every((page) => page.href),
    "the disclosure is not one of its own entries",
  );
  assert.deepEqual(
    [...bar().flatMap((item) => (item.kind === "page" ? [item.page.label] : []))].sort(),
    ["Careers", "Home", "Projects"],
    "the flat bar links keep their own bar order",
  );
});

test("the Company column is alphabetical and drops the privacy page", () => {
  assert.deepEqual(labels(column()), [
    "Careers",
    "Community",
    "Contact Us",
    "Governance",
    "How We Work",
    "Projects",
    "Who We Are",
  ]);
  for (const page of column()) {
    assert.ok(
      page.description,
      `${page.label} carries a description for the 404 card`,
    );
  }
});

test("the drawer shows the privacy page even though the column drops it", () => {
  assert.ok(
    companyMenu().some((page) => page.href === "/privacy/"),
    "the privacy page stays reachable from the Company menu",
  );
  assert.ok(
    !column().some((page) => page.label === "Privacy Policy"),
    "the footer column does not repeat the privacy link it prints below",
  );
});

test("the drawer's Company group is the column plus the privacy page", () => {
  assert.deepEqual(labels(drawerMenu()), [
    "Careers",
    "Community",
    "Contact Us",
    "Governance",
    "How We Work",
    "Projects",
    "Who We Are",
    "Privacy Policy",
  ]);
  assert.equal(
    drawerMenu().at(-1)?.href,
    "/privacy/",
    "the privacy link closes the group, above the contact call to action",
  );
});

test("the capability menu is the one published list, in alphabetical order", () => {
  assert.equal(capabilitiesMenu(), capabilityNavigation);
  assert.deepEqual(labels(capabilityNavigation), [
    "Access Solutions",
    "Civil",
    "Electrical & Instrumentation",
    "Fabrication",
    "High Voltage Plant Services",
    "Plant & Equipment Servicing",
    "Structural, Mechanical & Piping",
    "Testing and Commissioning Services",
  ]);
});
