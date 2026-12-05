# 0012 - The deploy targets are one config module

- Status: accepted
- Date: 2026-12-05
- Tickets: #217, #229

## Context

The hosts and account a deploy publishes to lived in more than one place. The
launch host already sat alone in `scripts/site-hosts.mjs`, which
`scripts/deploy.mjs` imports, but `deploy.mjs` also named the image host, the
dev and UAT hosts and the Cloudflare account ID inline, while
`.gitea/workflows/deploy.yml` carried a second copy of the account ID and
`src/lib/images.ts` carried a second copy of the image host. Two tests matched
`deploy.mjs` with regexes — one to prove a mode bakes the launch URL, another to
prove the warm step follows the publish — so moving a line in the script could
fail a test that had nothing to do with what changed.

## Decision

1. **One config module.** `scripts/deploy-config.mjs` replaces
   `scripts/site-hosts.mjs` and holds the launch, dev and UAT hosts, the image
   host, the Cloudflare account ID, the retired account IDs and
   `DEPLOY_MODES` — each mode's Pages project, its branch, the origin it bakes,
   the host it warms and the env it builds with. Every public value has a
   resolver that keeps its environment override (`BMC_LAUNCH_SITE_URL`,
   `NEXT_PUBLIC_IMAGE_BASE_URL`).
2. **The script reads it.** `scripts/deploy.mjs` imports the module and keeps
   only what genuinely varies by machine: the project, branch and host
   overrides layered on top of the mode entry, and the mode's closing line,
   which has to name the project actually deployed to. It declares no mode table
   of its own — a guard in `indexing-policy.test.ts` fails if it names a warm
   host or a `BMC_RELEASE` flag again.
3. **The workflow stops restating it.** `.gitea/workflows/deploy.yml` sets only
   `CLOUDFLARE_API_TOKEN`. `deploy.mjs` refuses a `CLOUDFLARE_ACCOUNT_ID` that
   is the retired one or that disagrees with the config, and sets the configured
   account itself when a token is present, so the deploy can never land in a
   different account than the config names.
4. **The app reads it too.** `src/lib/images.ts` derives
   `RELEASE_IMAGE_BASE_URL` from `DEPLOY_MODES.production.siteUrl` rather than
   naming the image host a second time.
5. **Tests import, they do not regex.** `indexing-policy.test.ts`,
   `images.test.ts` and `warm-images.test.ts` import the module and assert on the
   values and the mode map. The one source-text check that remains is the
   deploy's ordering (the warm step runs after the wrangler publish), which is a
   property of execution order rather than of a value.

## Consequences

- Changing a host is one edit in one file; a value cannot drift between the
  workflow, the script and the app.
- A release and the diff that ships both point at the same image host, so the
  warm step cannot warm one host while the pages reference another.
- The account ID is in the repository, not only in CI settings. It is not a
  secret (it appears in every deploy's output), and naming it once is what lets
  the guard catch a mismatched token and account together.
- The mode map is the single description of a deploy, so a new mode is an entry
  in `DEPLOY_MODES` plus a case in the workflow, not a new constant in each file.
- **Adding a mode** is those two edits and nothing else: add the entry to
  `DEPLOY_MODES` (project, branch, `siteUrl`, `warmBase`, `buildEnv`), add it to
  `MODE_OVERRIDES` in `deploy.mjs` only if it needs a project-name override or
  its own closing line, and add the `case` to `.gitea/workflows/deploy.yml`.
  The entry's declarative fields are what `deploy.mjs` builds and warms with.
