# BMC website address

## Options, evidence and recommendation

| | |
|---|---|
| **Prepared for** | BMC, a Monadelphous business |
| **Prepared by** | Sentinel Data Solutions |
| **Date** | 29 November 2026 |
| **Purpose** | Decide the address the BMC website launches on |

## Recommendation

Launch at **`bmc.monadel.com.au`**, with **`www.bmc.monadel.com.au`** redirecting to it.

It is the address that matches the inboxes BMC already publishes, it follows the way Monadelphous already runs its other microsites, and it is the smallest change anyone has to approve: two website records and one certificate permission, with no email impact, no access to Monadelphous systems and no certificate work for their IT team.

## How we reached it

Before recommending an address we checked the public evidence for every candidate. All of it was gathered from outside your systems — nothing here required access to the Netregistry zone, the corporate web server, Azure or Cloudflare. The checks were:

- **Registry records** for `monadel.com.au`, `monadelphous.com.au` and `bmcgroup.com.au` through auDA's public registry service, to establish ownership, registrar and renewal status.
- **Live DNS lookups** for address, mail, certificate-permission and subdomain records on both Monadelphous domains.
- **Certificate transparency logs**, which record every certificate ever issued for a name.
- **HTTP and TLS probes from Australia**, to see what each host actually serves and whether its certificate works.
- **Internet Archive history**, to confirm what `monadel.com.au` has served in the past.
- **Availability checks** on site-only alternatives, so a fallback was ready if the corporate route stalled.

## What the research found

| Finding | What it means for the decision |
|---|---|
| `monadel.com.au` and `monadelphous.com.au` are both Monadelphous Group domains, on the same registrar (Melbourne IT / Netregistry) and the same nameservers. | Either address is the same amount of work for IT, in the same zone. The choice is about meaning, not effort. |
| `monadel.com.au` is not a spare or dormant domain. It points at the same corporate web server as `monadelphous.com.au` and has served the corporate site. | Using a subdomain of it is normal, not a resurrection of an unused domain. |
| That web server is a legacy IIS/ASP.NET/Umbraco host at `103.4.173.163`, run by Monadelphous' web agency, Clarity Communications. During testing the `monadel` names failed the TLS handshake while `www.monadelphous.com.au` loaded from the same address. | Do not host the new site there. The address is sound; the server behind it is not. |
| The only web application we found in the Microsoft estate is `mprove.monadel.com.au`, which points at `monadelcontinuousimprovement.azurewebsites.net`, an Azure App Service in Australia East, and sends visitors to a Microsoft sign-in. | The Azure footprint is internal applications, not the public website. Hosting BMC there would be a new platform decision, not a continuation. |
| Both domains take mail through Mimecast into Microsoft 365, with a strict DMARC policy. The published `bmcestimators@` and `bmcservicecentre@` inboxes are real mailboxes on that stack. | Website records do not touch mail. The site address should agree with the addresses printed on the site. |
| Monadelphous already delegates named subdomains to third-party platforms: careers, news, graduate and contact sites point at HubSpot or Azure, with certificates issued by those platforms. | The pattern we are proposing is the one Monadelphous already uses, including the certificate model. |
| The domain's certificate permission list (CAA) allows only DigiCert, Microsoft and Sectigo to issue certificates. Cloudflare also uses Let's Encrypt, Google Trust Services and SSL.com. When the new address was set up, Cloudflare chose Google Trust Services. | One scoped permission on the new subdomain is required, not merely prudent. It does not affect the corporate site, other subdomains or email. |
| `bmcgroup.com.au` appears to be in the Monadelphous estate — same nameservers, same mail reporting — but its old web server does not respond, and its history would need checking before reuse. | Viable, but it is a second migration with more checks, and the address itself reads as BMC Group. |
| The public registry currently shows both Monadelphous domains as "not currently eligible for renewal". | This is normally a registrar renewal window, but it is worth one line of confirmation from IT. |
| `bmc.com.au` belongs to an unrelated third party. | Not available, and not related to BMC. |
| Site-only names measured available on 28 November 2026: `bmc.work`, `bmc.engineering`, `bmc.contracting`, `bmc-morwell.com.au`, `bmcmorwell.com.au`, `bmcmaintenance.com.au`, `bmcservicing.com.au`. | Independence is purchasable if the corporate route fails, but it starts the brand from zero. |

