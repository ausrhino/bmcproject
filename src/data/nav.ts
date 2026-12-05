import {
  capabilitiesHref,
  capabilityHref,
  publishedCapabilities,
} from "./capabilities.ts";

/**
 * The site's navigation model.
 *
 * A page is named once, with its route and its label, and the two orders the
 * site shows — the desktop bar and the Company column — are projections of
 * that list. The header, the drawer, the footer and the 404 import a
 * projection instead of assembling their own lists, so a page cannot be linked
 * from one surface and forgotten on another, and a label or a route changes
 * here once.
 *
 * `desktop-menu.ts` beside it is the state side of the same header (which
 * dropdown is open and what opened it); this file is the content side. Both are
 * pure, so the suites can check them without a DOM.
 */
export type NavPage = {
  /** The label the page is shown under, everywhere it is listed. */
  label: string;
  /**
   * The route the label links to, trailing slash included. Absent only for the
   * Company trigger, which is a disclosure with no page of its own.
   */
  href?: string;
  /**
   * Where the bar puts the page. A menu names the disclosure's key, so the
   * landing page a menu opens is represented in the bar by that trigger.
   */
  bar: "home" | "capabilities" | "before-company" | "company" | "after-company";
  /**
   * Whether the page joins the Company column, the 404 and the Company menu in
   * the drawer and the desktop bar. `omitted` stays out of the footer's column
   * because the footer prints its own privacy link beside the copyright line,
   * so repeating it there would double it — but it still tails the Company
   * menu, so the privacy policy is reachable from the menu itself.
   */
  column: "column" | "omitted";
  /**
   * Set on a bar entry the header renders as a disclosure rather than a link:
   * the Capabilities trigger (which also opens the landing page) and the
   * Company trigger (which has no page of its own).
   */
  menu?: "capabilities" | "company";
  /** The one-line description a destination card or a menu entry can show. */
  description?: string;
};

/** A page a list can link: everything a `NavPage` carries, plus its route. */
export type NavListPage = NavPage & { href: string };

/**
 * A bar disclosure: a page with a menu key that the bar renders as a trigger.
 * The Capabilities trigger opens its landing page; the Company one carries no
 * route.
 */
export type MenuTrigger = NavPage & { menu: "capabilities" | "company" };

/**
 * Every page the site navigates to, in the client's reading order: Home, the
 * capabilities landing page, the two flat pages, then the company pages.
 *
 * Items marked [REVIEW] in `data/site.ts` and `data/capabilities.ts` keep their
 * review notes there; a page's label, route and order all live in this entry.
 */
export const navPages: readonly NavPage[] = [
  { label: "Home", href: "/", bar: "home", column: "omitted" },
  {
    label: "Capabilities",
    href: capabilitiesHref,
    bar: "capabilities",
    column: "omitted",
    menu: "capabilities",
  },
  {
    label: "Projects",
    href: "/projects/",
    bar: "before-company",
    column: "column",
    description: "Projects delivered across Gippsland industry",
  },
  {
    label: "Careers",
    href: "/careers/",
    bar: "before-company",
    column: "column",
    description: "Trades, engineering and workshop roles",
  },
  {
    label: "Who We Are",
    href: "/about/",
    bar: "company",
    column: "column",
    description: "Our story, principles and values",
  },
  {
    label: "Contact Us",
    href: "/contact/", // nav-label
    bar: "company",
    column: "column",
    description: "Talk to the team that delivers",
  },
  {
    label: "How We Work",
    href: "/how-we-work/",
    bar: "company",
    column: "column",
    description: "Safety, quality and delivery systems",
  },
  {
    label: "Community",
    href: "/community/",
    bar: "company",
    column: "column",
    description: "Investing back into Gippsland",
  },
  {
    label: "Governance",
    href: "/governance/",
    bar: "company",
    column: "column",
    description: "Corporate governance and integrity",
  },
  {
    label: "Privacy Policy",
    href: "/privacy/",
    bar: "company",
    column: "omitted",
  },
  // The Company disclosure: the label is the trigger and the panel is its
  // contents, so the entry carries no route of its own.
  { label: "Company", bar: "company", column: "omitted", menu: "company" },
];

/**
 * The capability menu, alphabetical by name so the bar, the mobile sheet and
 * the footer column read the same way. The capabilities landing page keeps the
 * editorial order in `publishedCapabilities`.
 */
