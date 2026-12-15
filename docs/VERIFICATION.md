# Evidence and release boundaries

Branch review of the Juniper Breaks rewrite, 14 December 2026. See the [design and acceptance exercises](DESIGN.md), [test commands](../tests/qa-browser/README.md) and [remaining capabilities](../ROADMAP.md). This is development evidence. Operational use and public rollout remain open.

## Local results

Node 24.22.3 ran six domain checks. Chrome 159.0.8154.58 ran thirteen current browser scenarios including an offline standalone build. Firefox 162.0 exercised the WebGL path, invitation and notes. Eleven separate Chrome checks passed against the old 141ddd5 document only.

The first graphics pass caught a missing shader line break. The corrected program rendered terrain in both engines. An intermittent Firefox rendering timeout warning appeared during headless replay even though the functional assertions passed. The scene now draws fewer distant vertices and batches path marks. Two repeats with a settling interval before driver teardown completed without that warning. Its precise cause is unresolved. Check real hardware and slower devices before release. Chrome's touch emulation is not a physical device result.

## Current trace

| Scenarios and checks | Implementation | Evidence and limits |
| --- | --- | --- |
| S1 · V01–05 | [Edition rules](../src/outing.js), invitation form, arrival and replacement in [app](../src/app.js) | Synthetic early invite, opt-in and opt-out, receiver, alternate draft, same-tab choice, update and cancellation. Text download and clipboard fallback exercised. Real delivery, identity and freshness are outside the product. |
| S2 · V06–07, V19–20 | [Guide](../index.html), [content](../src/site.js), [styles](../style.css) | Desktop, touch emulation, keyboard and reduced motion exercised. Physical phone, large text, sunlight, assistive technology and first-visitor interviews remain open. |
| S3 · V08–11 | [One rehearsal timeline](../src/site.js), [renderer](../src/scene.js), player in [app](../src/app.js) | Pause, inspect, jump, return and resume in Chrome. Firefox smoke replay. 1,001 cursor samples against the model floor and a horizontal wreck exclusion radius. This does not check real clearances, actual contact, a complete swept volume, buddy placement or navigation. |
| S4 · V12–14 | [Profile and units](../src/outing.js), personal editor in [app](../src/app.js) | Metric round trip, zero, adjacent pressures, conflicting pressures, malformed and unsupported links. Unit conversion and input consistency only. |
| S5 · V15–16 | Briefing, outcomes and private text in [app](../src/app.js) | Synthetic no-sweep, early return, cancellation and explicit independent rehearsal. Spoken review with a guide, current instructor evaluation and real guest comprehension remain open. |
| S6 · V17–18, V24 | [Native worksheet](../index.html), scene fallback, [portable builder](../tools/portable.py) | Lost context, missing scripts, delayed loading, disabled JavaScript, cancellation of a reset, offline single file and text downloads. Native exit prompts vary by device. No promise of cold offline access through a URL. |
| S7 · V21–23 | No operational engine or navigation service connected | Blocked pending independent site evidence and qualified diving and training review. See remaining work below. |

## Permanent protections and temporary containment

The original app could present an unrelated sample if the scene failed before link parsing. Static defaults included identifying fields. A partial check produced a general safety verdict. An animated instrument and spoken claims exceeded the evidence. A changed pool offset altered manual depth. These are hazards to keep testing even when their original user interfaces disappear.

| Enduring behavior | Temporary measure in 141ddd5 | Successor test or open gate |
| --- | --- | --- |
| No unrelated values after startup, malformed input or scene failure | Refuse every link | V01–05, V13, V17, V19. Accept only the versioned edition, reject old links, preserve the independent draft. |
| Private data is shared only by deliberate choice | Ban all clipboard code, storage and personal fields | V05 inspect allowlisted preview, recipient and file content. No default identities or automatic persistence. |
| A general notice appears once and specific errors still surface | Match exact dialog text and form structure | V19, V24 exercise dismissal, import failure, loss warning and cancel. |
| Draft survives mode and graphics changes | Exactly three blank controls and no other planner | V04, V16–17 cover all three notes, personal inputs, no-script fallback and failed requests. |
| Visual settings cannot alter planning or observations | Suppress all planning fields, route and instruments | V09–12 compare source quantities across views. Real instrument and water-level coverage remains blocked by V21–22. |
| A briefing reflects the actual scope and evidence | Suppress every briefing, spoken claim and calculation label | V15 and V23. Rehearsal stays conditional. Unsupported decisions, scored performance and operational outputs remain withheld. |
| Essential actions are reachable without overlap | Count exactly five labels and seven controls | V06, V08, V20 exercise tasks across responsive layouts. Use the list when a pin would obscure another control. |

The historical suite reads its own checkpoint from Git. Its passing result says nothing about a build that has restored a capability. Run the active suite for the current files. Before changing a protection, link the new test, make it fail on the old mistake in a disposable copy, demonstrate recovery, then have someone review the replacement. Never delete a protection because the interface changed.

## Review record

Independent reviewers began with the guest and guide needs. They predicted that a saved invitation could become stale. A dated edition with a portable copy and explicit resend was selected over an account-backed service. They later reproduced a retained invitation message on cancellation, a contradictory guest welcome and precision loss in displayed conversions. The application now suppresses canceled instructions at serialization, shows cancellation before independent rehearsal and includes original units for converted figures. They rechecked the corrections. Browser tests also exercise invalid links while an edition is open and the transition from a tour stop into the corresponding swim. No independent engineering verdict substitutes for local or diving expertise.

## Release gates

1. **Site.** Compare allowed observations, dates, units, water reference, coordinate transforms, chart coverage, horizontal and vertical scales against held-out control points. Document uncertainty. Visually inspect the pickup orientation with the author. Keep model geometry out of arithmetic.
2. **Diving.** Qualified reviewers specify supported exposure, altitude, gas, depth, reserve, ascent, stop and decompression methods. Build independent reference vectors for every supported boundary, missing and conflicting input, changes and exclusions. Prove that each downstream statement agrees or is withheld. Do not infer a safe dive from passing an individual calculation.
3. **Guiding.** Check each statement, prompt, role, emergency detail and training claim with local professionals and an appropriate current evaluator. Repeat no sweep, canceled outing, no wreck, split outcomes, transport and changed conditions. Use fresh official sources for changing claims.
4. **Field study.** Ask first-time guests to find a landmark, explain the meeting arrangement, name a possibility and an uncertainty, and identify what changed in a revised invitation. Collect misunderstandings without coaching. Compare against a short plain-text invitation. Include bright light, interruption and no connectivity.
5. **Candidate.** Pin the exact tree and dependency inventory. Repeat all permanent, compatibility, visual, privacy, field and independent checks. Test from the deployed subpath in isolation. Prepare a reviewed fallback and verify rollback in a disposable environment. No release on a failed, stale or missing mandatory result.
6. **Rollout.** After separate approval only, use a reviewed branch change to the Pages source. Verify deployed assets, new and old invitation behavior, clean and returning clients and the release revision. On a material discrepancy stop distribution and restore a tested fallback through the same approved process. The original public version contains known problems. Prefer a reviewed fallback that explains failed imports and offers no unsupported operational claims. A fallback cannot recall sent copies. Notify the group through the organizer.
