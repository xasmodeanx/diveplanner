# Juniper Breaks · Outing experience

Development design · 14 December 2026. Public product material only. No operational or release approval.

## Concept of operations

A first-time visitor usually has an invitation from a dive professional. At home they should get a first glimpse of the upturned wheels, recognize the inlet and have a question for their guide. At the lake the guide can pause a rehearsal, pull back to show the entire setting and return to the same moment. Someone who came for a different dive can plan it independently. The guide can still give an honest debrief if nobody saw the truck.

The owner chose the guided visit first, equal access to exploration and planning, a personal welcome before details are settled, the entire outing from arrival to debrief, crystal-clear water on demand, and seamless changes of perspective. The following design choices are proposals to test against that vision. The original site (9f97cca) supplies use cases and field observations. The temporary checkpoint (141ddd5) supplies failure cases. Neither defines the final user interface.

### Scenarios and acceptance exercises

Use fictional groups. Each exercise is a proposed acceptance test. A browser replay alone cannot pass a human exercise.

| ID | Actor, setting and task | Observable end state |
| --- | --- | --- |
| S1 | A guide at home sends an early welcome, later revises the meeting point, then cancels. | A guest can identify the sender as supplied, the date, which copy changed and how to reconfirm. The canceled copy carries no active profile. |
| S2 | A guest opens that invitation on a phone before the trip. Another visitor arrives without a link. | Each can find something they want to see, point out the inlet and share a question without filling in a planner. Only the invited guest sees a group edition. |
| S3 | During the briefing a guest asks where the truck is relative to shore. | The guide pauses the swim, changes perspective and water clarity, points out the objective and resumes the exact moment. A guest can distinguish the illustrative swim from the outing. |
| S4 | Two buddies prepare an alternative, switching units and comparing it to the invitation. | Their edits survive changes of view and arrival of a new edition. Both can identify the group's unedited values. |
| S5 | The leader has no sweep, changes the objective and comes back early. Repeat with a cancellation. | Read all briefing sections aloud. No missing role, animal sighting, equipment, computed limit or completed dive is invented. The group explains what actually changed. |
| S6 | A guest opens a saved edition without reception. A second guest loses 3D while typing. | The first identifies the copy date and how to check for changes. The second retains their text and can finish the worksheet. A cold offline visit without any copy is outside scope. |
| S7 | A local diver disputes the scale of a wreck depiction. A reviewer challenges a calculation. | Trace each claim to evidence, datum, method and tolerance or withhold that result. A model discrepancy alone cannot disprove a field observation. |

## Requirements and verification

Stable IDs. A change to a requirement reopens its linked checks and any dependent checks. Keep the ID and revision reason when replacing or retiring a row. Evidence status belongs in [verification](VERIFICATION.md). Every V number denotes the acceptance check in that row.

