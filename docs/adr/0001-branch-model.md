# 0001 — main / staging / short-lived feature branches

Status: accepted (2026-11-27, #33)

## Context

Until now each ticket was committed straight to `main`. That was fine while the site was noindex and nobody outside the team looked at it. Before launch, production has to change only after the client has seen the change and signed it off, and the repo owner still reviews every ticket on its own.

The repo is on self-hosted Gitea, and deploys are pushed from a workstation with wrangler. No CI or Git integration enforces anything, so the scripts and Gitea branch protection have to do it.

## Decision

- `main` is production and changes only by a **fast-forward** to `origin/staging` (`npm run promote`). `npm run deploy` refuses any branch other than `main`, a dirty tree, or a `main` that is not level with origin.
- `staging` is for integration and is published as the client preview (`staging.bmc-dfc.pages.dev`, which bmc-dev.sentdata.pro points at).
- Each ticket gets a short-lived `feature/<n>-slug` or `fix/<n>-slug` cut from `staging`. It reaches `staging` through a Gitea PR, **squash-merged**, so each ticket is one `(#n)` commit.
- Hotfixes go through `staging` too, so the fast-forward never breaks.

## Rejected

- **Gitflow** (`develop`, `release/*`, `hotfix/*`): too much ceremony for one developer and a static site with no versioned releases.
- **dev → staging → main**: a third environment branch with no audience of its own.
- **Trunk only** (status quo): gives no place for client review that production cannot reach.