## The options, in order

| Option | Address people see | What it needs | Verdict |
|---|---|---|---|
| **1** | `bmc.monadel.com.au` | Two records and one certificate permission from Monadelphous IT | **Recommended** |
| 2 | `bmc.monadelphous.com.au` | The same records and permission | Good fallback |
| 3 | `bmcgroup.com.au` | A DNS and mail review first, then records | Possible, but it reuses the retired name |
| 4 | A new site-only domain, such as `bmc.work` | A domain purchase and sponsor sign-off | Fallback only |
| 5 | Azure Static Web Apps inside the Monadelphous estate | A subscription, a new deployment pipeline and ongoing Monadelphous ownership, plus the same DNS change | Platform decision, not a saving |
| 6 | The existing corporate web server | Access to a legacy host with an unreliable certificate on the `monadel` names | Not recommended |

### 1. `bmc.monadel.com.au` — recommended

The website sits on a subdomain of the domain BMC's email already uses, with `www` redirecting to the bare address.

Why this one:

- **It matches the email.** Every published inbox ends in `@monadel.com.au`. The website and the email agree, so the address printed on the site is the address that reaches your team. On a tender, that consistency is quietly persuasive.
- **It follows Monadelphous' pattern.** Named subdomains delegated to third-party platforms are how careers, news and graduate sites already run. BMC would sit alongside them, not set a precedent.
- **It puts BMC under the Monadelphous umbrella.** The parent backing is visible in the address, which matters where Monadelphous' strength is part of the offer.
- **It is the smallest possible ask.** Two records, one scoped certificate permission, no access to anything, no email change, no certificate management.
- **It keeps the blast radius small.** The certificate permission applies only to the new subdomain. The corporate site, every other subdomain and all mail records are untouched. Rollback is deleting the two records.

The trade-offs, stated plainly: the address is visibly a child of the corporate domain, so future changes to it go through Monadelphous IT rather than us, and Monadelphous' DNS becomes part of the site's availability. Both are normal for a Monadelphous microsite and both are worth it for the brand and email alignment.

### 2. `bmc.monadelphous.com.au` — the fallback we would recommend

Technically identical: the same two records, the same certificate permission, the same effort.

It is second because the address is longer, and because it would sit directly beside about twenty existing microsites on Monadelphous' main domain. It also breaks the match with the published inboxes, which is the strongest single argument for option 1. If Monadelphous prefers the parent brand in the URL, this is a clean choice and nothing else in the plan changes.

### 3. `bmcgroup.com.au` — possible, but it reuses the retired name

The domain appears to be in the Monadelphous estate: same nameservers, the same mail reporting address and the same mail platform pattern as the two Monadelphous domains. Its old web server at `202.124.241.178` does not respond, so the domain is effectively idle.

Two things count against it. The address prints as "BMC Group", the exact form your review asked us to retire, so every visit and every mention would bring the old name back. And reuse needs a second migration: a decision about the apex and `www`, a check that no mail or old service still depends on the zone, and a conversation with whoever owns it internally.

It would give BMC a standalone identity, and it is worth considering only if BMC is being set up as a separate online identity from Monadelphous — and even then as a conscious brand decision, not a convenience.

### 4. A new site-only domain — the independence option

A newly registered domain whose only job is the website, such as `bmc.work` or `bmc-morwell.com.au`.

