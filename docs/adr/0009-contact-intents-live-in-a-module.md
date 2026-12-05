# 0009 - Contact calls to action take an intent

- Status: accepted
- Date: 2026-12-05
- Tickets: #213

## Context

`/contact/` was typed out in eight files, and the capability page picked its
inbox by hand: the Plant & Equipment Servicing entry carried a hand-built
`mailto:` to the service centre, every other page linked the contact page. The
glossary rule "never send fleet or maintenance traffic to the estimating inbox"
was upheld by whoever remembered it. The link and its label were also assembled
separately, so an address and its display string could drift.

## Decision

1. **An intent, not a call site, chooses the destination.** `src/data/contact.ts`
   exports `ContactIntent` (`start`, `service`, `apply`) and `contactAction(intent)`,
   which returns the href, default label, address and mail subject. The route,
   both inboxes and the careers URL are read from the stored facts in the same
   file.
2. **The contact page is the hub.** `start` opens `/contact/` (`contactHref`),
   where the visitor meets the estimating address, the phone and the call tile.
   The other two intents go straight to the service centre inbox and to
   Monadelphous Careers.
3. **A capability's call to action is derived, not stored.** `publishedOnly`
   attaches the `service` action to the service capabilities (Plant & Equipment
   Servicing, Access Solutions) and leaves the rest without one; those pages
   close on the `start` link in their outcome panel. `capabilityContactIntent`
   is the one place that classifies a slug.
4. **The rule is a guard.** `src/data/contact.test.ts` fails if any page or
   component outside the module writes `/contact/` as a link (the route's own
   metadata path and its navigation label excepted) or reaches for an inbox or
   `mailtoHref` itself (the contact and privacy pages present the inboxes; the
   footer prints the estimating address as a business detail, marked
   `contact-details`). The intent-to-inbox mapping is an assertion: `service`
   never yields the estimating address.

## Consequences

- Adding a call to action is one intent, not a route plus a label plus an inbox;
  a new capability cannot ship an inbox of its own.
- The service-subject default and the label for a service action live in the
  module; a call site may pass its own subject (the contact page's plant and
  equipment callout does) but not its own address.
- The guard is a source-text test, so it needs review if a harmless new surface
  legitimately names the route or an inbox. Each exception is named in the
  suite.
- A "quote" intent, if the client separates tender packages from new work, is
  a new entry in the switch rather than a new route at a call site.