export const capabilityNavigation: readonly NavListPage[] = byLabel(
  publishedCapabilities.map((capability) => ({
    label: capability.name,
    href: capabilityHref(capability.slug),
    bar: "capabilities" as const,
    column: "omitted" as const,
    description: capability.navDescription,
  })),
);

/**
 * The bar's Capabilities disclosure opens the landing page; the Company one has
 * no page of its own, so its entry carries no route.
 */
const isLinkable = (page: NavPage): page is NavListPage =>
  typeof page.href === "string";

/** Alphabetical by label. */
function byLabel(pages: readonly NavListPage[]): NavListPage[] {
  return [...pages].sort((a, b) => a.label.localeCompare(b.label));
}

/** The pages the bar puts at one position, in reading order. */
function barPages(where: NavPage["bar"]): NavListPage[] {
  return navPages.filter(
    (page): page is NavListPage => page.bar === where && isLinkable(page),
  );
}

/**
 * The bar's Company disclosure: the company pages and the two flat pages,
 * alphabetical, tailed by the page kept out of the footer column (the privacy
 * policy). The trigger with no route is not one of the menu's entries.
 */
const companyMenuPages: readonly NavListPage[] = [
  ...byLabel(
    navPages.filter(
      (page): page is NavListPage =>
        page.bar === "company" && page.column === "column" && isLinkable(page),
    ),
  ),
  ...navPages.filter(
    (page): page is NavListPage =>
      page.bar === "company" && page.column === "omitted" && isLinkable(page),
  ),
];

/** The pages every Company column shows, alphabetical. */
const columnPages: readonly NavListPage[] = byLabel(
  navPages.filter(
    (page): page is NavListPage =>
      page.column === "column" && isLinkable(page),
  ),
);

/**
 * The drawer's Company group: the column the footer prints, tailed by the page
 * the column omits (the privacy policy). The drawer wants both, because a
 * phone has no second place to put the privacy link, while the footer prints
 * its own beside the copyright line.
 */
const drawerPages: readonly NavListPage[] = [
  ...columnPages,
  ...navPages.filter(
    (page): page is NavListPage =>
      page.bar === "company" && page.column === "omitted" && isLinkable(page),
  ),
];

/**
 * The desktop bar, in reading order: Home, the Capabilities disclosure, the
 * flat pages, then the Company disclosure and anything after it. Each item is
 * a page, or a disclosure the header renders as a menu.
 */
export type BarItem =
  | { kind: "page"; page: NavListPage }
  | { kind: "menu"; menu: "capabilities" | "company"; page: MenuTrigger };

/** The bar as the header renders it. */
export function bar(): BarItem[] {
  const [home] = barPages("home");
  const triggers = navPages.filter(
    (page): page is MenuTrigger => "menu" in page,
  );
  const trigger = (menu: MenuTrigger["menu"]) => {
    const found = triggers.find((page) => page.menu === menu);
    if (!found) throw new Error(`The bar has no ${menu} disclosure in the nav model`);
    return found;
  };

  return [
    { kind: "page", page: home },
    { kind: "menu", menu: "capabilities", page: trigger("capabilities") },
    ...barPages("before-company").map(
      (page) => ({ kind: "page" as const, page }),
    ),
    { kind: "menu", menu: "company", page: trigger("company") },
    ...barPages("after-company").map(
      (page) => ({ kind: "page" as const, page }),
    ),
  ];
}

/** The pages the Capabilities disclosure opens. */
export function capabilitiesMenu(): readonly NavListPage[] {
  return capabilityNavigation;
}

/**
 * The pages the Company disclosure opens, in menu order — the company pages a
 * visitor can reach from the bar, tailed by the privacy policy.
 */
export function companyMenu(): readonly NavListPage[] {
  return companyMenuPages;
}

/**
 * The Company column the footer and the 404 print, alphabetical. The privacy
 * policy is left out on purpose: the footer prints its own privacy link beside
 * the copyright line, so listing it here as well would show it twice. The
 * drawer reads `drawerMenu()`, which tails this column with it, and the desktop
 * Company disclosure reads `companyMenu()`.
 */
export function column(): readonly NavListPage[] {
  return columnPages;
}

/** The drawer's Company group: the column, plus the privacy policy. */
export function drawerMenu(): readonly NavListPage[] {
  return drawerPages;
}
