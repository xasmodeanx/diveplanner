# Juniper Breaks · Release decisions

## Where we are

**Plan 4 · 19 December 2026.** The owner accepted the complete experience for operations, confirmed review of all aspects of the dive and authorized [PR #1](https://github.com/xasmodeanx/diveplanner/pull/1) for production. Remaining feedback was described as minor. No specific follow-up defect was reported. See [build evidence](docs/VERIFICATION.md#plan-4-review) and [release and rollback](docs/RELEASE.md).

Guests can picture the dive and arrive prepared. Preserve the welcome from Bubbles and the whole map on entry. Pro uses one editor per tab, four required stages with optional buddy details, separate Tools, a full guest Review before sharing and two private briefing decks. New plans require the meeting, time and pressure limits and equipment checks. Keep the original disclaimer and aggregate comparison in About. See [the visit](docs/CONOPS.md) and [operating limits](docs/CONSTRAINTS.md).

## Earlier decisions

**Earlier build evidence.** The earlier RC1 trial used source `966b483`. The branch at `7439966` improved headings and same-tab rehearsal recovery. [Operational checks](docs/VERIFICATION.md#operational-review) then found contradictions and six failing browser cases. Documentation through 589ad3c changed no runtime behavior. The [phone preview](https://xasmodeanx.github.io/diveplanner-beta/) went from Explore 1 at `8adbcfd` to Explore 2 at `9f941ad` with full overview entry and a rippled water surface.

**Decisions.** One ordinary address serves a whole class. Professionals create independent links for outings and communicate changes or cancellations directly. No editing lifecycle, per-student setup or automatic transfer of past plans is required. Guests return at the V, the guide leads the debrief and personal logs stay external. See [the visit](docs/CONOPS.md) and [constraints](docs/CONSTRAINTS.md).

**19 December · After Plan 1.** Show the site QR at entry and retain the flag in Plan. Keep parking with the meeting. Match the units switch to Settings and explain dive types on demand. Separate the built-in professional QR from invitation buddies. Keep a final emergency card and open the call actions on request.

**19 December · After Explore 5.** One continuous guest itinerary replaces section shortcuts. Put packing and park access before the meeting. Keep the organizer’s chosen meeting independent of directions. Move emergency information to a visible final card. The release review phase continues.

**18 December · After Explore 4.** The owner confirmed there are no private drafts or old links to preserve. One editable Pro plan and an explicit preview replace parallel rehearsals. Retire previous readers and beta redirects. Keep the live site separate. This changes S1, S4 and S8 within the same review phase. The briefing review remains open.

## Follow-up checks

- On a future [class visit](docs/VERIFICATION.md#field-sequence), observe a first-time guest opening the ordinary address and a separate recipient finding the correct outing, meeting and parking pin.
- The owner confirmed the codes worked in MySSI. Repeat after QR changes. Record Android and iOS coverage, enlarged text and screen reader behavior when observed. Recheck interruption and recovery while the guide uses the private decks outdoors.
- Recheck local access, emergency arrangements, seasonal observations and course criteria when they change. Keep instrument comparisons separate from operational feedback.
- Log a reproducible issue against its [requirement](docs/REQUIREMENTS.md) and retain its regression check. Use [current browser checks](docs/VERIFICATION.md#whole-visit-checks) for changes. Keep retired flows in the [historical replay](tests/qa-browser/history/rc1-review/QA_PLAN.md).

## After acceptance

Prioritize observed failures and the [maintenance schedule](docs/SUSTAINMENT.md). A verified wreck position, new reservoir observations or a different site would reopen the affected evidence. A second site needs an identity contract and a separate field review. Technical diving and operational decompression planning require new requirements and validation.

The [restoration history](docs/history/ROADMAP.md) explains earlier trade-offs. Its old task lists and preview instructions are historical.
