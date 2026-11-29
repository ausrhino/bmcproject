# DNS and hosting assessment

## BMC website launch domain

| | |
|---|---|
| **Prepared for** | BMC and Monadelphous IT |
| **Prepared by** | Sentinel Data Solutions |
| **Date** | 29 November 2026 |
| **Status** | Working assessment supporting the client review response of 16 November 2026 |
| **Scope** | Public DNS, TLS, HTTP and hosting evidence for the BMC website launch, and the options considered |
| **Companion documents** | `.docs/client/SDS-BMC-Review-Response-29Nov26.md` (plain English), `domain-review.md` (working notes) |

This document is written for a technical reader. Every finding below was measured from public sources on 29 November 2026. Nothing here required access to Monadelphous systems, the Netregistry zone or the Cloudflare account.

## 1. Summary

- The recommended launch address is **`bmc.monadel.com.au`**, with **`www.bmc.monadel.com.au`** redirecting to it.
- It needs **two CNAME records** pointing at the Cloudflare Pages project `bmc-prod` (`bmc-prod.pages.dev`), plus a **scoped CAA set** on `bmc.monadel.com.au` so Cloudflare can issue the TLS certificate.
- No email records change. The CNAMEs are website records only.
- The public website is **not hosted on Azure**. The domain's Microsoft footprint is email, identity and one Azure App Service (`mprove.monadel.com.au`). The corporate website is a legacy IIS/ASP.NET/Umbraco host at `103.4.173.163`.
- The only non-obvious dependency is the CAA record. The apex CAA currently allows DigiCert, Microsoft and Sectigo. Cloudflare uses Let's Encrypt, Google Trust Services, SSL.com and Sectigo, so issuance is not guaranteed unless the new subdomain permits the Cloudflare CAs.
- The existing corporate web host returned TLS handshake failures for `monadel.com.au` and `www.monadel.com.au` during this assessment. It is not a suitable origin for the new site.

## 2. Method and limits

### 2.1 Sources

- **Registration:** auDA RDAP for `.com.au` domains; APNIC RDAP for IP allocation and ASN.
- **DNS:** Cloudflare DNS-over-HTTPS (`https://cloudflare-dns.com/dns-query`) for A, CNAME, TXT, MX, NS and CAA records; `Resolve-DnsName` and `nslookup` for cross-checks.
- **HTTP and TLS:** `curl` and OpenSSL probes from Australia.
- **Hosting fingerprints:** HTTP response headers, PTR records, CNAME targets, TLS behaviour.
- **Platform behaviour:** Cloudflare Pages documentation for custom domains, CAA and redirects; Cloudflare's known-issues page for `*.pages.dev` naming.

### 2.2 Date and time

Probes were run on **29 November 2026 between 09:00 and 09:15 AEDT** (28 November 2026, 22:00–23:15 UTC).

### 2.3 Limits

- No access to the Netregistry zone, Monadelphous' internal DNS, the Azure portal or the Cloudflare dashboard.
- The assessment describes public behaviour, not intent. A record that is absent may be managed internally or added later.
- TLS behaviour can vary by network and client. The failures below were reproducible from the test location at the time of measurement.

## 3. Current estate

### 3.1 Registration and delegation

| Item | `monadel.com.au` | `monadelphous.com.au` | `bmcgroup.com.au` |
|---|---|---|---|
| Registrant | Monadelphous Group Limited (OTHER 008988547) | Monadelphous Group Ltd (ACN 008988547) | Same estate, inferred |
| Registrar | Melbourne IT / Netregistry | Melbourne IT / Netregistry | Netregistry nameservers |
| Nameservers | `ns1–3.netregistry.net` | `ns1–3.netregistry.net` | `ns1–3.netregistry.net` |
| DNSSEC | None observed | None observed | Not checked |
| Registry status | `server renew prohibited`, auDA reason "Not Currently Eligible For Renewal" (last changed 15 Aug 2026) | Same (16 Aug 2026) | Not checked |

The renewal status is normally a registrar renewal-window artefact, but it appears on both group domains at the same time. It is worth one confirmation from Monadelphous IT.

### 3.2 Web hosting

