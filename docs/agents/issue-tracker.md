# Issue tracker: Gitea

Issues and specs for this repo live as Gitea issues in `cjdata/bmc` on the self-hosted instance at <https://gitea.tailc8505.ts.net>. The `origin` remote points there.

Use the **`gitea` MCP tools** (or the REST API) for every tracker operation. `origin` is the only remote you read from or push to. GitHub does hold a copy of the git history (`ausrhino/bmcproject`), but it is a one-way backup written by `.gitea/workflows/backup.yml`: it carries no issues, pull requests or wiki, and the next mirror run overwrites anything committed there. So `gh` is never the right tool here.

## Conventions

The MCP server starts with `-S repository,issue,label,pull_request,commit,branch,file,search`, so issues, PRs, comments, labels (including label definitions), dependencies and attachments are all reachable. Releases, wiki, projects and tags are not — use REST for those.

| Operation | Call |
| --- | --- |
| Create an issue | `tools.gitea.issue_write({ owner: "cjdata", repo: "bmc", method: "create", title, body, labels })` |
| Read an issue | `tools.gitea.issue_read({ owner, repo, method: "get", issue_number })` |
| Read its comments | same, `method: "get_comments"` |
| List issues | `tools.gitea.list_issues({ owner, repo, state: "open", labels })` |
| Full-text search | `tools.gitea.search_issues({ query: "repo:cjdata/bmc <terms>" })` |
| Comment on an issue | `issue_write({ method: "add_comment", issue_number, body })` |
| Apply labels | `issue_write({ method: "add_labels", issue_number, labels: [...] })` |
| Remove one label | `issue_write({ method: "remove_label", issue_number, label_id })` |
| Replace all labels | `issue_write({ method: "replace_labels", issue_number, labels: [...] })` |
| Claim / assign | `issue_write({ method: "update", issue_number, assignees: ["cjdata"] })` |
| Change title or body | `issue_write({ method: "update", issue_number, title, body })` |
| Close | comment the explanation first, then `issue_write({ method: "update", issue_number, state: "closed" })` |
| Blocking | `issue_write({ method: "add_dependency", dependency_type: "blocked_by", issue_number, related_issue_number })` |
| Read blockers | `issue_read({ method: "get_blocked_by" })` / `{ method: "get_blocking" }` |

Issue numbers are repo-scoped and shared with pull requests, so a bare `#42` may be either. Resolve with `issue_read` and fall back to `tools.gitea.pull_request_read` / `tools.gitea.list_pull_requests` if it turns out to be a PR.

Gitea's native issue dependencies are the canonical, UI-visible way to express blocking — prefer them over prose. A ticket is startable when every `blocked_by` issue is closed.

Search is instance-wide by default: an unscoped `search_issues` returns hits from every repo you can see, each tagged with its `repository`. Always scope with the `repo:cjdata/bmc` qualifier, and check the `repository` field of anything you didn't ask for.

## Label definitions

Label definitions are managed through the `label_*` tools — no REST, no token handling.

| Operation | Call |
| --- | --- |
| List labels | `tools.gitea.label_read({ owner: "cjdata", repo: "bmc", method: "list_repo_labels" })` |
| Read one | `label_read({ method: "get_repo_label", id })` |
| Create | `tools.gitea.label_write({ owner, repo, method: "create_repo_label", name, color: "#RRGGBB", description })` |
| Rename / recolour / re-describe | `label_write({ method: "update_repo_label", id, name, color, description })` |
| Delete | `label_write({ method: "delete_repo_label", id })` |

`label_write` also covers org-level labels (`create_org_label` and friends, with `org` instead of `owner`/`repo`). Deleting a label removes it from every issue that carries it.

The five triage labels are already in place — see `docs/agents/triage-labels.md`.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

When set to `yes`, PRs run through the same labels and states as issues, using the `pull_request_*` equivalents: `pull_request_read` for the body, diff and review comments, `pull_request_write` for `update`, `add_comment`-style discussion, and closing; labels are applied through the same `issue_write` label methods, since Gitea stores PR labels on the underlying issue.

## When a skill says "publish to the issue tracker"

Create a Gitea issue in `cjdata/bmc`.

## When a skill says "fetch the relevant ticket"

Read it with `issue_read({ method: "get" })`, plus its comments and labels.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue holding the Notes / Decisions-so-far / Fog body; **child** tickets are issues linked to it.

- **Map**: `issue_write({ method: "create", title, body, labels: ["wayfinder:map"] })`. If that label doesn't exist yet, create it first (see **Label definitions**).
- **Child ticket**: create it with `Part of #<map>` as the first body line and add it to a task list in the map body. Labels: `wayfinder:<type>` (`research` / `prototype` / `grilling` / `task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: native dependencies (see **Conventions**).
- **Frontier query**: `list_issues({ state: "open" })`, then `issue_read` the candidates to drop any with an open `blocked_by` edge, any with an assignee, or any labelled `needs-triage` / `needs-info`; first in map order wins.
- **Claim**: `issue_write({ method: "update", issue_number, assignees: ["cjdata"] })` — the session's first write.
- **Resolve**: comment the answer, close the issue, then append a context pointer to the map's Decisions-so-far.
