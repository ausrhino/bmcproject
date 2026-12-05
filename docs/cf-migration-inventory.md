# Cloudflare account migration

The Pages projects moved from the retired account `480eb51ece6047bbcd829dd5b60e8d8d`
to `bf9b89ccc40e8c076e8056916c3339e7` on 28 November 2026. There are no Workers, KV
namespaces, D1 databases, queues or Durable Objects in this project, so the migration
covered Pages and R2 only.

## Accounts

| | Retired | Current |
| --- | --- | --- |
| Account ID | `480eb51ece6047bbcd829dd5b60e8d8d` | `bf9b89ccc40e8c076e8056916c3339e7` |
| Pages projects | none (deleted) | `bmc`, `bmc-dev` |
| R2 buckets | none (deleted) | none yet, see below |
| Zone `sentdata.pro` | status `moved` | `bd2d8d84f8539ac0a8b124a4fec1ce2a`, active |

The retired account holds no BMC resources and needs no further work.

## Pages

| Project | ID | `pages.dev` host | Production branch | Custom domain |
| --- | --- | --- | --- | --- |
| `bmc-dev` | `55c1cd36-dcca-4c8e-b90c-f26c49d4f377` | `bmc-dev.pages.dev` | `dev` | `bmc-dev.sentdata.pro` |
| `bmc` | `8eb81827-21bf-4591-a48a-ae6c566f1141` | `bmc-anp.pages.dev` | `main` | none |

Neither project answers on its bare `pages.dev` name. `bmc-dev` was free once the old
project was deleted, but `bmc` is held by a third party, so Cloudflare assigned
`bmc-anp`. Read the subdomain back from the API rather than assuming it.

`bmc-dev` was deployed from `dev@19107fb` (deployment `0ba3bc1e`) and verified as a
production-environment deployment on production branch `dev`. That matters: creating the
project with the wrong `production_branch` turns `--branch dev` into a preview
deployment, leaving the project empty while wrangler reports success.

`bmc` deliberately has no deployment. `main` is an ancestor of `dev` and its tree predates
`scripts/deploy.mjs`'s `deploy:main` mode, so any build from it would publish stale
content. `npm run deploy:main` is the launch step.

## DNS

`bmc-dev.sentdata.pro` is a proxied `CNAME` to `bmc-dev.pages.dev`, record
`6c146c2a2cd17a567bd37f89c34f895b`. The Pages API attached the custom domain but did not
create the record, which left it at `CNAME record not set`; the record was created
explicitly and the domain then validated to active.

`downloads.sentdata.pro` was a proxied `CNAME` to `public.r2.dev` with no bucket bound to
it, and answered `403` with error 1014, CNAME Cross-User Banned. That record shape is what
R2 itself writes, so the fault was the missing binding rather than the target hostname.
Attaching the custom domain through R2 replaced it with the same CNAME plus the binding,
and the host now serves the object. Attaching it by hand is still the thing to avoid: a
proxied CNAME into Cloudflare's account with nothing behind it can never work.

## R2

`bmc-downloads` was created in the current account on 28 November 2026 once R2 was enabled
there; the API refuses bucket creation beforehand with `10042: Please enable R2 through the
Cloudflare Dashboard`.

The object was uploaded from `.data/BMC-Combined-Capability-Statement-2026.pdf`, which is
27,724,050 bytes with MD5 `c2a4958c8128b8a77d2a9e5cbfb40a31`. That equals the ETag of the
object in the retired bucket (single-part upload, so ETag is MD5), and a byte-identical copy
also exists in the local wrangler state at `.wrangler/state/v3/r2/bmc-downloads/`, so the
object was never at risk while the bucket did not exist.

Reconciliation, recorded after the upload:

| Check | Value |
| --- | --- |
| Objects | 1 (was 1) |
| Total bytes | 27,724,050 (was 27,724,050) |
| ETag / MD5 | `c2a4958c8128b8a77d2a9e5cbfb40a31` |
| `Content-Type` | `application/pdf` |
| `Cache-Control` | `public, max-age=86400` |
| HTTP | 200, `Content-Length` 27,724,050 |
| Range request | 206, first bytes `%PDF` |

`downloads.sentdata.pro` is attached as an R2 custom domain and reports `ssl: active`. The
site's `/downloads/BMC-Capability-Statement-2026.pdf` route still answers `301` to this
host, so old links keep working through the redirect rather than the object.

### Retired for the capability statement (5 December 2026)

The client supplied a reduced copy of the statement, 11,300,164 bytes, which fits inside
Pages' 25 MiB per-file limit. It ships with the site at `public/downloads/` (#247), the
`public/_redirects` 301 is gone, and nothing in `src/` reads the downloads host or
`NEXT_PUBLIC_DOWNLOADS_BASE_URL` any more. The bucket, the object and the custom domain are
left in place but unused; absolute links already sent to `downloads.sentdata.pro` keep
serving the previous 27,724,050-byte object for as long as both stay up.

## Credentials

Deploys authenticate with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. In Gitea
Actions the token is a repository secret scoped to the current account with Pages:Edit
only; the account ID is named in `scripts/deploy-config.mjs`, and with no account in the
environment the deploy uses that one.

`scripts/deploy.mjs` refuses the retired account ID by name, and refuses any account that
disagrees with the configured one. A stale token and a stale account ID together pass every
other check, and the guard is the only thing that catches that pair.