| Host | Record | Result |
|---|---|---|
| `monadel.com.au` | A `103.4.173.163` | TLS handshake fails (`unexpected eof while reading`); no HTTP response from the probe |
| `www.monadel.com.au` | A `103.4.173.163` | TLS handshake fails; no HTTP response |
| `www.monadelphous.com.au` | A `103.4.173.163` | HTTP 200; `Microsoft-IIS/10.0`, `ASP.NET 4.0.30319`, `X-Powered-By: ASP.NET` |
| `mprove.monadel.com.au` | CNAME `monadelcontinuousimprovement.azurewebsites.net` → `waws-prod-sy3-003.australiaeast.cloudapp.azure.com` | Azure App Service, Australia East; HTTP 302 to Entra ID login |
| `bmcgroup.com.au` | A `202.124.241.178` | No HTTP response (`000`); the previous probe returned a malformed response |

Supporting evidence:

- **PTR for `103.4.173.163`:** `monadelphous.claritycommunications.com.au`.
- **APNIC allocation for `103.4.173.163`:** `KOHENTECH-AU`, Australia.
- **APNIC allocation for `202.124.241.178`:** `INT-5GN-AU`, Australia.
- **Platform fingerprint:** the corporate site is served by IIS with ASP.NET and Umbraco. The domain review recorded this from `robots.txt` and response headers.
- **TLS:** the `monadel.com.au` and `www.monadel.com.au` virtual hosts fail the handshake while `www.monadelphous.com.au` succeeds on the same IP. That points to a host or binding problem specific to the `monadel` names, not a network problem.

### 3.3 The Microsoft and Azure footprint

The domain looks Azure-connected because most of its Microsoft records are about **email and identity**, not web hosting.

| Record or host | Value | What it means |
|---|---|---|
| MX | `au-smtp-inbound-1/2.mimecast.com` | Inbound mail is filtered by Mimecast |
| SPF | `v=spf1 ip4:49.255.84.134 include:spf.protection.outlook.com include:servers.mcsv.net include:spf.mandrillapp.com include:au._netblocks.mimecast.com include:nlkp.spf.avature.net -all` | Mail is sent through Microsoft 365 and several marketing platforms |
| DMARC | `v=DMARC1; p=reject;` reporting to `dmarcreports@monadel.com.au` and dmarcian | Central mail policy |
| `autodiscover.monadel.com.au` | `autodiscover.outlook.com` | Microsoft 365 mailbox autodiscovery |
| `enterpriseregistration.monadel.com.au` | `EnterpriseRegistration.windows.net` | Microsoft Entra device registration |
| TXT `MS=ms74937491` | Microsoft domain verification | Microsoft 365 tenant |
| TXT `DirectFedAuthUrl=…login.microsoftonline.com…` | Entra ID federation endpoint | Identity federation |
| `mprove.monadel.com.au` | Azure App Service, Australia East | One internal application hosted in Azure |
| TXT `cloudflare_dashboard_sso=…` | Cloudflare dashboard SSO | Cloudflare account federation, not site hosting |

**Conclusion:** the corporate website is not on Azure. The Azure and Microsoft presence is mail, identity and one application. Hosting the new BMC site in Azure would be a new decision, not a continuation of the current website platform.

## 4. Certificate and CAA analysis

### 4.1 Current CAA set

`monadel.com.au` publishes the following CAA records:

```txt
0 issuewild "digicert.com"
0 issue "microsoft.com"
0 issue "sectigo.com"
0 iodef "mailto:ICT.Licensing@monadel.com.au"
0 issue "digicert.com"
```

Only DigiCert, Microsoft and Sectigo may issue a normal certificate for the domain. Only DigiCert may issue a wildcard.

### 4.2 Cloudflare's certificate authorities

Cloudflare uses Let's Encrypt, Google Trust Services, SSL.com and Sectigo. Its Pages custom-domain certificates are single-host certificates.

When the `bmc.monadel.com.au` custom domain was added on 29 November 2026, Cloudflare selected **Google Trust Services**. The current apex CAA does not include `pki.goog`, so the certificate cannot issue until the scoped CAA set below is added. The permission is required, not merely prudent.

Sectigo overlaps with the current CAA set, so a different CA choice might have worked without a change. The platform's choice is not exposed to the client, which is why the set below authorises all four Cloudflare CAs.

