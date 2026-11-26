import { test } from "node:test";
import assert from "node:assert/strict";
import { collectRoutes, expandDynamicRoutes } from "./routes.ts";

test("page files map to trailing-slash routes, root included", () => {
  assert.deepEqual(
    collectRoutes(["page.tsx", "about/page.tsx", "capabilities/page.tsx"]).staticRoutes,
    ["/", "/about/", "/capabilities/"],
  );
});

test("route groups drop out of the URL, private folders and non-page files are skipped", () => {
  assert.deepEqual(
    collectRoutes([
      "(marketing)/governance/page.tsx",
      "_drafts/page.tsx",
      "about/layout.tsx",
      "sitemap.ts",
    ]),
    { staticRoutes: ["/governance/"], dynamicRoutes: [] },
  );
});

test("dynamic pages are reported separately instead of dropped", () => {
  assert.deepEqual(
    collectRoutes([
      "capabilities/page.tsx",
      "capabilities/[slug]/page.tsx",
      "(x)/news/[year]/[slug]/page.tsx",
      "_drafts/[id]/page.tsx",
    ]),
    {
      staticRoutes: ["/capabilities/"],
      dynamicRoutes: ["/capabilities/[slug]/", "/news/[year]/[slug]/"],
    },
  );
});

test("Windows separators are accepted and routes come back sorted and unique", () => {
  assert.deepEqual(
    collectRoutes([
      "projects\\page.tsx",
      "(a)\\about\\page.tsx",
      "about/page.tsx",
      "page.tsx",
      "capabilities\\[slug]\\page.tsx",
    ]),
    { staticRoutes: ["/", "/about/", "/projects/"], dynamicRoutes: ["/capabilities/[slug]/"] },
  );
});

test("dynamic routes expand to the concrete URLs their expander gives", () => {
  assert.deepEqual(
    expandDynamicRoutes(["/capabilities/[slug]/"], {
      "/capabilities/[slug]/": () => ["/capabilities/shutdowns/", "/capabilities/fabrication/"],
    }),
    ["/capabilities/shutdowns/", "/capabilities/fabrication/"],
  );
});

test("a dynamic route with no expander fails the build by name", () => {
  assert.throws(
    () =>
      expandDynamicRoutes(["/capabilities/[slug]/", "/news/[slug]/"], {
        "/capabilities/[slug]/": () => [],
      }),
    /\/news\/\[slug\]\//,
  );
});
