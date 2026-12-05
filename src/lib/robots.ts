/**
 * The rules behind `src/app/robots.ts`, kept in a plain module so the test
 * suite can read the exact bytes a crawler receives. `Host` is a bare hostname
 * by definition — passing `URL.toString()` there emits a scheme and trailing
 * slash that crawlers are entitled to ignore.
 *
 * One switch, two faces. An indexable build allows every crawler and names the
 * AI agents explicitly, so a vendor that later defaults to "ask" still gets an
 * unambiguous allow. A noindex build disallows every one of them by name as
 * well as through `*`, because a named group replaces the wildcard group under
 * RFC 9309: the wildcard alone cannot contain an agent that ships a default
 * allow of its own.
 */

export type RobotsInput = {
  allowIndexing: boolean;
  siteUrl: URL | null;
};

/**
 * The AI crawlers that matter to a business site, grouped by what the vendor
 * says they do. Search and user-triggered agents decide whether the site is
 * cited in an answer; training agents decide whether it is ingested. Both
 * kinds are named, because "open" means open on both counts.
 *
 * The list is checked against each vendor's own crawler page. Retired tokens
 * (`Claude-Web`, `anthropic-ai`) are deliberately absent: Anthropic's current
 * page names `ClaudeBot`, `Claude-SearchBot` and `Claude-User` instead.
 */
export const AI_CRAWLERS = [
  // OpenAI: training, ChatGPT search, user-triggered and ad landing pages.
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "OAI-AdsBot",
  // Anthropic: training, Claude search and user-triggered.
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  // Perplexity: search and user-triggered. The user bot ignores robots.txt, but
  // naming it makes the intent in the file honest.
  "PerplexityBot",
  "Perplexity-User",
  // Google: Googlebot carries AI Overviews and AI Mode. Google-Extended and
  // GoogleOther are control tokens, not crawlers.
  "Google-Extended",
  "GoogleOther",
  // Apple: Spotlight/Siri search, and the training opt-out token.
  "Applebot",
  "Applebot-Extended",
  // Meta AI search and training.
  "Meta-WebIndexer",
  "Meta-ExternalAgent",
  // Amazon, including Alexa's user-triggered fetch.
  "Amazonbot",
  "Amzn-SearchBot",
  "Amzn-User",
  // Microsoft's search crawler, which feeds Copilot answers.
  "bingbot",
  // Common Crawl: the archive most open-model training sets are drawn from.
  "CCBot",
  // DuckDuckGo's AI answers and Mistral's three agents.
  "DuckAssistBot",
  "MistralAI-Index",
  "MistralAI-Training",
  "MistralAI-User",
  // You.com's search index.
  "YouBot",
] as const;

export type AiCrawler = (typeof AI_CRAWLERS)[number];

/**
 * One user-agent group. The dict form is what Next's `MetadataRoute.Robots`
 * takes and what most crawlers read; keeping it a plain object lets the test
 * assert the groups without parsing text.
 */
export type RobotsGroup = {
  userAgent: string | string[];
  allow?: string;
  disallow?: string;
};

/**
 * The robots rules for a build. `sitemap` and `host` are undefined on a
 * noindex build: there is nothing to advertise and a host hint on a host we do
 * not want crawled would only encourage it.
 */
export function buildRobots({ allowIndexing, siteUrl }: RobotsInput): RobotsGroup[] {
  if (!allowIndexing) {
    return [
      { userAgent: "*", disallow: "/" },
      // One group per named agent, so none can fall through to a wildcard that
      // it happens to ignore in favour of its own default.
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, disallow: "/" })),
    ];
  }

  return [{ userAgent: "*", allow: "/" }, ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/" }))];
}

/** The sitemap path, advertised only by an indexable build with a site URL. */
export function robotsSitemap(siteUrl: URL | null): string | undefined {
  return siteUrl ? new URL("/sitemap.xml", siteUrl).toString() : undefined;
}

/**
 * The `Host` directive's value: a bare hostname, or undefined when there is no
 * launch origin. Driven by `allowIndexing` at the call site, so a noindex build
 * never names a host it intends to be ignored.
 */
export function robotsHost(siteUrl: URL | null): string | undefined {
  return siteUrl?.host;
}
