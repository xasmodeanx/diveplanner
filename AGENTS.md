# Working on Juniper Breaks

This is a static Lake Pueblo guide for guests and dive professionals. Read [the user journeys](docs/CONOPS.md), [operating constraints](docs/CONSTRAINTS.md), [requirements](docs/REQUIREMENTS.md) and [architecture](docs/ARCHITECTURE.md) first. For experience changes trace [who encounters the result](docs/AUDIENCE.md) and [how to present it](docs/VOICE.md) through the same scenarios. Pair each requirement ID with its individual check in [verification](docs/VERIFICATION.md). Keep superseded design notes historical.

- Keep the public site on its existing version until the owner approves promotion. A merge into main can publish the site. Use a working branch and a reviewed PR.
- Follow [local setup](README.md) and [verification](docs/VERIFICATION.md). Use synthetic invitations and disposable directories outside the checkout. Keep personal data, browser profiles and captures out of version control.
- Preserve historical link readers. A guest opening a message must not inherit another visitor’s plan, notes or clipboard actions. Try an undated plan, canceled outing, changed meeting and missing graphics.
- Edit the comparison template in tools. Rebuild the tracked page with the fixed command in the [release procedure](docs/RELEASE.md). Keep private traces out of both trees.
- When a decision changes, update the affected scenarios, limits, promises, checks and handoff together. Separate agreed use from current behavior and historical evidence. Keep tests for the original fault. Record changed behavior, dependencies and remaining review in the relevant documents. Review traceable units and limits before changing an example. Never infer field acceptance from a browser test.

Use the [maintenance guide](docs/SUSTAINMENT.md) for recurring checks and [roadmap](ROADMAP.md) for open work.
