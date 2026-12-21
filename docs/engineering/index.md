# Juniper Breaks · Engineering guide

- **Scope** Shore 1 · Static browser guide, local tools and production delivery.
- **Status** current
- **Basis** [Owner decisions](ROADMAP.md) and [verification](VERIFICATION.md).
- **Format** 1

## Start here

| Task | Actor | First scenario |
| --- | --- | --- |
| Share the cove or an outing | Instructor or organizer | [S1 · Sharing](CONOPS.md#scenarios) |
| Visit the site or return from a message | Guest | [S2 · First visit and return](CONOPS.md#scenarios) |
| Follow Bubbles or swim independently | Guest | [S3 · Explore](CONOPS.md#scenarios) |
| Check a plan or brief privately | Professional | [S4–S5 · Preparation and briefing](CONOPS.md#scenarios) |
| Recover a lost visit | Recipient | [S6 · Interruption](CONOPS.md#scenarios) |
| Question a number or check a build | Reviewer or maintainer | [S7–S8 · Evidence and delivery](CONOPS.md#scenarios) |

### Before relying on a result

Read the [assurance summary](VERIFICATION.md#assurance-by-obligation) and [open findings](VERIFICATION.md#findings-and-gaps) first. Compare Shore 1 with the [December observations](../TERRAIN.md#december-shoreline). Preserve [JB-C5 and JB-C6](CONSTRAINTS.md#constraints). Read the [Shore 1 decision](VERIFICATION.md#owner-acceptance) separately from the [delivery evidence](VERIFICATION.md#shore-1-delivery). See [the visitor guide](../GUIDE.md) and [decision history](../HISTORY.md).

## Commands

| Directory | Prerequisites | Action | Expected signal | Failure and recovery |
| --- | --- | --- | --- | --- |
| Repository root | Clean tracked source, Node.js 24 and Python 3 | Run `node --test tests/*.test.cjs`. See [observations](VERIFICATION.md#results-and-evidence). | Read counts and individual assertions. The intake ran 124 tests. | Preserve a failure with its inputs before retrying. Do not infer browser coverage. |
| Repository root | POSIX shell and fresh directory outside the project | Use [the local recipe](../../AGENTS.md#try-a-change-locally), including comparison generation, byte comparison, stage and check. | Two identical manifest hashes, then a loopback site with three choices. | If the tracked comparison differs, stop and follow [release and rollback](../RELEASE.md). Never overwrite a human edit. |
| Repository root | Playwright and Chrome, synthetic data | Run [browser checks](VERIFICATION.md#browser-replay), [phone sequence](../../tests/qa-browser/explore/QA_PLAN.md) and [shore review](../../tests/qa-browser/shore/QA_PLAN.md). | Read actual guest output and observe recovery. Inspect every failure. | A fallback confirms only its path. Isolate and repeat an interrupted case, retaining both results. |
| Repository root | Any text editor | Find a JB ID under [requirements](REQUIREMENTS.md), then its [matrix row](VERIFICATION.md#verification-matrix), case, result and findings. | One stable ID points to its purpose, component, procedure and limits. | For an old ID read [History](REQUIREMENTS.md#history) and check each successor individually. |

### Reading the records

Start with a scenario. Compare the actor’s observable result with the obligation and its individual case. A suite name or a source annotation alone supplies no pass. Search for the case ID in Results and evidence. For a changed rule trace callers and check the original counterexample too. Record the build and outstanding gaps before relying on earlier results.

## Map

| Task | Authority | Implementation | Check |
| --- | --- | --- | --- |
| Choose the supported journey | [Scenarios](CONOPS.md) and [limits](CONSTRAINTS.md) | [Entry](../../index.html) and [controller](../../src/app.js) | [Participant tasks](VERIFICATION.md#validation-cases) |
| Design a message or control | [Audience](AUDIENCE.md) and [voice](VOICE.md) | [Guest copy](../../src/guide.js) and [private prompts](../../src/presenter.js) | [Check the recipient](VERIFICATION.md#validation-cases) |
| Change a promise or review a number | [Requirements](REQUIREMENTS.md) and [architecture](ARCHITECTURE.md) | [Clearance](../../src/clearance.js), [terrain evidence](../TERRAIN.md) and linked components | [Verification](VERIFICATION.md) |
| Plan maintenance or release | [Roadmap](ROADMAP.md) and [sustainment](../SUSTAINMENT.md) | [Packager](../../tools/stage.py) and [release procedure](../RELEASE.md) | [Evidence](VERIFICATION.md#results-and-evidence) and [release notes](../../CHANGELOG.md) |

## Open work

| Open item | Impact | Next check |
| --- | --- | --- |
| [Gas and unit labels](VERIFICATION.md#correction-replay) | A guide must match each diver to the right result. | Check row removal and recovery on a real phone with an assistive reader. |
| [Example map in a proof](VERIFICATION.md#shore-1-delivery) | The sender and guest can see different water levels. | Compare the received plan in a separate profile and check the map settings. |
| [Copy interruption](VERIFICATION.md#correction-replay) | An external clipboard can change after a browser tab closes. | Check the pasted invitation in a fresh tab before sending. |
| [Operating and field limits](ROADMAP.md#open-work) | A successful build cannot verify a location, equipment model or a person's comprehension. | Obtain separate qualified and field observations. |