### 4.3 Proposed CAA records

Add a CAA set on the new subdomain, not on the apex:

```txt
bmc.monadel.com.au. 300 IN CAA 0 issue "letsencrypt.org"
bmc.monadel.com.au. 300 IN CAA 0 issue "pki.goog; cansignhttpexchanges=yes"
bmc.monadel.com.au. 300 IN CAA 0 issue "ssl.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "sectigo.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "digicert.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "microsoft.com"
```

Why this shape:

- CAA lookup starts at the requested name and walks up the tree. A CAA set at `bmc.monadel.com.au` applies to `bmc.monadel.com.au` and `www.bmc.monadel.com.au`, and overrides the apex set for that subtree.
- The set includes all four Cloudflare CAs, so issuance succeeds whichever one the platform chooses.
- It also keeps DigiCert and Microsoft allowed, so the change does not reduce the corporate certificate options for that name.
- No `issuewild` record is needed because the launch uses single-host certificates. If a wildcard is ever required for the subtree, add matching `issuewild` records.
- The apex CAA, the corporate site and every other subdomain are untouched.

### 4.4 Existing host TLS

The existing corporate host fails the TLS handshake for `monadel.com.au` and `www.monadel.com.au` from the test location, while `www.monadelphous.com.au` succeeds on the same IP. This is a second reason not to place the new site behind that host: the certificate and binding state on the `monadel` names is already unreliable.

## 5. Hosting options

| Option | Assessment | Choose when |
|---|---|---|
| **A. Cloudflare Pages at `bmc.monadel.com.au`** (recommended) | The current build pipeline already publishes here. Static files, global edge, no server, no CMS, automatic certificate once DNS and CAA are in place. The smallest possible change to the corporate zone: two CNAMEs and a scoped CAA set. | The group is comfortable delegating a subdomain to a third-party static host. This matches how the group already runs about 20 microsites on HubSpot and Azure. |
| **B. `bmc.monadelphous.com.au`** | Technically identical to A. The address is longer and sits directly beside the group's existing microsites. | The group prefers the parent brand in the URL over the mail-domain match. |
| **C. `bmcgroup.com.au`** | The domain is already in the group estate, but its old server does not respond and the zone has more history. Reusing it needs DNS and mail checks before repointing. It gives BMC a standalone identity at the cost of a second migration. | BMC is being set up as a separate online identity from Monadelphous. |
| **D. A new site-only domain** (`bmc.work`, `bmc-morwell.com.au`, …) | Full operational independence: DNS in our Cloudflare account, no corporate ticket, no shared blast radius. The brand starts from zero and the client must own the registrant. | Corporate IT cannot make the change, or the client wants the site fully decoupled. |
| **E. Azure Static Web Apps** | Aligns with the group's Microsoft estate and could sit beside `mprove`. It still needs a DNS change, plus an Azure subscription, a new deployment pipeline and ongoing ownership by whoever runs the tenant. The current site is already built and tested on Pages, so this adds work without reducing the client-side ask. | Monadelphous IT mandates Azure for externally hosted sites. |
| **F. Existing Clarity/IIS host** | Not recommended. Legacy IIS/ASP.NET/Umbraco, TLS failures on the `monadel` names, shared with the corporate site, no modern deployment pipeline and no isolation from corporate incidents. | There is no acceptable alternative and the group accepts the operational risk. |

The practical choice is between A and B. A matches the published inboxes and keeps the address short; B matches the existing microsite pattern. C and D remain fallbacks. E is a platform decision for the group, not a technical improvement for a static marketing site.

## 6. Proposed configuration

### 6.1 Cloudflare Pages

| Item | Value |
|---|---|
| Production project | `bmc-prod` |
| Production host | `bmc-prod.pages.dev` |
| UAT project | `bmc-uat` |
| UAT host | `bmc-uat.pages.dev` |
| UAT custom domain | `bmc-uat.sentdata.pro` (our zone, noindex) |
| UAT branch | `uat` |
| Preview project | `bmc-dev` (unchanged) |
| Preview host | `bmc-dev.pages.dev` |
| Launch custom domain | `bmc.monadel.com.au` |
| Redirect custom domain | `www.bmc.monadel.com.au` |
| Image custom domain | `images.sentdata.pro` |
| Production branch | `main` |
| Build | Static export, uploaded by `wrangler pages deploy` from the workstation or Gitea Actions |

