# 0015 - GitHub holds a backup mirror, not a second remote

- Status: accepted
- Date: 2026-12-06
- Tickets: #249

## Context

Gitea is the only remote and it runs on one self-hosted machine in the office
network. Every branch, tag and release of this site exists in exactly one place;
the Cloudflare deploys leave nothing behind that could be restored from, and the
export is regenerated from git on each publish. Losing that machine loses the
project.

ADR 0001 already rejected a GitHub mirror, but for a narrower reason: it was
proposed so Cloudflare's Git integration could build from it, which would have
made a second source of truth and a second place to deploy from. That objection
is about GitHub as an input. Nothing in it argues against GitHub as an output.

## Decision

1. **One-way mirror.** `.gitea/workflows/backup.yml` copies the repository to
   `ausrhino/bmcproject` on every push and once a day. Nothing is ever fetched,
   pulled or cloned back; restoring means pushing the GitHub copy into a new
   Gitea, which is a deliberate human action and not part of any workflow.
2. **Every branch and tag, pruned.** The run makes a mirror clone of the
   repository and pushes `refs/heads/*` and `refs/tags/*` with `--prune --force`.
   The copy is exact: a branch or tag deleted in Gitea is deleted on GitHub, and
   an amended or rebased branch propagates instead of wedging every later run.
   Ticket branches go up too — a backup that silently dropped them would be half
   a backup. A mirror clone is used rather than fetching into `refs/remotes` so
   the refs arrive as `refs/heads/*` directly: `refs/remotes/origin/*` also
   matches the `origin/HEAD` symref, which lands on GitHub as a branch called
   `HEAD`. `git push` has no `--prune-tags` (that is a `git fetch` option), and
   passing the tags refspec explicitly prunes tags just the same.
3. **The git history is the backup.** Issues, pull requests, the wiki and
   releases are not copied, and `.data/` is untracked so the raw supplied assets
   are outside it. A complete instance backup is Gitea's own dump, and remains
   undecided.
4. **The copy cannot act.** Actions are disabled on the GitHub repository.
   `.gitea/workflows/deploy.yml` travels as data — GitHub only reads
   `.github/workflows/`, which this repository does not have — and disabling
   Actions makes "the copy is inert" a setting rather than a property of where a
   file happens to live.
5. **One secret, one name.** The token is the repository secret
   `BACKUP_TOKEN_GITHUB`: a fine-grained GitHub token scoped to that single
   repository, Contents read and write. `BACKUP_REPO` in the workflow is the one
   place the target is named.
6. **No `uses:` steps.** The job is git and the tokens Gitea already provides.
   The runner resolves `actions/checkout` by downloading a tarball from
   `codeload.github.com`, which this host cannot reach reliably — the first run
   died on that timeout, not on the mirror. A backup that depends on a download
   it cannot complete is not a backup, and the deploy workflow has the same
   exposure through the same action.

## Consequences

- The history survives losing the Gitea host. Nothing else about the project
  does, so this is the floor of a backup plan rather than the whole of one.
- A commit pushed directly to GitHub is destroyed by the next run. That is the
  intended reading of "backup", and it is why the repository description says so
  and why no contributor is given write access to it.
- The token expires. An expired token fails the workflow and leaves the backup
  silently stale in the meantime, so replacing it is a diary entry, not a
  cleanup task. The workflow fails loudly when the secret is missing or empty
  rather than pushing to an unauthenticated URL.
- The daily `schedule` run depends on the runner supporting cron; the push
  trigger covers every real change, so a broken schedule is a nuisance and not a
  gap. A branch deletion or a tag push still mirrors correctly because the clone
  is of the whole repository rather than the ref that triggered the run, which a
  single-ref checkout would not have been.
- Every push now costs a second network round trip after the deploy. The first
  run moves the whole history — a few hundred MiB — and later runs send only new
  objects.
