# 0016 - The runner, not concurrency, serialises CI jobs

- Status: accepted
- Date: 2026-12-08
- Tickets: #257

## Context

The Gitea Actions runner is a container on its own host: 4 vCPU and 6 GiB. It
was registered with `capacity: 2`, and each job container is capped at
`--memory 2500m --cpus 2`, so two builds could take 5 GiB and every core. The
log shows that happening: tasks 246 (backup) and 247 (deploy) started in the
same second, and 248 and 249 again a few minutes later. On a host that size two
`npm ci` + `next build` + `wrangler` runs oversubscribe memory and CPU; the
runner then loses its gRPC connection to Gitea ("No Response from RunDaemon",
`UpdateLog ... deadline exceeded`) and the job looks stalled.

The workflows tried to control this with `concurrency` groups: one per ref in
`deploy.yml`, one global group in `backup.yml`. On this Gitea version that is
worse than nothing. A job that is admitted and waiting for a runner does not
hold its group and is cancelled by the next entrant even with
`cancel-in-progress: false` (go-gitea/gitea#39459); only one run can be pending
per group (#39195); and a cancelled run can leave the group locked, so the next
run waits indefinitely — the `cancelling` run #253. The upstream workaround for
#39195 is to stop using `concurrency` and let a capacity-1 runner's FIFO queue
serialise.

## Decision

1. **One job at a time on the runner.** `/opt/gitea-runner/config.yaml` sets
   `runner.capacity: 1`, `runner.fetch_timeout: 30s` and
   `runner.shutdown_timeout: 10m`. This is host configuration rather than a
   repository file, so the values are recorded here and in the README; a rebuilt
   runner must be configured the same way. Recreate the container with
   `/opt/gitea-runner/start.sh` only while the queue is empty: it uses
   `docker rm -f`, which does not wait for `shutdown_timeout` the way a normal
   stop or reboot does.
2. **No workflow `concurrency`.** Both workflows drop it. The runner's task queue
   is FIFO, so a push waits its turn instead of being cancelled or silently
   discarded.
3. **A superseded push exits early.** After checkout, `deploy.yml` compares
   `GITHUB_SHA` with the tip of the pushed branch. If the branch has moved, a
   newer run is already queued to deploy that tip, so the step writes
   `current=false` and every build, test and deploy step is skipped. A queued
   stale run then costs a checkout and an `ls-remote` — about ten seconds —
   instead of a full build and a publish.
4. **`main` still deploys exactly what it ships.** The guard skips a superseded
   main run, and only the run for the tip reaches the tag step, so a tag is
   created only for a commit that was actually published. `npm run deploy` from a
   clean `main` remains the manual retry.

## Consequences

- A push to `dev`, `uat` or `main` now costs two queued jobs: the backup
  (roughly 15 seconds) and the deploy (roughly 50 seconds). A three-branch
  release burst takes a couple of minutes and never has two builds in flight.
- The runner is shared by every repository on the instance, so capacity 1 queues
  other projects' jobs as well. That is the correct trade on a 4 vCPU / 6 GiB
  host.
- The 15-minute job timeout stays as the only post-start wedge guard, because a
  job that has already started can only be stopped by cancelling the run. If a
  run does jam, `POST /api/v1/repos/cjdata/bmc/actions/runs/{id}/force-cancel`
  closes it without waiting for the runner. Re-dispatch the branch rather than
  re-running an old commit: the tip check deliberately skips a run whose commit
  is no longer the tip.
- A `workflow_dispatch` for a commit that is no longer the branch tip is skipped
  for the same reason. The newer push has its own run.