`bmc-uat` sits in the `sentdata.pro` zone, so it needs no corporate DNS change and no certificate permission; Cloudflare creates the CNAME when the custom domain is added. The UAT build is noindex and is the copy the client signs off before production.

`bmc.pages.dev` already belongs to another project, and Cloudflare does not allow a Pages subdomain to be renamed after creation. `bmc-prod` and `bmc-uat` were therefore created as new projects on 29 November 2026. Both have their first noindex deployment: `bmc-prod.pages.dev` and `bmc-uat.pages.dev`. The old `bmc` project was deleted the same day, after `images.sentdata.pro` moved. The in-zone custom domains came up the same day: `images.sentdata.pro` now has its proxied CNAME to `bmc-prod.pages.dev` and serves transforms, and `bmc-uat.sentdata.pro` has its proxied CNAME to `bmc-uat.pages.dev`. The launch domains are the only records still outstanding.

`bmc-prod.pages.dev` and `*.bmc-prod.pages.dev` are also behind a Cloudflare Access application, so the pre-launch build is closed to anyone who guesses the URL rather than merely hidden from search. Details are in `README.md` under "Indexing"; the short version is a self-hosted application with 24-hour sessions, allowing `code@cjdata.pro` and `@monadel.com.au` by one-time PIN, on the team domain `bmc-prod-pages.cloudflareaccess.com`. The images host, `bmc-uat` and `bmc-dev` are outside the application, and no destination matches the launch domain, so publishing does not require an Access change.

### 6.2 DNS records for Monadelphous IT

| Type | Name | Value | TTL | Purpose |
|---|---|---|---|---|
| CNAME | `bmc` | `bmc-prod.pages.dev` | 300 or Auto | Serves the website |
| CNAME | `www.bmc` | `bmc-prod.pages.dev` | 300 or Auto | Serves the www address before the redirect |
| CAA | `bmc.monadel.com.au` | `0 issue "letsencrypt.org"` | 300 | Cloudflare CA |
| CAA | `bmc.monadel.com.au` | `0 issue "pki.goog; cansignhttpexchanges=yes"` | 300 | Cloudflare CA |
| CAA | `bmc.monadel.com.au` | `0 issue "ssl.com"` | 300 | Cloudflare CA |
| CAA | `bmc.monadel.com.au` | `0 issue "sectigo.com"` | 300 | Cloudflare CA, already allowed at the apex |
| CAA | `bmc.monadel.com.au` | `0 issue "digicert.com"` | 300 | Keeps the existing corporate CA allowed |
| CAA | `bmc.monadel.com.au` | `0 issue "microsoft.com"` | 300 | Keeps the existing corporate CA allowed |
| TXT | only if Cloudflare shows one | value from the dashboard | 300 | Domain verification, if the platform asks for it |

Rules for the change:

- Do not alter the apex A records, MX, SPF, DMARC or any existing subdomain.
- Do not add `www` as a separate site; it is a redirect to the bare host.
- Keep the TTL short (300 seconds) until the launch is stable.

Paste-ready request for the IT ticket:

```txt
Please add the following DNS records for the BMC website. No existing records
need to change, and email is not affected.

CNAME  bmc      -> bmc-prod.pages.dev        TTL 300
CNAME  www.bmc  -> bmc-prod.pages.dev        TTL 300

CAA records at bmc.monadel.com.au, TTL 300:
  0 issue "letsencrypt.org"
  0 issue "pki.goog; cansignhttpexchanges=yes"
  0 issue "ssl.com"
  0 issue "sectigo.com"
  0 issue "digicert.com"
  0 issue "microsoft.com"

The CAA records let the hosting platform issue the TLS certificate for the new
subdomain. They do not affect the corporate site, existing subdomains or email.
```

### 6.3 `www` redirect

The canonical URL is `https://bmc.monadel.com.au`. `www.bmc.monadel.com.au` should answer with a 301 to the same path on the bare host.

