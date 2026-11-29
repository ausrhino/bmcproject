# 0001 — main / dev / short-lived feature branches

Status: accepted (2026-11-27, #33); amended (2026-11-27: `staging` renamed to `dev`, deploys moved to Gitea Actions); amended (2026-11-29: `uat` added between `dev` and `main`); amended (2026-11-29: `main` deploys from its push and tags the release)

## Context

Until now each ticket was committed straight to `main`. That was fine while the site was noindex and nobody outside the team looked at it. Before launch, production has to change only after the client has seen the change and signed it off, and the repo owner still reviews every ticket on its own.

The repo is on self-hosted Gitea, and Cloudflare Pages cannot read that remote, so a Pages Git integration cannot drive the build. The branch model is enforced by the scripts, Gitea branch protection and the Gitea Actions workflow that builds and pushes the export with wrangler.

## Decision

**Amended 2026-11-29:** `main` now fast-forwards from `uat`, and `uat` deploys the acceptance build. See the amendment at the end. The bullets below describe the original two-environment model.

- `main` is production and changes only by a **fast-forward** to `origin/dev` (`npm run promote`). Only `dev` deploys at present: `main` has no live environment, and `npm run deploy:main` (noindex) and `npm run deploy` (indexable release) are the deliberate steps for the launch switchover.
- `dev` is for integration and is published as the client preview at `bmc-dev.sentdata.pro`. It is noindexed too.
- Each ticket gets a short-lived `feature/<n>-slug` or `fix/<n>-slug` cut from `dev`. It reaches `dev` through a Gitea PR, **squash-merged**, so each ticket is one `(#n)` commit.
- Hotfixes go through `dev` too, so the fast-forward never breaks.
- `.gitea/workflows/deploy.yml` runs the tests and deploys `dev` on a push to it. `main` does not deploy automatically; feature branches deploy only when the workflow is run by hand.

## Rejected

- **Gitflow** (`develop`, `release/*`, `hotfix/*`): too much ceremony for one developer and a static site with no versioned releases.
- **dev → staging → main**: a third environment branch with no audience of its own.
- **Trunk only** (status quo): gives no place for client review that production cannot reach.
- **Mirroring the repo to GitHub** so Cloudflare's Git integration can build it: a second remote and a second source of truth just to trigger a deploy, when wrangler can push the same export from Gitea Actions.

## Amended - 2026-11-29: UAT between dev and main

The client now signs off a separate UAT build before production. The model becomes:

- `dev` is integration and the internal preview at `bmc-dev.sentdata.pro`.
- `uat` is cut from `dev` by fast-forward (`npm run uat`) and deploys the client acceptance build at `bmc-uat.sentdata.pro`. It is noindex.
- `main` fast-forwards to `origin/uat` after sign-off (`npm run promote`). `npm run deploy` then publishes the indexable release to `bmc-prod`.

This reverses the earlier rejection of a three-environment model. UAT now has an audience of its own, the client, and the sign-off gate is the reason the branch exists. The rest of the model is unchanged: feature work still lands on `dev` through a squash-merged PR, and hotfixes still take the same path through `dev` and `uat`.

## Amended - 2026-11-29: production deploys from the main push

The Gitea Actions `deploy` workflow now runs on a push to `main` as well as `dev` and `uat`. A production deploy leaves a visible run, rather than happening only on a workstation with a tag as its sole record. The push publishes the indexable release to `bmc-prod` and then creates the `v<version>` tag on the commit it shipped. A preflight fails the run before deploying when the version has not advanced, so a tag is never moved and a release still means a new version.

`npm run release` keeps the version and tag check and the promotion, but no longer deploys or tags locally, so one release is not published twice. `npm run deploy` remains the manual retry from a clean `main`, and is the one path that can publish without a new tag.

The sign-off gate is unchanged: `main` still moves only by fast-forward from `uat` after client acceptance, so the push that deploys is the promotion itself. `npm run deploy:main` is retired separately; until then it can still overwrite the production project with a noindex build.
