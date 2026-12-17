# BMC website: DNS change request

## What Monadelphous IT needs to add, and exactly where

| | |
|---|---|
| **Reference** | GREQ0238983: Purchase and maintain of new BMC subdomain |
| **Prepared for** | Monadelphous IT, attention Krystle Thein and Sam Choong |
| **Prepared by** | Sentinel Data Solutions |
| **Contact** | Clint Ryan, 0428 616 598, clint@sentineldatasolutions.com.au |
| **Date** | 10 December 2026 |
| **Purpose** | The complete DNS and certificate change required to launch the BMC website at bmc.monadel.com.au |
| **Action** | Two CNAME records in the Netregistry zone, plus three additions to the existing CAA set at monadel.com.au |

## In one paragraph

You asked what is required to point the BMC website at `bmc.monadel.com.au`. This is the complete list: two website records and three additions to the existing certificate permission at `monadel.com.au`. No existing record needs to change, and email is not affected.

## 1. The two website records

| Type | Name | Value | TTL |
|---|---|---|---|
| CNAME | `bmc` | `bmc-prod.pages.dev` | 300 |
| CNAME | `www.bmc` | `bmc-prod.pages.dev` | 300 |

Both names point at the same Cloudflare Pages project, which already serves the site. `bmc.monadel.com.au` is the site's canonical address; `www.bmc.monadel.com.au` resolves to the same site.

Notes:

- The value is a hostname, not a web address. There is no `https://` and no trailing path.
- Some panels add a trailing dot. `bmc-prod.pages.dev.` means the same thing.
- Do not add A or AAAA records for either name.
- Do not configure the Netregistry redirector or cloaking for either name. There is no redirect rule to create here; the CNAME is the whole change.
- If the panel says either name already exists, stop and send a screenshot before changing it.

## 2. The certificate permission

A CAA record is a permission slip naming which companies may issue the padlock certificate. The current list at `monadel.com.au` allows DigiCert, Microsoft and Sectigo, but not the certificate authority Cloudflare uses, so the padlock cannot be issued yet. The complete fix is to add the three records below to the existing set. Nothing else needs to change.

Add these three records to the existing CAA set at `monadel.com.au`:

| Type | Name | Flags | Tag | Value | TTL |
|---|---|---|---|---|---|
| CAA | `monadel.com.au` | 0 | issue | `letsencrypt.org` | 300 |
| CAA | `monadel.com.au` | 0 | issue | `pki.goog; cansignhttpexchanges=yes` | 300 |
| CAA | `monadel.com.au` | 0 | issue | `ssl.com` | 300 |

Keep all existing CAA records as they are:

```txt
0 issue "sectigo.com"
0 issue "microsoft.com"
0 issue "digicert.com"
0 issuewild "digicert.com"
0 iodef "mailto:ICT.Licensing@monadel.com.au"
```

Why they go on `monadel.com.au` and not on `bmc.monadel.com.au`: `bmc` is a CNAME, and DNS does not allow a CNAME to share its name with any other record. The certificate authority therefore checks the set at the parent name. These three are additions; the existing set stays as it is, and the wildcard restriction is unchanged.

## 3. Exactly what to enter in the Netregistry Console

### A. The two CNAMEs, self-service

1. Sign in at `https://theconsole.netregistry.com.au`.
2. On the Account Summary, select `monadel.com.au`, then **Administer**.
3. Open **Zone Manager** (or **Manage DNS**).
4. Choose **Add a new CNAME record**.
5. Record one: Name `bmc`, Host/Target `bmc-prod.pages.dev`, TTL `300` if offered.
6. Save, then repeat with Name `www.bmc` and the same target.
7. If a TTL field only offers preset values, choose the lowest available. The TTL does not affect whether the site works.

### B. The three CAA records, through Netregistry support

The Zone Manager does not offer CAA as a record type. Send this to Netregistry support or your account manager:

```txt
Please add the following three CAA records to the existing CAA set for the
zone monadel.com.au. Please keep all existing CAA records unchanged.

monadel.com.au. 300 IN CAA 0 issue "letsencrypt.org"
monadel.com.au. 300 IN CAA 0 issue "pki.goog; cansignhttpexchanges=yes"
monadel.com.au. 300 IN CAA 0 issue "ssl.com"

These authorise the certificate authorities used by the website host.
Please leave all existing records as they are.
```

If they can enter the records in a panel instead, the fields are: Name `@`, Type `CAA`, Flags `0`, Tag `issue`, and the value as written above, one record per line. CAA is not a self-service type in the Netregistry console, but the zone already serves CAA records, so the change is routine for them.

## 4. What must not change

- The apex A records for `monadel.com.au` and `www.monadel.com.au`.
- MX, SPF, DMARC, DKIM, autodiscover and enterpriseregistration.
- The five existing CAA records listed above.
- Any other subdomain.
- No A or AAAA records for `bmc` or `www.bmc`.

## 5. How to check it worked

Allow up to a few hours for Netregistry's zone to publish, then:

- `nslookup -type=CNAME bmc.monadel.com.au 1.1.1.1` returns `bmc-prod.pages.dev`.
- `nslookup -type=CNAME www.bmc.monadel.com.au 1.1.1.1` returns the same.
- `dig CAA monadel.com.au` (or an online CAA checker) returns the three new values alongside the existing ones.
- `https://bmc.monadel.com.au` loads with a valid padlock.

The certificate is issued automatically once the CAA records are visible. If the site loads but shows a certificate warning, the certificate has not issued yet: check the CAA result first, then send the Cloudflare error to Sentinel. If the site does not come up, send the output of the checks.

Clint Ryan, Sentinel Data Solutions
0428 616 598, clint@sentineldatasolutions.com.au