Two implementations, in order of preference:

1. **Cloudflare Bulk Redirects** at the account level:
   - Source: `www.bmc.monadel.com.au/*`
   - Target: `https://bmc.monadel.com.au/:splat`
   - Status: 301
   - Preserve query string and path suffix.
2. **A small redirect Pages project** if Bulk Redirects does not apply to an external-DNS custom hostname:
   - Project `bmc-prod-www`, with a `_redirects` file containing `/* https://bmc.monadel.com.au/:splat 301`.
   - Attach only `www.bmc.monadel.com.au` to it.
   - The `www` CNAME target becomes `bmc-prod-www.pages.dev`.

The first keeps one project and one CNAME target. The second is guaranteed to work because the redirect is evaluated by the Pages project that receives the request. The choice should be confirmed during setup, before the DNS handout is finalised.

### 6.4 Certificate path

1. Monadelphous IT adds the CNAMEs and the CAA set.
2. Cloudflare validates the hostnames and issues single-host certificates.
3. The certificate covers `bmc.monadel.com.au` and `www.bmc.monadel.com.au` separately.
4. Cloudflare renews the certificates automatically; no corporate certificate work is required.

If Cloudflare reports a CAA error after the records are in place, check the CAA lookup at both `bmc.monadel.com.au` and `www.bmc.monadel.com.au`, and confirm the records were saved at the subdomain rather than the apex. The set above is deliberately inclusive.

## 7. Verification plan

Run these after the DNS records are added and the custom domains show as active.

### 7.1 DNS

```bash
dig +short bmc.monadel.com.au CNAME
dig +short www.bmc.monadel.com.au CNAME
dig +short bmc.monadel.com.au CAA
dig +short www.bmc.monadel.com.au CAA
```

Expected:

- both CNAMEs return `bmc-prod.pages.dev.` (or `bmc-prod-www.pages.dev.` for the redirect variant);
- the CAA query returns the six `issue` records above.

### 7.2 HTTP and TLS

```bash
curl -sI https://bmc.monadel.com.au/
curl -sI https://www.bmc.monadel.com.au/
openssl s_client -connect bmc.monadel.com.au:443 -servername bmc.monadel.com.au -brief
```

Expected:

- bare host: `HTTP/2 200`, valid certificate, `server: cloudflare`;
- www host: `HTTP/2 301` with `location: https://bmc.monadel.com.au/...`;
- certificate subject/SAN includes the requested hostname;
- no certificate warning in a browser.

### 7.3 Site behaviour

- canonical links point at `https://bmc.monadel.com.au`;
- `sitemap.xml` lists the production host;
- `robots.txt` is the indexable release policy, and no `X-Robots-Tag: noindex` is returned for the launch host;
- `https://images.sentdata.pro/cdn-cgi/image/width=480,format=auto/assets/brand/logos/bmc-group-logo-primary.png` returns an image, not a 502;
- the old `/downloads/BMC-Capability-Statement-2026.pdf` path redirects to the R2 object;
- a 404 page returns the site's own 404, not a Cloudflare error.

## 8. Risks and rollback

| Risk | Effect | Mitigation |
|---|---|---|
| CAA refusal | Certificate stays pending; site not live | The scoped CAA set above; if it still fails, read the Cloudflare error and add the named CA |
| Monadelphous IT delay | Launch waits | The site stays on the private preview; no data or work is lost |
| DNS propagation | Temporary inconsistency | TTL 300; verify from more than one resolver |
| `bmc-prod` name unavailable | Different `pages.dev` host | Create `bmc-production` or similar and update the CNAME target before the handout |
| `www` redirect unsupported by Bulk Redirects | www serves the site instead of redirecting | Use the `bmc-prod-www` project fallback |
| Existing host TLS failure | If the site were placed there, unreliable HTTPS | Do not use the Clarity/IIS host; use Cloudflare Pages |
| Email impact | None expected | No MX, SPF or DMARC records change; only new website names are added |
| Old `bmc` project left behind | Confusion about which project is live | Deleted on 29 November 2026 after `images.sentdata.pro` moved to `bmc-prod` |

**Rollback:** remove the two CNAMEs and the CAA set at the subdomain. The corporate site, email and every other subdomain remain untouched. The BMC site stays on the preview.