| Requirement | Source | Single outcome | Owner | Verification |
| --- | --- | --- | --- | --- |
| JB-001 | S1 | A host can invite guests before a profile exists. | Outing | V01 Open a welcome with no numbers and find no assumed profile. |
| JB-002 | S1, S6 | Recipients can identify the edition of an outing. | Outing | V02 Compare a revision and a saved copy for outing ID, status and issue time. |
| JB-003 | S1 | A cancellation supersedes the instructions in its own edition. | Outing | V03 Open and save a canceled edition. No active plan accompanies it. |
| JB-004 | S1, S4 | A received edition cannot silently replace personal work. | Editor | V04 Open a second link mid-edit and decline copying. Compare both drafts. |
| JB-005 | S1 | Sharing includes only information the sender elected to share. | Outing | V05 Put unique markers in private and optional fields. Compare preview, link, recipient and portable copy. |
| JB-006 | S2 | A visitor can discover a landmark without configuring a dive. | Guide | V06 Find the wreck and return to shore with touch and keyboard. |
| JB-007 | S2 | Visitors can explain why they want to visit. | Guide | V07 First-visitor interview. Elicit an unprompted discovery and a question. Study guest comprehension before setting a population target. |
| JB-008 | S2, S3 | Guests can rehearse the whole visit. | Tour | V08 Follow arrival through return and debrief. Skip a section and revisit it. |
| JB-009 | S3 | Switching perspectives preserves the paused moment. | Tour | V09 Compare position and profile cursor before and after inspection. Resume advances from there. |
| JB-010 | S3 | A guest can inspect the entire illustrative profile in clear water. | Scene | V10 Locate the objective, route and current point after changing clarity. |
| JB-011 | S3, S4 | Presentation preferences have no effect on plan values. | Editor | V11 Change light, clarity, camera and layers. Compare plan and briefing. |
| JB-012 | S4 | Converting display units preserves the original quantity. | Editor | V12 Round trip fractional metric input and zero altitude around unrelated edits. |
| JB-013 | S4 | Invalid input cannot silently become a different plan. | Editor | V13 Try incomplete numbers, contradictory pressures, old and invalid links. Verify recovery. |
| JB-014 | S4 | A visitor can plan independently without a guide. | Editor | V14 Prepare and review a personal draft without an invitation. |
| JB-015 | S5 | Spoken material distinguishes proposed details from actual outcomes. | Brief | V15 Read a missed wreck, changed roles, early return and canceled visit. |
| JB-016 | S5 | The guide can capture questions at each stage of the outing. | Brief | V16 Keep independent notes before, during and after rehearsal. |
| JB-017 | S6 | Losing graphics preserves usable planning. | Editor | V17 Delay or lose the renderer. Type and revisit notes. Test the basic no-script path separately. |
| JB-018 | S6 | People can review an intentionally saved edition disconnected. | Outing | V18 Open the saved copy offline and identify its limitations. |
| JB-019 | S2, S6 | A general notice appears once per load. | Guide | V19 Dismiss and navigate. A specific failure must still reach the user. |
| JB-020 | S2, S6 | Core tasks work without dragging or relying on motion. | Guide | V20 Operate by keyboard, enlarged text, reduced motion and physical phone in sunlight. |
| JB-021 | S7 | Spatial claims can be traced to independent evidence. | Site | V21 Study chart editions, horizontal and vertical datums, control points, water reference and scale with a local reviewer. |
| JB-022 | S5, S7 | Every operational calculation has a validated domain. | Review | V22 Qualified independent reviewers must set methods, exclusions, tolerances and reference examples before use. |
| JB-023 | S5, S7 | Each operational spoken claim has current support. | Review | V23 Check every dependency against current local, diving and training evidence. Repeat with one input missing. |
| JB-024 | S6 | People learn about possible loss before discarding their work. | Editor | V24 Cancel a destructive change. Verify the draft survives. Check the browser exit warning where supported. |

## Architecture decisions

- **Site and tour.** A local terrain model and a single normalized rehearsal timeline supply the position, illustrated profile and camera targets. Graphics consume these values. No distance, bearing, depth limit, gas prediction or observation comes back from pixels or scene coordinates. First-person and overview share the cursor. A separate video would lose that relationship.
- **Guide and scene.** The text guide, native form and opening limitations precede optional WebGL. Use the existing Three.js r128 and matching orbit controls locally for continuity and offline use. The cost is bundle size and ongoing dependency review. The fallback needs neither a network nor a working GPU.
- **Outing.** A versioned dated edition in a link fits static hosting and avoids a new account system. An edition is a forwardable, unverified copy. It cannot check for changes, revoke an older copy or prove attendance. Send a replacement through the group's usual channel and reconfirm directly. A service for live updates would require identity, authorization and retention decisions. Defer that service.
- **Editor.** A personal draft is separate from a received edition. Keep entered quantities with their original units. Only explicit edits change them. Share from an allowlist and preview the actual output. Private notes stay in memory. Prefer deliberate offline copies to automatic retention on a borrowed phone.
- **Brief.** Compose a rehearsal from the selected facts. Separate questions for the guide from words to say. Unknown facts stay open. No approval state can be set by an invitation. Actual outcomes require the team. Operational calculators, directions, emergency procedures and training claims have a separate release gate.
- **Review.** Track restoration by capability in [the roadmap](../ROADMAP.md). Replacing a containment rule requires a directly demonstrated enduring protection and review of its callers. Review changed spoken and exported text as carefully as the screen.

## Separate field evidence

The author describes Garmin web material, fishing soundings and over ten dives informing the pickup's position and orientation. Retain this provenance. The original coordinates and model disagree on relative segment lengths. A curved route and a straight bearing are different measurements. Reconcile reference systems and independent control points before issuing navigation. No firsthand logs or dated survey tied to this model were inspected. [Reclamation's reservoir survey](https://www.usbr.gov/tsc/techreferences/reservoir/Pueblo_Reservoir_2012%20Bathymetric_Survey.pdf) is a candidate for a coverage and datum study. [USGS reservoir readings](https://waterdata.usgs.gov/monitoring-location/USGS-07099350/) alone cannot establish the depth of an object.
