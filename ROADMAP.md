# Juniper Breaks · Release decisions

## Where we are

**Goal · A guest can picture the dive and arrive prepared. The professional can deliver the right briefing under pressure.** The current phase reconciles that journey with the release candidate. Exit requires a class visit without setup, an independently created outing that reads correctly, a guide rehearsal through return and the release checks below.

**Now · Plan 4.** The owner operationally accepted Adventure and Explore on Plan 2 (90ba1fc) and verified their information. Guest Plan received positive feedback. The [phone preview](https://xasmodeanx.github.io/diveplanner-beta/) now focuses on gated Pro preparation, calculated limits, guest proofreading, two private briefing decks and About. Recheck the shared header, Free swim and daylight changes. Exit this review when a guide can prepare, proofread and share an outing, a separate recipient agrees with the preview and the guide can deliver the matching briefing. [Current checks](docs/VERIFICATION.md#plan-4-review) leave physical code recognition and production approval open.

**Earlier build evidence.** The earlier RC1 trial used source `966b483`. The branch at `7439966` improved headings and same-tab rehearsal recovery. [Operational checks](docs/VERIFICATION.md#operational-review) then found contradictions and six failing browser cases. Documentation through 589ad3c changed no runtime behavior. The [phone preview](https://xasmodeanx.github.io/diveplanner-beta/) went from Explore 1 at `8adbcfd` to Explore 2 at `9f941ad` with full overview entry and a rippled water surface.

**Decisions.** One ordinary address serves a whole class. Professionals create independent links for outings and communicate changes or cancellations directly. No editing lifecycle, per-student setup or automatic transfer of past plans is required. Guests return at the V, the guide leads the debrief and personal logs stay external. See [the visit](docs/CONOPS.md) and [constraints](docs/CONSTRAINTS.md).

**19 December · After Plan 1.** Show the site QR at entry and retain the flag in Plan. Keep parking with the meeting. Match the units switch to Settings and explain dive types on demand. Separate the built-in professional QR from invitation buddies. Keep a final emergency card and open the call actions on request.

**19 December · After Explore 5.** One continuous guest itinerary replaces section shortcuts. Put packing and park access before the meeting. Keep the organizer’s chosen meeting independent of directions. Move emergency information to a visible final card. The release review phase continues.

**18 December · After Explore 4.** The owner confirmed there are no private drafts or old links to preserve. One editable Pro plan and an explicit preview replace parallel rehearsals. Retire previous readers and beta redirects. Keep the live site separate. This changes S1, S4 and S8 within the same review phase. The briefing review remains open.

**Acceptance baseline.** Start with the [unaided class visit](docs/VERIFICATION.md#field-sequence). Score the separate invitation and guide exercises independently. [Earlier test names](docs/VERIFICATION.md#reading-earlier-tests) still cover useful behavior, including some obsolete steps. The current checks restore the changed-plan explanation and separate the retired buddy playback, guest swim and comparison outcomes. Human trials remain open.

**Paused briefing review.** Compare the original guide script with the complete current rehearsal, including missing numbers, early return, lost place and the written fallback. Preserve useful prompts without assuming an encounter. Review the guide’s ability to speak from the phone before deciding on implementation.

**Pending application work.** Reconcile missing-limit speech and time contradictions (JB-131–132), remove new walk authoring while preserving old meanings (JB-127), and review cue roles, the changed-dive prompt on the sent copy and deliberate link selection (JB-049, JB-065, JB-129). Preserve private draft, map cover, role and clipboard protections. Reconcile obsolete assertions with replacement fault checks. The remaining Plan and briefing changes and any publication require separate decisions.

Before replacing the preview, select an identified phone build, update its label and cache keys together under the [release procedure](docs/RELEASE.md) and record results at that revision. Use the [focused plan](tests/qa-browser/history/rc1-review/QA_PLAN.md) as historical replay alongside the [current exercises](docs/VERIFICATION.md#whole-visit-checks).

| Open gate | Responsible reviewer | Evidence to collect |
| --- | --- | --- |
| Guest visit | Local guest and facilitator | Try the ordinary class address first. From a separate real outing message identify the proposed meeting, distinguish the lake pin, find a discovery and distinguish the map readings from the Free swim computer without coaching. |
| Guide rehearsal | Outing leader | Read the script outdoors. Interrupt, enlarge, show the map, return privately and continue. Check both a normal dive and an early return with no sighting. |
| Access and usability | Device testers | Android and iOS phone coverage, screen reader, landscape, enlarged text, reduced motion, intermittent reception and both MySSI scans. |
| Local facts | Local guide | Reconfirm directions, public rules, emergency access and the actual meaning of the terrain estimates. Preserve uncertainty around the truck. |
| Operational interpretation | Qualified diving reviewer | Check spoken claims, calculation domains, altitude and gradient assumptions, residual differences from instruments and the risk of mistaking examples for permission to dive. |
| Release | Maintainer and owner | Complete regression and production build rehearsal, check recovery, review the final diff and decide on promotion. |

Record a failing scenario against its [requirement](docs/REQUIREMENTS.md). Fix and retest critical defects before proposing another candidate. Keep research on differences from physical instruments separate from guest readiness.

## After acceptance

Prioritize observed failures and the [maintenance schedule](docs/SUSTAINMENT.md). A verified wreck position, new reservoir observations or a different site would reopen the affected evidence. A second site needs an identity contract and a separate field review. Technical diving and operational decompression planning require new requirements and validation.

The [restoration history](docs/history/ROADMAP.md) explains earlier trade-offs. Its old task lists and preview instructions are historical.