It removes the corporate dependency completely: DNS in our account, no Netregistry ticket, no shared failure with the Monadelphous estate, and day-to-day changes that need nobody at Monadelphous IT. In exchange, the brand starts at zero, every future reference points at a name nobody has seen, and the client must own the registrant. If this route is taken, the domain should publish a null mail policy from day one so it can never be used for spoofing.

The names were available when measured, but availability moves. This is the fallback if the corporate route stalls, or if you would rather the site's operations be fully decoupled from Monadelphous.

### 5. Azure Static Web Apps — a platform decision, not a shortcut

The Microsoft footprint is real, but it is mail, identity and one internal application. We found that application: `mprove.monadel.com.au` points at `monadelcontinuousimprovement.azurewebsites.net`, an App Service in Australia East, and sends visitors to a Microsoft sign-in. The corporate website is not on Azure at all — it runs on the legacy Clarity host at `103.4.173.163`.

Hosting BMC in Azure would still need the same DNS change, plus an Azure subscription, a new deployment pipeline and ongoing ownership by whoever runs the tenant. The site is already built, tested and deployed on its current platform, so this adds work without reducing what Monadelphous IT has to do.

### 6. The existing corporate web server — not recommended

The site could be placed behind the host that serves the corporate website. We would not do it: it is a legacy system, it is shared with the corporate site, its certificate handling for the `monadel` names failed during testing, and it has no modern deployment path. Nothing about the launch requires it.

### Staying on the preview is not an option

The current preview address is ours and is deliberately kept out of search engines. It is a working address, not a home. If the records take time, the site stays there safely and nothing is lost.

## What the recommended option needs from Monadelphous IT

Two website records:

| Record | Name | Type | Value | TTL | Purpose |
|---|---|---|---|---|---|
| 1 | `bmc` | CNAME | `bmc-prod.pages.dev` | 300 | Serves the website |
| 2 | `www.bmc` | CNAME | `bmc-prod.pages.dev` | 300 | Serves the www address, which then redirects to the bare host |

Reading the CNAME table:

- **Name.** Enter `bmc` and `www.bmc` inside the `monadel.com.au` zone, or the full names if the panel wants them complete.
- **Type.** CNAME only. Do not add an A or AAAA record for either name, and do not change the existing apex records.
- **Value.** Each is a hostname, not a web address. No `https://` and no trailing path.
- **TTL.** 300 until the launch is stable.
- **One dependency to confirm.** If the redirect has to be handled by a small dedicated project rather than Cloudflare's bulk redirects, the `www` record points at a different hostname. We will confirm the exact target before the ticket is sent.

One certificate permission, at `bmc.monadel.com.au` only:

> Add CAA records at **bmc.monadel.com.au** that let the hosting platform issue the certificate, and limit it to single-host certificates.

They go in individually. CAA is a set, not a single entry: each record names one certificate authority, and any authority in the set may issue. There is no combined form.

| Record | Name | Type | Flags | Tag | Value | TTL |
|---|---|---|---|---|---|---|
| 1 | `bmc` | CAA | `0` | `issue` | `letsencrypt.org` | 300 |
| 2 | `bmc` | CAA | `0` | `issue` | `pki.goog; cansignhttpexchanges=yes` | 300 |
| 3 | `bmc` | CAA | `0` | `issue` | `ssl.com` | 300 |
| 4 | `bmc` | CAA | `0` | `issue` | `sectigo.com` | 300 |
| 5 | `bmc` | CAA | `0` | `issue` | `digicert.com` | 300 |
| 6 | `bmc` | CAA | `0` | `issue` | `microsoft.com` | 300 |
| 7 | `bmc` | CAA | `0` | `issuewild` | `;` | 300 |

Reading the CAA table:

- **Name.** Enter `bmc` inside the `monadel.com.au` zone, or the full `bmc.monadel.com.au` if the panel wants a complete name. The records belong on the subdomain, not the apex.
- **Flags.** Always `0`. A critical flag (`128`) combined with a certificate authority that does not read CAA can block issuance altogether.
- **Tag.** Records 1 to 6 use `issue`, which authorises normal single-host certificates. Record 7 uses `issuewild` with a value of a lone semicolon, which authorises nobody to issue a wildcard. That is deliberate: the site uses single-host certificates only, and it is tighter than the corporate apex, which still lets DigiCert issue wildcards.
- **Value.** Entered exactly, including the semicolon and parameter in the Google entry, and the lone semicolon in record 7.
- **TTL.** 300 until the launch is stable.

If the panel accepts zone-style entries, the same records in that form:

```txt
bmc.monadel.com.au. 300 IN CAA 0 issue "letsencrypt.org"
bmc.monadel.com.au. 300 IN CAA 0 issue "pki.goog; cansignhttpexchanges=yes"
bmc.monadel.com.au. 300 IN CAA 0 issue "ssl.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "sectigo.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "digicert.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "microsoft.com"
bmc.monadel.com.au. 300 IN CAA 0 issuewild ";"
```

Why these records:

- The first four are the certificate authorities the hosting platform may use. Its choice between them is not exposed, so listing all four means issuance succeeds whichever one it picks.
- DigiCert and Microsoft are already permitted at the apex, and Sectigo is in the list above. Keeping them means the new name can still get a corporate certificate if it ever needs one, and the change narrows nothing.
- The last record is the wildcard block. Without it, a CAA set that names `issue` authorities also permits those authorities to issue wildcards for the subtree.
- The set applies to `bmc.monadel.com.au` and names below it, which includes `www.bmc.monadel.com.au`. It does not touch the apex, other subdomains or email.

If a shorter list is preferred, the four platform authorities plus the wildcard block are enough to issue:

```txt
bmc.monadel.com.au. 300 IN CAA 0 issue "letsencrypt.org"
bmc.monadel.com.au. 300 IN CAA 0 issue "pki.goog; cansignhttpexchanges=yes"
bmc.monadel.com.au. 300 IN CAA 0 issue "ssl.com"
bmc.monadel.com.au. 300 IN CAA 0 issue "sectigo.com"
bmc.monadel.com.au. 300 IN CAA 0 issuewild ";"
```

**Questions their team is likely to ask**

- **Do these replace the existing CAA records?** No. They sit at the new subdomain. The apex set is unchanged and still governs the corporate site.
- **Can it be done in one record?** No. Each authority needs its own record.
- **Is this a wildcard permission?** No, and the last record prevents one. The `issue` records authorise normal single-host certificates; `issuewild ";"` authorises nobody to issue a wildcard for the subtree.
- **Does it widen what can be issued for Monadelphous?** Only within the new subdomain. The apex and every other subdomain keep their current policy.
- **Do we stop getting violation reports?** Only for the new name. An apex `iodef` does not apply below a subdomain that carries its own CAA set, so add `0 iodef "mailto:ICT.Licensing@monadel.com.au"` as an eighth record if reports are wanted.
- **What if the certificate still fails?** The usual cause is the records sitting at the apex instead of the subdomain, or a value typo. CAA lookup stops at the first name that has records, so with no CAA set at the subdomain, the stricter apex policy applies to the new name.

And two confirmations:

- **The inboxes are monitored.** The site publishes `bmcestimators@monadel.com.au` and `bmcservicecentre@monadel.com.au`.
- **The renewal status is routine.** Both Monadelphous domains currently show "not currently eligible for renewal" in the public registry.

What is **not** needed: access to the zone or any Monadelphous system, changes to MX, SPF, DMARC or any other mail record, changes to the corporate site or any existing subdomain, or any work on the certificate. The hosting platform issues and renews it automatically once the records exist.

In plain English, a CNAME is a forwarding instruction in the internet's address list: "this name lives over there". It does not move email. A CAA record is a permission slip naming the companies allowed to issue the padlock certificate for a name; scoping it to the new subdomain leaves the corporate site and email untouched.

