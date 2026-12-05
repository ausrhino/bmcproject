import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import {
  capabilitiesHref,
  capabilityHref,
  getCapability,
  publishedCapabilities,
} from "../data/capabilities.ts";
import { canonicalPath } from "./metadata.ts";
import { collectRoutes, expandDynamicRoutes } from "./routes.ts";
import { collectSitemapRoutes } from "./sitemap-routes.ts";
import { readSource } from "./source-scan.ts";

const appDir = fileURLToPath(new URL("../app", import.meta.url));
const dataDir = fileURLToPath(new URL("../data", import.meta.url));
const pageFiles = readdirSync(appDir, { recursive: true, encoding: "utf8" });

/** The trailing-slash route a page file's directory serves. */
function routeFromPageFile(file: string): string {
  const segments = file
    .split(/[\\/]/)
    .slice(0, -1)
    .filter((segment) => !(segment.startsWith("(") && segment.endsWith(")")));
  return segments.length ? `/${segments.join("/")}/` : "/";
}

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

test("the sitemap's route set equals the router's, expanded through the capability data", () => {
  const { staticRoutes } = collectRoutes(pageFiles);
  const expected = [
    ...staticRoutes,
    ...publishedCapabilities.map((capability) => capabilityHref(capability.slug)),
  ].sort();

  assert.deepEqual([...collectSitemapRoutes(pageFiles)].sort(), expected);
  assert.equal(
    publishedCapabilities.length,
    8,
    "the capability expansion follows the published list",
  );
});

test("the sitemap never advertises the 404, a framework path or an asset", () => {
  const routes = collectSitemapRoutes(pageFiles);

  assert.ok(routes.length >= 18, "every public route is listed");

  for (const route of routes) {
    assert.doesNotMatch(route, /(^|\/)404\/?$/, `${route} is the not-found route`);
    assert.doesNotMatch(route, /(^|\/)_(next|not-found)(\/|$)/, `${route} is internal`);
    assert.doesNotMatch(route, /\.\w+$/, `${route} is a file, not a page`);
  }
});

test("every page's metadata path equals the route its directory serves", () => {
  const pages = pageFiles.filter((file) => file.split(/[\\/]/).pop() === "page.tsx");
  assert.ok(pages.length >= 11, "the page set is discovered from src/app");
  const sitemapRoutes = collectSitemapRoutes(pageFiles);

  for (const file of pages) {
    const source = readSource(appDir, file) ?? "";
    const route = routeFromPageFile(file);
    const declared = source.match(/\bpath:\s*([^,\n]+)/)?.[1]?.trim();
    assert.ok(declared, `${file} declares a metadata path`);

    if (route.includes("[")) {
      const slugPath = declared.match(/^capabilityHref\((\w+)\.slug\)$/);
      assert.ok(
        slugPath,
        `${file} canonicalises the capability slug, not a literal or a bare function name`,
      );
      const [parameter] = slugPath.slice(1);
      assert.match(
        source,
        new RegExp(`const ${parameter} = getCapability\\(\\(await params\\)\\.slug\\)`),
        `${file} builds the path from the capability it resolved`,
      );
      assert.match(
        source,
        /generateStaticParams\(\)\s*\{[\s\S]*?publishedCapabilities\.map/,
        `${file} only serves published capabilities`,
      );
      for (const capability of publishedCapabilities) {
        const href = capabilityHref(capability.slug);
        assert.ok(sitemapRoutes.includes(href), `${href} is a real published route`);
      }
      continue;
    }

    const value =
      declared === "capabilitiesHref"
        ? capabilitiesHref
        : declared.startsWith('"')
          ? declared.slice(1, -1)
          : null;

    assert.equal(value, route, `${file} declares the route its directory serves`);
    assert.equal(
      canonicalPath(value, true),
      route,
      `${file} canonicalises to the route it serves, not another page`,
    );
    assert.equal(
      canonicalPath(value, false),
      null,
      `${file} claims no canonical when there is no public origin`,
    );
  }
});

/**
 * Meta descriptions still awaiting CJ's sign-off on issue 127: the eight
 * capability intros are client-supplied paragraphs that run 266-484
 * characters, and four core pages sit just over 160. Each entry is removed as
 * its shorter copy lands, and the guard then holds that route to 30-160 like
 * every other; this list only shrinks. A new page over the limit fails,
 * allowlisted or not.
 */
const DESCRIPTIONS_AWAITING_SIGN_OFF = new Set([
  "/capabilities/fabrication/",
  "/capabilities/civil/",
  "/capabilities/structural-mechanical-piping/",
  "/capabilities/electrical-instrumentation/",
  "/capabilities/high-voltage-plant-services/",
  "/capabilities/testing-commissioning/",
  "/capabilities/access-solutions/",
  "/capabilities/plant-equipment-servicing/",
  "/projects/",
  "/how-we-work/",
  "/careers/",
  "/governance/",
]);

/** The page's description expression inside its `buildPageMetadata` call. */
function descriptionExpression(file: string, source: ts.SourceFile): ts.Expression {
  let call: ts.CallExpression | undefined;
  const findCall = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "buildPageMetadata"
    ) {
      call = node;
    }
    ts.forEachChild(node, findCall);
  };
  findCall(source);

  const argument = call?.arguments[0];
  const property =
    argument && ts.isObjectLiteralExpression(argument)
      ? argument.properties.find(
          (item): item is ts.PropertyAssignment =>
            ts.isPropertyAssignment(item) && item.name.getText(source) === "description",
        )
      : undefined;
  assert.ok(property, `${file} declares a description beside its metadata path`);
  return property.initializer;
}

