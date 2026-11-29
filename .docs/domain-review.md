# Domain review — monadel.com.au and monadelphous.com.au

Measured 28 Nov 2026 by Open Source intelligence: auDA RDAP, registry RDAP for the
gTLDs, live DNS, certificate transparency logs (crt.sh), HTTP/TLS probes and
Wayback Machine captures. Nothing here is client-confidential — it is all public
data — but treat it as an assessment, not a client statement.

> **Superseded for client-facing use.** The technical assessment at
> `.docs/client/SDS-BMC-Hosting-Assessment-29Nov26.md` (29 November 2026) adds the
> CAA analysis, the `www` record and the `bmc-prod` project name. This file
> remains the 28 November working note.

## Summary

- **`monadel.com.au` is not an empty domain.** It resolves and serves the same
  Monadelphous Group corporate website as `www.monadelphous.com.au` (Wayback
  capture of 14 Feb 2026 shows the full corporate site on it). It is a legacy /
  alias corporate domain, actively served.
- Both domains, **plus `bmcgroup.com.au`**, are registered to Monadelphous Group
  Limited and sit in the same Netregistry (Melbourne IT) DNS estate with the same
  centrally managed mail and DMARC. Any subdomain of any of these domains is a
  Monadelphous IT change — we have no zone access.
- Hosting BMC as a subdomain (e.g. `bmc.monadel.com.au` or
  `bmc.monadelphous.com.au`) is viable and matches how the group already
  delegates subdomains to third-party platforms. It requires one CNAME in their
  zone; Cloudflare Pages issues its own TLS certificate for a custom hostname, so
  no certificate work is needed on their side.
- **`bmc.monadel.com.au` is the recommended target**, because it is the domain the
  published inboxes already end in — the site and the contact address agree, and
  the address that reaches BMC's estimators is the address the site lives on.
