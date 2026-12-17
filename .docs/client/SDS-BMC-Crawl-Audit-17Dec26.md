# BMC website crawl and scraping audit

| | |
|---|---|
| **Host** | `https://bmc.monadel.com.au` |
| **Date** | 17 December 2026 |
| **Prepared by** | Sentinel Data Solutions |
| **Command** | `npm run audit:crawl` |
| **Result** | 106 checks passed, 0 failed, 2 warnings (both about `/llms-full.txt`, which ships with the next release) |

## What was checked

- `robots.txt`: HTTP 200; `User-Agent: *` with `Allow: /`; 26 named crawler groups (the AI agents plus the wildcard) allow the site; `Host` names `bmc.monadel.com.au`; sitemap advertised.
- `sitemap.xml`: HTTP 200; 18 routes, all on the launch origin.
- `llms.txt`: HTTP 200; opens on the title, names the base URL, lists capabilities, services, sectors, pages, documents and contact.
- Every one of the 18 routes: HTTP 200 HTML, canonical points at itself, an `<h1>` is present, JSON-LD parses, and the page advertises its markdown companion with `<link rel="alternate" type="text/markdown">`.
- Every markdown companion: HTTP 200 with `text/markdown`, opens on a heading, no `X-Robots-Tag: noindex`.
- 38 unique internal links and assets resolve.
- Googlebot, bingbot, ClaudeBot, GPTBot and PerplexityBot each receive HTTP 200 on the home page with no challenge and no Access redirect.

## Notes

- `www.bmc.monadel.com.au` serves the same site; canonical links and the robots `Host` directive name the bare host, so search engines consolidate on `https://bmc.monadel.com.au/`. A 301 redirect on `www` remains a separate, deferred change.
- The launch domain is not a zone in the Sentinel Cloudflare account, so there is no zone-level bot protection or managed robots file modifying these responses. The live bot user-agent checks confirm it.
- `/llms-full.txt` (every page companion in one markdown file, linked from `llms.txt`) is added in #260 and will appear on the next production release. The two warnings above clear then.
- Search Console and Bing Webmaster Tools onboarding and sitemap submission are tracked separately in #128 and need client account access.