/** The data a page's description reads, resolved through the imports it names. */
async function pageScope(source: ts.SourceFile): Promise<Record<string, unknown>> {
  const scope: Record<string, unknown> = {};
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !statement.importClause?.namedBindings) continue;
    const specifier = statement.moduleSpecifier;
    if (!ts.isStringLiteral(specifier) || !specifier.text.startsWith("@/data/")) continue;

    const module = (await import(
      pathToFileURL(join(dataDir, `${specifier.text.slice("@/data/".length)}.ts`)).href
    )) as Record<string, unknown>;
    const bindings = statement.importClause.namedBindings;
    if (!ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) {
      const imported = (element.propertyName ?? element.name).text;
      scope[element.name.text] = module[imported];
    }
  }
  return scope;
}

/**
 * Evaluate the literal-ish expressions the pages use for their descriptions:
 * string and template literals, property reads on imported data, and the one
 * `split` the capability page applies to a client-approved intro.
 */
function resolveDescription(node: ts.Node, scope: Record<string, unknown>): unknown {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    return (
      node.head.text +
      node.templateSpans
        .map((span) => `${String(resolveDescription(span.expression, scope))}${span.literal.text}`)
        .join("")
    );
  }
  if (ts.isIdentifier(node)) {
    assert.ok(
      node.text in scope,
      `the description reads ${node.text}, which the guard cannot resolve from its imports`,
    );
    return scope[node.text];
  }
  if (ts.isPropertyAccessExpression(node)) {
    const owner = resolveDescription(node.expression, scope) as Record<string, unknown> | undefined;
    return owner?.[node.name.text];
  }
  if (ts.isParenthesizedExpression(node)) return resolveDescription(node.expression, scope);
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isElementAccessExpression(node)) {
    const owner = resolveDescription(node.expression, scope) as unknown[];
    return owner[Number(resolveDescription(node.argumentExpression, scope))];
  }
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
    const owner = resolveDescription(node.expression.expression, scope);
    const [argument] = node.arguments;
    if (node.expression.name.text === "split" && typeof owner === "string") {
      if (ts.isRegularExpressionLiteral(argument)) {
        const [, pattern, flags] = argument.text.match(/^\/(.*)\/([a-z]*)$/) ?? [];
        return owner.split(new RegExp(pattern, flags));
      }
      return owner.split(String(resolveDescription(argument, scope)));
    }
  }
  assert.fail(`the description expression ${node.getText()} is not one the guard can measure`);
}

test("every meta description is 30-160 characters except the copy awaiting sign-off", async () => {
  const pages = pageFiles.filter((file) => file.split(/[\\/]/).pop() === "page.tsx");
  assert.ok(pages.length >= 11, "the page set is discovered from src/app");
  const measuredRoutes = new Set<string>();

  for (const file of pages) {
    const path = join(appDir, file);
    const text = readSource(appDir, file) ?? "";
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const description = descriptionExpression(file, source);
    const scope = await pageScope(source);
    const route = routeFromPageFile(file);

    const cases = route.includes("[")
      ? publishedCapabilities.map((capability) => {
          const parameter = text.match(/const (\w+) = getCapability\(/)?.[1];
          assert.ok(parameter, `${file} resolves the capability before describing it`);
          return {
            route: capabilityHref(capability.slug),
            scope: { ...scope, [parameter]: getCapability(capability.slug) },
          };
        })
      : [{ route, scope }];

    for (const item of cases) {
      const value = String(resolveDescription(description, item.scope));
      measuredRoutes.add(item.route);
      if (DESCRIPTIONS_AWAITING_SIGN_OFF.has(item.route)) continue;

      assert.ok(
        value.length >= 30 && value.length <= 160,
        `${item.route} description is ${value.length} characters; keep it between 30 and 160`,
      );
    }
  }

  assert.ok(measuredRoutes.size >= 18, "every page and published capability is measured");
  for (const route of DESCRIPTIONS_AWAITING_SIGN_OFF) {
    assert.ok(measuredRoutes.has(route), `${route} is allowlisted but no page declares it`);
  }
});
