# Website address (domain)

Working copy of the domain section from the client review response of 16 November 2026.

| | |
|---|---|
| **Source** | `.docs/client/SDS-BMC-Review-Response-29Nov26.md`, sections "Your website address" and "The domain" |
| **Technical detail** | `.docs/client/SDS-BMC-Hosting-Assessment-29Nov26.md` |
| **Earlier notes** | `.docs/domain-review.md` (working notes, 28 November 2026) |
| **Status** | Waiting on Monadelphous IT |
| **Recommended address** | `bmc.monadel.com.au`, with `www.bmc.monadel.com.au` redirecting to it |

## The recommendation

The site launches at `bmc.monadel.com.au`. The `www.bmc.monadel.com.au` address redirects to it, so either form works. The release build is already set to this address. Once the records are added, the live site can be switched on.

This is a small, well-defined change for Monadelphous IT: two website records and one certificate permission. We send the exact values. They do not need to give us access to anything.

## Why this address

1. **It matches the email.** The published inboxes already end in `@monadel.com.au`. The website and the email agree, so the address people see on the site is the address that reaches the team.
2. **It follows the group's existing pattern.** Monadelphous already delegates named subdomains to other platforms across its domains, including careers, news and graduate sites. BMC sits alongside them in the same way.
3. **It puts BMC clearly under the Monadelphous umbrella.** This matters on tenders, where the parent company backing is part of the offer.
4. **It is a small, well-defined change for Monadelphous IT.** Two website records and one certificate permission. No access to their systems is needed.
5. **The security certificate is automatic.** Once the records are in place, the hosting platform creates and renews the padlock certificate. Nobody has to manage it by hand.

## What we need from Monadelphous IT

### Two website records

> Add a CNAME record for **bmc.monadel.com.au** pointing at **bmc-prod.pages.dev**.
>
> Add a CNAME record for **www.bmc.monadel.com.au** pointing at **bmc-prod.pages.dev**.

### One certificate permission, at bmc.monadel.com.au only

> Add CAA records that allow the hosting platform to issue the certificate. We supply the exact list.

The exact CAA list from the technical assessment:

```txt
bmc.monadel.com.au. 300 IN CAA 0 issue "letsencrypt.org"
bmc.monadel.com.au. 300 IN CAA 0 issue "pki.goog; cansignhttpexchanges=yes"
bmc.monadel.com.au. 300 IN CAA 0 issue "ssl.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "sectigo.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "digicert.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "microsoft.com"
bmc.monadel.com.au. 300 IN CAA 0 issuewild ";"
```

Keep the TTL at 300 until the launch is stable. The CAA set sits on the subdomain, not the apex, so the corporate site, every other subdomain and email are untouched.

### Two confirmations

- **The two inboxes are monitored.** The site publishes `bmcestimators@monadel.com.au` and `bmcservicecentre@monadel.com.au`. Both need to be watched.
- **The domain renewal status is routine.** The public registry currently shows both `monadel.com.au` and `monadelphous.com.au` as "not currently eligible for renewal". This is usually a normal registrar window, but it is worth one line of confirmation from their IT team.

## In plain English

A **CNAME** is a forwarding instruction in the internet's address list. It says "this name lives over there". It does not move email, and it does not change the corporate website.

A **CAA** record is a permission slip. It names the companies allowed to issue the padlock certificate for a name. The corporate domain currently allows three certificate companies. The hosting platform uses a different one, so without this permission the padlock certificate will not issue. The permission is scoped to the new BMC subdomain and does not touch the corporate site or email.

## The alternatives considered

| Option | Why it is second choice |
|---|---|
| `bmc.monadelphous.com.au` | Also needs the same records, but the address is longer and would sit beside about 20 existing microsites. A good fallback. |
| `bmcgroup.com.au` | The domain appears to be in the group's estate, but its old web server does not respond. Using it needs more changes and a check that nothing else depends on it. |
| A new site-only domain, such as `bmc.work` | Fully independent of the group's systems, but the brand starts from zero and every future reference points at a name nobody knows. Keep as a fallback only. |
| Hosting inside the group's Azure estate | Possible, but it still needs the same DNS change, plus a new deployment setup and ongoing ownership by the group's IT team. It does not reduce the ask or the launch time. |
| The existing corporate web server | Not recommended. It is a legacy system, and its certificate handling for the `monadel` address was unreliable when tested. |

If Monadelphous IT is slow to add the records, the site stays on the private preview. Nothing is lost. Switching over takes minutes once the records are in place.

## Working checklist

- [ ] Send the IT ticket with the two CNAMEs and the CAA set
- [ ] CNAME `bmc` → `bmc-prod.pages.dev` added (TTL 300)
- [ ] CNAME `www.bmc` → `bmc-prod.pages.dev` added (TTL 300)
- [ ] Scoped CAA set added at `bmc.monadel.com.au` (six `issue` records plus the `issuewild ";"` block)
- [ ] Inboxes confirmed as monitored (`bmcestimators@`, `bmcservicecentre@`)
- [ ] Renewal status of `monadel.com.au` and `monadelphous.com.au` confirmed as routine
- [ ] Cloudflare custom domains `bmc.monadel.com.au` and `www.bmc.monadel.com.au` show as active
- [ ] Certificates issued for both hosts
- [ ] `www` returns a 301 to the bare host
- [ ] Run the verification checks in `.docs/client/SDS-BMC-Hosting-Assessment-29Nov26.md`

## Choices still open

- **`www` redirect method.** Cloudflare Bulk Redirects, or a small `bmc-prod-www` Pages project with a `_redirects` rule. Confirm which before the DNS handout is finalised.
- **CAA set.** Issuance depends on the scoped CAA records. If Cloudflare still reports a CAA error after the records are in place, check the lookup at both `bmc.monadel.com.au` and `www.bmc.monadel.com.au`.
