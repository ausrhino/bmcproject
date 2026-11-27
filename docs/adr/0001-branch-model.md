# 0001 — main / dev / short-lived feature branches

Status: accepted (2026-11-27, #33); amended (2026-11-27: `staging` renamed to `dev`, deploys moved to Gitea Actions)

## Context

Until now each ticket was committed straight to `main`. That was fine while the site was noindex and nobody outside the team looked at it. Before launch, production has to change only after the client has seen the change and signed it off, and the repo owner still reviews every ticket on its own.

The repo is on self-hosted Gitea, and Cloudflare Pages cannot read that remote, so a Pages Git integration cannot drive the build. The branch model is enforced by the scripts, Gitea branch protection and the Gitea Actions workflow that builds and pushes the export with wrangler.

## Decision

- `main` is production and changes only by a **fast-forward** to `origin/dev` (`npm run promote`). A push to `main` deploys the production project at `bmc-main.sentdata.pro`; `npm run deploy` is the indexable release build kept for the launch switchover. Until the launch domain is live, `main` is deliberately noindexed.
- `dev` is for integration and is published as the client preview at `bmc-dev.sentdata.pro`. It is noindexed too.
- Each ticket gets a short-lived `feature/<n>-slug` or `fix/<n>-slug` cut from `dev`. It reaches `dev` through a Gitea PR, **squash-merged**, so each ticket is one `(#n)` commit.
- Hotfixes go through `dev` too, so the fast-forward never breaks.
- `.gitea/workflows/deploy.yml` runs the tests and the matching deploy on a push to `dev` or `main`. Feature branches deploy only when the workflow is run by hand.

## Rejected

- **Gitflow** (`develop`, `release/*`, `hotfix/*`): too much ceremony for one developer and a static site with no versioned releases.
- **dev → staging → main**: a third environment branch with no audience of its own.
- **Trunk only** (status quo): gives no place for client review that production cannot reach.
- **Mirroring the repo to GitHub** so Cloudflare's Git integration can build it: a second remote and a second source of truth just to trigger a deploy, when wrangler can push the same export from Gitea Actions.
