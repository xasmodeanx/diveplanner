# Juniper Breaks · Release decisions

**Current step · Review the changes after RC1.** The [hosted preview](https://xasmodeanx.github.io/diveplanner-beta/) stays on RC1. This branch corrects outing headings and interrupted rehearsals. The guest story still ends at the V and the guide leads the debrief. The [review findings](docs/VERIFICATION.md#review-findings) track the original failures and focused retests.

**Next decision · Select the build for phone trials.** Review the [focused plan](tests/qa-browser/rc1-review/QA_PLAN.md) on this branch before replacing the preview. Use a fresh browser profile for local review. The branch still carries the RC1 label. Before publishing a new build, update the label and all cache keys together under the [release procedure](docs/RELEASE.md). Record the tested revision for each trial. Full regression and approval for production remain separate.

| Open gate | Responsible reviewer | Evidence to collect |
| --- | --- | --- |
| Guest visit | Local guest and facilitator | From a real message identify the proposed meeting, distinguish the lake pin, find a discovery and explain the buddy display without coaching. |
| Guide rehearsal | Outing leader | Read the script outdoors. Interrupt, enlarge, show the map, return privately and continue. Check shore-only and shortened outings. |
| Access and usability | Device testers | Android and iOS phone coverage, screen reader, landscape, enlarged text, reduced motion, intermittent reception and both MySSI scans. |
| Local facts | Local guide | Reconfirm directions, public rules, emergency access and the actual meaning of the terrain estimates. Preserve uncertainty around the truck. |
| Operational interpretation | Qualified diving reviewer | Check spoken claims, calculation domains, altitude and gradient assumptions, residual differences from instruments and the risk of mistaking examples for permission to dive. |
| Release | Maintainer and owner | Complete regression and production build rehearsal, check recovery, review the final diff and decide on promotion. |

Record a failing scenario against its [requirement](docs/REQUIREMENTS.md). Fix and retest critical defects before proposing another candidate. Keep research on differences from physical instruments separate from guest readiness.

## After acceptance

Prioritize observed failures and the [maintenance schedule](docs/SUSTAINMENT.md). A verified wreck position, new reservoir observations or a different site would reopen the affected evidence. A second site needs an identity contract and a separate field review. Technical diving and operational decompression planning require new requirements and validation.

The [restoration history](docs/history/ROADMAP.md) explains earlier trade-offs. Its old task lists and preview instructions are historical.