- A **standalone site-only domain** (`bmc.work` and several `bmc-morwell` names are
  unregistered as at 28 Nov 2026) is the low-dependency alternative: it removes the
  dependency on corporate IT entirely and keeps the site up independently of
  anything that happens to the group domains. See
  [Site-only domain](#site-only-domain-option-e).

## Registration (auDA RDAP)

| | monadel.com.au | monadelphous.com.au | bmcgroup.com.au |
|---|---|---|---|
| Registrant | Monadelphous Group Limited (OTHER 008988547) | Monadelphous Group Ltd (ACN 008988547) | same estate (see below) |
| Registrar | Melbourne IT / Netregistry (802255) | Melbourne IT / Netregistry | Netregistry nameservers |
| Nameservers | ns1–3.netregistry.net | ns1–3.netregistry.net | ns1–3.netregistry.net |
| DNSSEC | none | none | not checked |
| Status | `server renew prohibited` — auDA reason "Not Currently Eligible For Renewal" (last changed 15 Aug 2026) | same (16 Aug 2026) | not checked |

The renewal status note is normally a registrar renewal-window artefact rather
than a real lapse risk, but it appears on both group domains at the same time —
worth one line of confirmation from the client.

`bmc.com.au` is **not** related — it resolves to an unrelated third party.

## Ownership evidence for bmcgroup.com.au

Not stated publicly, but:

- nameservers are the same Netregistry set as the group domains;
- DMARC record is the same template reporting to `dmarcreports@monadel.com.au`
  with the same dmarcian mailbox ID as the two group domains;
- SPF/Mail stack is the same Mimecast + Microsoft 365 pattern.

Treat `bmcgroup.com.au` as Monadelphous-controlled (the address the repo already
assumes in `.env.example`). Its current web server (`202.124.241.178`) returns a
malformed HTTP response — effectively dead.

## DNS (measured live)

| Record | monadel.com.au | monadelphous.com.au |
|---|---|---|
| A (apex and www) | 103.4.173.163 | 103.4.173.163 |
| MX | au-smtp-inbound-1/2.mimecast.com | same |
| SPF | `v=spf1 ip4:49.255.84.134 include:spf.protection.outlook.com include:servers.mcsv.net include:spf.mandrillapp.com include:au._netblocks.mimecast.com -all` | `v=spf1 ip4:49.255.84.134 include:spf.protection.outlook.com include:au._netblocks.mimecast.com -all` |
| DMARC | `v=DMARC1; p=reject;` rua/ruf to `dmarcreports@monadel.com.au` + dmarcian | identical record |

## Web hosting fingerprint

- Corporate site (both apexes and both `www`s): a single host, `103.4.173.163`,
  PTR `monadelphous.claritycommunications.com.au` — hosted by their web agency,
  Clarity Communications. IIS + ASP.NET 4.0 + Umbraco (per `robots.txt`). TLS is
  flaky from our probes (handshake drops on GET, HEAD succeeds): a legacy,
  minimally-tended server. Do not put anything we control behind it.
- Marketing microsites establish the delegation pattern: `news.`, `grads.`,
  `jobs.`, `contactus.`, `energy.`, `benefitswithus.`, `monoscareers.`, `ecid.`
  etc. on `monadelphous.com.au` are CNAME'd to HubSpot
  (`group11.sites.hubspot.net`) or point at Azure (Australia East) apps, with
  platform-issued Let's Encrypt certificates.
- `mprove.monadel.com.au` → Azure App Service (Australia East).
  `welderid-inteforge-dev.monadel.com.au` → NXDOMAIN (dead; cert expired
  27 Nov 2026).
- A valid wildcard certificate `*.monadel.com.au` (GeoTrust, to 12 Dec 2026) is
  renewed on a cycle — IT does provision for this zone.

## Email implications

Both domains take mail through Mimecast into Microsoft 365 with DMARC at
`p=reject`. The `bmcestimators@` and `bmcservicecentre@` inboxes referenced in
`src/data/contact.ts` are real corporate mailboxes on the group mail stack. The
site's own email needs are display/`mailto:` only, so DMARC does not constrain
hosting — but any site-generated mail (contact forms, if ever added) would need
client-side relaying through their stack.

## Hosting options for the BMC site

| Option | Pros | Cons | Client change needed |
|---|---|---|---|
| **A. `bmc.monadel.com.au`** (CNAME → Cloudflare Pages) — recommended | the published inboxes already end in `@monadel.com.au`, so site and contact address agree; "BMC under the Monadelphous umbrella" reads true on tenders; wildcard cert culture exists for the zone | apex is the corporate site, so the subdomain is visibly a child of it; ops depend on corporate IT for any future change | one CNAME in Netregistry |
| B. `bmc.monadelphous.com.au` | exactly matches the HubSpot microsite precedent; strongest brand association | longer; competes with ~20 existing microsites | one CNAME in Netregistry |
| C. `bmcgroup.com.au` (apex or www → Cloudflare Pages) | standalone identity for BMC; domain already theirs; current server is dead | needs nameserver/host record decisions plus mail safety checks on an old, possibly-used domain | Netregistry change, more conversation |
| D. Keep `bmc-dev.sentdata.pro` (status quo) | zero client dependency during build | not a permanent home; no client brand | none |
| **E. New site-only domain** (`bmc.work`, `bmc-morwell.com.au`, …) | full operational independence — DNS under our Cloudflare, never a Netregistry ticket again; blast radius isolated from the corporate zone; survives any incident, lapse or lockup on the group domains; smallest attack footprint on the group's estate | brand starts at zero (no equity, `bmc.com` is BMC Software — the client must consciously bless it); one-off purchase decision; every future reference to BMC online points at a name nobody has seen | none after purchase (sponsor sign-off only) |

Options A–C are a single request to Monadelphous IT — we never need zone access
beyond adding (and later repointing) one record. **Recommendation: launch on
`bmc.monadel.com.au` (A)** — the inbox alignment makes the brand story
self-consistent. **Hold E as the fallback** if corporate IT proves slow or the
client wants the site's operations fully decoupled from the group.

## Site-only domain (Option E)

What it is: a freshly registered domain whose only job is the website — an
`ALIAS`/`CNAME` at the apex to the Cloudflare Pages project and nothing else.
No mail ever moves; `monadel.com.au` stays untouched and unaffacted.

Availability measured 28 Nov 2026 (registry RDAP):

| Domain | Status |
|---|---|
| `bmc.work` | **available** |
| `bmc.engineering`, `bmc.contracting` | available |
| `bmc-morwell.com`, `bmc-morwell.com.au`, `bmcmorwell.com.au` | available |
| `bmcmaintenance.com.au`, `bmcservicing.com.au` | available |
| `bmc.services`, `bmc.group` | taken (unrelated third parties) |

Why the isolation is worth money:

- No shared DNS zone with the corporate estate — a zone-level mistake or
  compromise on either side cannot reach the other; nothing inherits the
  wildcard `*.monadel.com.au` certificate situation.
- If `monadel.com.au` or `monadelphous.com.au` ever lapse, lock up, or move
  registrar (auDA already flags both as "Not Currently Eligible For Renewal"),
  the site keeps resolving.
- Day-to-day changes (repoint, HTTPS settings, redirects) need nobody at
  Monadelphous IT, ever again.

Two rules if this option is taken:

1. **The domain never touches email.** Publish `v=spf1 -all`, a null MX
   (`0 .`), and DMARC `p=reject` from day one, so a fresh unmonitored domain
   can never be spoofed for mail — and publish nothing that looks like an
   inbox at that domain.
2. **The registrant is the client** — BMC Holdings (Vic) Pty Ltd, registered at
   cost through Cloudflare Registrar, nameservers delegated to our Cloudflare
   account. We manage; they own. Anything else recreates a bus factor.

`bmc.work` reads as a deliberate domain hack and is short enough for a business
card; `bmc-morwell.com.au` (or `bmcmorwell.com.au`) is the conservative variant
with identical isolation properties and an Australian-space suffix that suits
tender documents. Note `bmc.com` belongs to BMC Software (US) — a different
industry, no realistic conflict for a Morwell contractor, but the name should be
the client's conscious choice, not ours.


## Asks for Monadelphous IT / client sponsor

1. Confirm which domain BMC's site should launch on
   (proposed: `bmc.monadel.com.au`; fallback: a new site-only domain, Option E).
2. Add a CNAME in the Netregistry zone pointing that host at the Cloudflare
   Pages project (we supply the target); Cloudflare issues and renews the TLS
   certificate.
3. Confirm both `@monadel.com.au` inboxes (`bmcestimators`, `bmcservicecentre`)
   are monitored, since the site publishes them site-wide.
4. Confirm the renewal status of `monadel.com.au` and `monadelphous.com.au`
   (auDA currently shows "server renew prohibited / Not Currently Eligible For
   Renewal" on both).
5. If `bmcgroup.com.au` is chosen instead: confirm nothing (mail or otherwise)
   still depends on its current DNS before repointing.
6. If Option E is chosen instead: sponsor approval to register the chosen name
   with BMC Holdings (Vic) Pty Ltd as registrant (a few dollars a year at
   cost); no Monadelphous IT involvement at all.

## Reproducing

- RDAP: `https://rdap.cctld.au/rdap/domain/<domain>` (`.au`),
  `https://rdap.org/domain/<domain>` or the registry endpoint
  (e.g. `https://rdap.nic.work/domain/<domain>`) for gTLDs — 404 means available
- DNS: `Resolve-DnsName <domain> -Type NS|A|MX|TXT` and
  `_dmarc.<domain>`
- Cert logs: `https://crt.sh/?q=%.<domain>&output=json`
- History: `http://web.archive.org/cdx/search/cdx?url=<domain>&matchType=domain`