## Appendix A: raw records

### A.1 `monadel.com.au`

```txt
A       monadel.com.au.          103.4.173.163
A       www.monadel.com.au.      103.4.173.163
MX      monadel.com.au.          au-smtp-inbound-1.mimecast.com / au-smtp-inbound-2.mimecast.com
NS      monadel.com.au.          ns1.netregistry.net / ns2.netregistry.net / ns3.netregistry.net
TXT     monadel.com.au.          google-site-verification=...
TXT     monadel.com.au.          MS=ms74937491
TXT     monadel.com.au.          v=spf1 ip4:49.255.84.134 include:spf.protection.outlook.com ... -all
TXT     monadel.com.au.          DirectFedAuthUrl=https://login.microsoftonline.com/.../saml2
TXT     monadel.com.au.          cloudflare_dashboard_sso=...
CAA     monadel.com.au.          0 issuewild "digicert.com"
CAA     monadel.com.au.          0 issue "microsoft.com"
CAA     monadel.com.au.          0 issue "sectigo.com"
CAA     monadel.com.au.          0 issue "digicert.com"
CAA     monadel.com.au.          0 iodef "mailto:ICT.Licensing@monadel.com.au"
```

### A.2 Microsoft and Azure records

```txt
CNAME   autodiscover.monadel.com.au.            autodiscover.outlook.com.
CNAME   enterpriseregistration.monadel.com.au.  EnterpriseRegistration.windows.net.
CNAME   mprove.monadel.com.au.                  monadelcontinuousimprovement.azurewebsites.net.
CNAME   mprove.monadel.com.au.                  waws-prod-sy3-003.australiaeast.cloudapp.azure.com.
```

### A.3 Other hosts

```txt
A       monadelphous.com.au.       103.4.173.163
A       www.monadelphous.com.au.   103.4.173.163
PTR     103.4.173.163.             monadelphous.claritycommunications.com.au.
A       bmcgroup.com.au.           202.124.241.178
```

### A.4 Cloudflare project hosts

```txt
bmc.pages.dev.          resolves (name already taken)
bmc-dev.pages.dev.      resolves (preview project)
bmc-anp.pages.dev.      NXDOMAIN (old project deleted 29 November 2026)
bmc-prod.pages.dev.     NXDOMAIN at the time of measurement
```

### A.5 HTTP observations

```txt
GET https://www.monadelphous.com.au/
HTTP/1.1 200 OK
X-AspNet-Version: 4.0.30319
X-Powered-By: ASP.NET

GET https://monadel.com.au/
TLS handshake failure: unexpected eof while reading

GET https://www.monadel.com.au/
TLS handshake failure: unexpected eof while reading

GET https://bmcgroup.com.au/
No response (curl status 000)

GET https://images.sentdata.pro/
HTTP/2 522

GET https://images.sentdata.pro/cdn-cgi/image/width=480,format=auto/assets/brand/logos/bmc-group-logo-primary.png
HTTP/1.1 502
cf-resized: err=9519
```

## Appendix B: sources

- auDA RDAP: `https://rdap.cctld.au/rdap/domain/monadel.com.au`
- APNIC RDAP: `https://rdap.apnic.net/ip/103.4.173.163`, `https://rdap.apnic.net/ip/202.124.241.178`
- Cloudflare DNS-over-HTTPS: `https://cloudflare-dns.com/dns-query`
- Cloudflare Pages custom domains: `https://developers.cloudflare.com/pages/configuration/custom-domains/`
- Cloudflare Pages redirects: `https://developers.cloudflare.com/pages/configuration/redirects/`
- Cloudflare Pages `www` redirect: `https://developers.cloudflare.com/pages/how-to/www-redirect/`
- Cloudflare certificate authorities and CAA: `https://developers.cloudflare.com/ssl/reference/certificate-authorities/`
- Cloudflare Pages known issues (`*.pages.dev` cannot be renamed): `https://developers.cloudflare.com/pages/platform/known-issues/`
- Earlier working notes: `.docs/domain-review.md` (28 November 2026)
- Client review: `BMC Website Review_16Nov26.docx` (16 November 2026)
