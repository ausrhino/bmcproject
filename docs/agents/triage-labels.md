# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

All five already exist on `cjdata/bmc` (Gitea), created with these colours and descriptions:

| Label             | Colour    | Description                                    |
| ----------------- | --------- | ---------------------------------------------- |
| `needs-triage`    | `#e4c441` | Maintainer needs to evaluate this issue        |
| `needs-info`      | `#b48ead` | Waiting on reporter for more information       |
| `ready-for-agent` | `#76a52f` | Fully specified, ready for an AFK agent        |
| `ready-for-human` | `#00788a` | Requires human implementation                  |
| `wontfix`         | `#8c8c8c` | Will not be actioned                           |

Edit the "Label in our tracker" column if you adopt a different vocabulary — then rename or recreate the labels in Gitea to match (see `docs/agents/issue-tracker.md` for the `label_*` tools).
