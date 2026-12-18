# Juniper Breaks · Release decisions

RC1 freezes the experience for acceptance. [One preview](https://xasmodeanx.github.io/diveplanner-beta/) replaces parallel builds. The next decision is whether to promote this candidate after testing.

The [review findings](docs/VERIFICATION.md#review-findings) distinguish the guest title issue, missing invitation details, briefing recovery, guest debrief scope and comparison coverage. Review these during acceptance. Decide on any behavior change separately before promotion.

| Open gate | Responsible reviewer | Evidence to collect |
| --- | --- | --- |
| Guest visit | Local guest and facilitator | From a real message identify the proposed meeting, distinguish the lake pin, find a discovery and explain the buddy display without coaching. |
| Guide rehearsal | Outing leader | Read the script outdoors. Interrupt, enlarge, show the map, return privately and continue. Check shore-only and shortened outings. |
| Access and usability | Device testers | Android and iOS phone coverage, screen reader, landscape, enlarged text, reduced motion, intermittent reception and both MySSI scans. |
| Local facts | Local guide | Reconfirm directions, public rules, emergency access and the actual meaning of the terrain estimates. Preserve uncertainty around the truck. |
| Operational interpretation | Qualified diving reviewer | Check spoken claims, calculation domains, altitude and gradient assumptions, residual differences from instruments and the risk of mistaking examples for permission to dive. |
| Release | Maintainer and owner | Complete regression and production build rehearsal, check recovery, review the final diff and decide on promotion. |

The [two walkthrough failures](docs/VERIFICATION.md#walkthrough-results-on-rc1) remain open on RC1. Check keyboard entry and the route back to Adventure before relying on the walkthrough for acceptance.

Record a failing scenario against its [requirement](docs/REQUIREMENTS.md). Fix and retest critical defects before proposing another candidate. Keep research on differences from physical instruments separate from guest readiness.

## After acceptance

Prioritize observed failures and the [maintenance schedule](docs/SUSTAINMENT.md). A verified wreck position, new reservoir observations or a different site would reopen the affected evidence. A second site needs an identity contract and a separate field review. Technical diving and operational decompression planning require new requirements and validation.

The [restoration history](docs/history/ROADMAP.md) explains earlier trade-offs. Its old task lists and preview instructions are historical.
