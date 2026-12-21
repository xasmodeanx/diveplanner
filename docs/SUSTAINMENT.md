# Maintaining Juniper Breaks

**Shore 1 production.** Start with the [accepted baseline](engineering/VERIFICATION.md#owner-acceptance). Record actual device, code recognition and guide observations separately as they arrive. Keep [production and beta](RELEASE.md) distinct. Recheck JB-196–204 when the writer, equipment, parameters, training edition or credits change. Preserve separate tests for the current writer and the more permissive reader. Recount the documented aggregate inputs before changing comparison claims. Run the standalone synthetic comparison without publishing personal traces.

The maintainer owns build integrity, privacy, regression tests and rollback. A local guide owns field observations, access and the spoken briefing. A qualified reviewer owns acceptance of operational claims. The repository owner decides whether a tested candidate reaches production.

## Current findings

Read [the findings and retests](engineering/VERIFICATION.md#findings-and-gaps) before relying on a historical pass. Review changes to the form, speaker, unit display and guest copy together. Match every retained diver after removal and every threshold in its original units. Inspect the final clipboard destination across tabs. Repeat the [local map comparison](engineering/VERIFICATION.md#shore-1-delivery) with different water levels and units before closing F09.

## Change impact

| Trigger | Review together | Evidence before closing |
| --- | --- | --- |
| New invitation field or sender flow | Outing validation, preview, copy, Plan, cards, unit selection and Pro access | Current writer variants, malformed and mixed links, copied bytes, delayed writes, reload and fresh phone |
| Change to a label, voice or camera | Speaker, audience, visible gesture, reduced motion, text fallback and direct entry | First interpretation and next tap on a narrow phone. Include missing imagery and a guest using enlarged text. |
| New map crop, level or landmark | Registration, imagery alignment, north correction, bed selection, terrain patch, compass and atlas | Recreate the grids, compare shared vertices and repeated control points, inspect all default views and test transfer exclusions. |
| Shoreline, rock or water preview | Field provenance, registration, dry clearance, waterline, visible labels and fallback | Repeat the [shore review](engineering/VERIFICATION.md#shore-review) including JB-205. Compare fixed and floating viewpoints at both dated levels and the extremes. Repeat the bed pick with shelves visible, then hidden. |
| New environmental observations | Observation date, computer clock, salinity setting, pressure reference, depth and seasonal assumptions | Retain provenance privately. Publish reviewed aggregates only. A temperature profile cannot establish visibility or wreck coordinates. |
| Gas, pressure, units or exposure changes | Shared numerical core, private tools, Free swim, comparison generator and every formatter | Independent reference, edge cases, caps, SI/US round trip, uncertainty and qualified domain review. Preserve contrary results. |
| Contact, road, access or pass change | Site data, guest directions, emergency panel, speaking cues and external links | Compare with the provider, record check date and ask a local guide to confirm physical access. Never place test emergency calls. |
| Browser or dependency update | Shader support, classic and dynamic imports, sprite rendering, QR generation, sound and clipboard | Record provenance and license, compare bytes and test a warm reload, keyboard, real devices, no WebGL and failure recovery. |

## Before each candidate and after changes in the field

Check the [park](https://cpw.state.co.us/state-parks/lake-pueblo-state-park), [water activity rules](https://cpw.state.co.us/activities/water-activities), [shop](https://www.diventures.com/locations/colorado-springs/), [DAN](https://dan.org/health-medicine/medical-services/emergency-assistance/) and [hospital](https://www.uchealth.org/locations/uchealth-emergency-care-parkview-medical-center/). Record source, date, reviewer and unresolved conflicts. Inspect the site and professional MySSI codes in the receiving app with permission. Keep actual people’s identifiers out of issues, screenshots and sample fixtures.

For JB-193, [jsQR 1.4.0](https://www.npmjs.com/package/jsqr/v/1.4.0) supplies local QR decoding on browsers without a built-in reader. The npm release archive was checked against its registry SHA-512 integrity value. The unmodified dist/jsQR.js has SHA-256 `bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859`. Keep its [Apache 2.0 license](../vendor/jsQR-LICENSE.txt) with it. Check ordinary and dotted codes, malformed inputs, changed consent and manual fallback after upgrades. Keep real test images and identity details private.

Inspect the staged manifest against [stage.py](../tools/stage.py). Runtime libraries are bundled under [vendor](../vendor) with notices. Record the upstream release, file hash, license, changes and reason for any upgrade. The test harness uses an external installation of Playwright and Chrome. The extract and research tools are separate from site serving. Never add a raw log, database, attachment, token, location history or private rendering to a public package.

## Receiving a defect

1. Record the visible build label, device, browser, text size, network, entry type and smallest reproduction. Replace the real invitation with synthetic data. Distinguish what happened from a possible cause.
2. For a privacy failure, wrong outing, misleading operational value or inaccessible emergency information, pause promotion. Give the owner the affected versions, exposure, recovery options and a recommendation. Restrict evidence containing personal data.
3. Reproduce in an isolated checkout. Add a case that fails at the original boundary. Recheck callers and previously sent links. Repeat after the fix, retaining both results.
4. Use [release and rollback](RELEASE.md). Record the tested source, package digest, browser results, remaining limits and the delivered revision. A user report closes only after the intended experience has been checked.

## Recover on a new machine

Clone the source repository, inspect the PR and its exact head, then follow the [local setup](../README.md). A clean checkout is sufficient to rebuild the public candidate. Private evidence is unnecessary for the shipped examples. For a fresh terrain extraction, follow the [data procedure](TERRAIN.md). Reconstruct no personal history from URLs or old browser tabs. Use [the backlog](engineering/ROADMAP.md) to resume work.