### Adding them in the Netregistry console

The zone is managed at Netregistry, which runs two console versions. The paths below cover both; the wording differs slightly, the result is the same.

#### The current Hosting Panel

1. Sign in at `theconsole.netregistry.com.au` (or `theconsole.webcentral.au`).
2. In the left sidebar, under Products & services, choose **DNS**.
3. Select `monadel.com.au` and choose **Manage domain**. The **DNS editor** tab opens.
4. Choose **Add new record**, set the type to **CNAME**, then fill in:
   - Name: `bmc`
   - Target (sometimes labelled Content): `bmc-prod.pages.dev`
   - TTL: `300`
5. Choose **Create**, then repeat once more with the name `www.bmc` and the same target.
6. On the CAA records, check the type list first. If **CAA** is offered, add the seven records from the table above. If it is not offered, leave the zone alone and use the support request below.

If the panel answers that the domain belongs to a hosting product, or the DNS menu is missing, the account is on the older console below. Netregistry's own guidance in that case is to ask their support team to make the change.

#### The older Netregistry console (Zone Manager)

1. Sign in at the Console and select the domain.
2. Choose **Zone manager** (some accounts show it as **Edit DNS**).
3. The page lists the zone records and offers changes to A, CNAME, MX, NS, TXT and SRV records.
4. Choose **Add a zone record**, set the type to **CNAME**.
5. Fill in the name `bmc` (the zone adds `monadel.com.au` automatically), the host `bmc-prod.pages.dev`, and the TTL `300`. Save the record.
6. Repeat for `www.bmc`.
7. CAA is not one of the self-service record types in this console, so the CAA set goes through support.

#### Asking Netregistry for the CAA records

CAA is not normally exposed as a self-service type in the Netregistry console, but they add CAA records on request, and the zone already publishes CAA records at the apex, so this is a routine change for them. The request text:

> Please add the following CAA records at **bmc.monadel.com.au** in the `monadel.com.au` zone. They are new records on the subdomain; no existing record changes, and email is not affected.
>
> ```txt
> bmc.monadel.com.au. 300 IN CAA 0 issue "letsencrypt.org"
> bmc.monadel.com.au. 300 IN CAA 0 issue "pki.goog; cansignhttpexchanges=yes"
> bmc.monadel.com.au. 300 IN CAA 0 issue "ssl.com"
> bmc.monadel.com.au. 300 IN CAA 0 issue "sectigo.com"
> bmc.monadel.com.au. 300 IN CAA 0 issue "digicert.com"
> bmc.monadel.com.au. 300 IN CAA 0 issue "microsoft.com"
> bmc.monadel.com.au. 300 IN CAA 0 issuewild ";"
> ```

If the request stalls, the fallback is to delegate the subdomain instead: two **NS** records named `bmc`, pointing at a small zone we manage, where the same CAA set and the website record are published together. It is a larger change to the group's delegation, so it is plan B rather than the first ask.

#### Checking the result

Once the records are saved, from any machine:

```bash
dig +short bmc.monadel.com.au
dig +short www.bmc.monadel.com.au
dig CAA bmc.monadel.com.au
```

The first two should return `bmc-prod.pages.dev`, and the third should list the seven records. The hosting dashboard will then show both custom domains as active with a certificate issued. If propagation seems slow, remember the TTL is five minutes, and check from a public resolver rather than a cached local one.

## If the records take time

The site stays on the private preview, out of search engines. Nothing is lost, no work is thrown away, and the switch takes minutes once the records exist. The address is already set in the release build, so no further build is required.

## The decision we need

Confirm option 1, or nominate one of the others and we will set out the extra checks it brings. Once the address is agreed, we send the record values above to Monadelphous IT and switch the live site on when they are in place.

**Clint Ryan**  
Sentinel Data Solutions  
0428 616 598  
clint@sentineldatasolutions.com.au  
sentineldatasolutions.com.au
