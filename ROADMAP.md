# Juniper Breaks roadmap

Give divers a feel for Lake Pueblo before they arrive. Make it just as easy to prepare a briefing as to explore the site. The long-term goal is a divemaster script whose claims hold up before, during and after a real dive.

This is a restoration list for features in [the original planner](https://github.com/xasmodeanx/diveplanner/blob/9f97ccaa758f990cc02738069677ff44100d2b2a/index.html). Items stay open until restored and tested or explicitly retired. The order below is proposed. The current branch is for review. Merging to main can publish the site.

## Now · Review the local preview

- [x] Keep the shoreline, trees, road, parking, underwater terrain, wreck and trailer, animated water and boats, wildlife, day and night views. Give Explore and Plan equal space.
- [x] Put limitations in one dismissible window at page load. Keep the map and notes clear afterward. Explain a failed shared link at the time it is opened.
- [x] Keep three blank note fields available if 3D fails. Leave operational calculations, navigation guidance and automated briefing claims out of the preview.
- [ ] Review the phone and desktop views with local divers. Can someone find a feature they want to see, return to the overview and start a briefing without coaching?
- [ ] Check physical phones, keyboard access, larger text, bright sun, weak reception and interrupted loading. See the [browser tests](tests/qa-browser/containment/QA_PLAN.md).

### Site evidence to preserve

The creator built the terrain using Garmin information on the web and fishing sounding maps. More than ten dives at Juniper Breaks inform the description of the pickup’s position and orientation. Keep these observations as field evidence. Preserve the truck and trailer as reference features while checking coordinate conversion and scale.

- [ ] Identify chart editions, water-level references and units. Record relevant observations and dates from available logs and photos, with permission before publishing any images or tracks.
- [ ] Compare the printed points, shoreline, model positions and measured distances in a common coordinate system. Check both lot-to-inlet and inlet-to-truck segments. Distinguish true north, magnetic bearings and the direction of a curved swim.
- [ ] Check the vertical exaggeration independently of horizontal scale. Relate any claims about depth to a dated water level and observation. Document remaining uncertainty alongside the source data.

## Next · Restore discovery and presentation

| Feature to restore | What a diver should be able to do |
| --- | --- |
| Opening sequence and presentation tour | See the bubble animation while the scene actually loads. Play, pause and resume the guided camera tour through the plan pages, swim, points of interest, stories and QR panels as each returns. Loop the tour, highlight the active panel, clear the mobile panel during the swim and pause on manual interaction. Keep a skip option and return to overview. |
| Display and window controls | Adjust text size for a phone or 4K screen, reset it, move or minimize desktop windows, page through mobile panels, clear the map and restore panels from the dock. Keep browser zoom available. |
| Scene options and layers | Toggle text, fauna, trees, boulders, boats, contours, water caustics, route, buddies and buoy independently. Keep day and night torch lighting independent of the planned dive. |
| Map interaction | Tap or click markers and objects, fly to a selected location, use the right-click or long-press menu and step through detail cards by keyboard or touch. Preserve Plan notes through camera changes. |
| Seven points of interest | Restore cards, imagery, names and detail views for the truck and trailer, dive buoy, inlet, parking, catfish, walleye and other fish, and crayfish. Reconnect the next and previous controls, animated pins and wildlife movement. Fall back to local illustrations if a photo fails. |
| Five hidden discoveries | Restore interactive boats and jet ski, junipers and bluff plants, boulders, the road cruiser and the cliff hazard. Present the jumping animation in its park-rule context. |
| Six site stories | Restore geology and fossils, transbasin water, Swallows and the railroad, visibility and seasonal layers, mountain travel, and boats, mussels and fishing line. Restore each story’s camera angle. Review safety content before enabling it. |
| Glossary, references and About | Restore hover, tap and keyboard definitions, reference viewer and external links, public credits, site identity, Dive Pro guide, URL format documentation and version history. Use synthetic examples. |
| Trip information | Restore the equipment checklist, park passes and fees, dive flags and gear cleaning, Diventures Colorado Springs directory, rentals, fills and training. Date changing information and link to its source. |
| Local conditions and access | Restore seasonal surface and bottom temperatures, thermocline and visibility observations, parking coordinates and map shortcut, road signs, paths, facilities and marina context. Check access details with the park. |

## Next · Restore planning and the DM workflow

Work through the entire workflow before releasing operational guidance. Restore useful controls and test their results together. A single successful check cannot establish that a dive is safe.

| Feature to restore | Required checks |
| --- | --- |
| Pro Mode and profile pages | Restore the four plan pages, reset, leader details, optional sweep, altitude, air and nitrox choices, depth, duration, starting, turn and reserve pressures. Start personal fields blank. Preserve no-sweep and zero values. |
| Units, status and summary | Restore imperial and metric controls, the elevation and gas badge, profile summary, equipment and contacts. Test feet/metres, psi/bar and temperature conversions. Editing one field must preserve precision in the others. |
| Calculations and limits | Review surface pressure, oxygen partial pressure, MOD, theoretical ocean depth, equivalent air depth, time, gas sufficiency, reserves, ascent, stop and decompression assumptions. Define supported profiles, repetitive exposure, exclusions, tolerances and independent examples with qualified reviewers. Explain individual results and missing inputs. |
| Pool level and depths | Restore low and full presets, custom offset, gauge link, soundings, depth callouts, named contours and wreck shelf. Verify the modeled waterline, bottom, displayed depth and briefing together. Keep a manual plan limit independent of the wreck and pool settings. |
| Compass and measurements | Restore the compass, north reset, heading calibration, outbound and reciprocal displays, point depths and bluff elevations. Check persistent two-point measurements, units, bearing, kick estimates, individual deletion, clear-all and explicit depth transfer against reference data. |
| Swim Route and dive flag | Restore the two divers, swim rings, outbound and return paths, wreck loop, follow camera, torch, stop and exit animation. Include the unattended buddy loop, phase display, buoy motion, waving flag and night strobe. Check clearance against terrain and wreck geometry, plus flag placement, line and team movement against current park guidance. |
| Simulated dive computer | Restore depth, elapsed time, heading, temperature, gas, oxygen pressure, NDL, stop countdown and ascent display only where justified. Check the same timeline and profile across all views. Separate simulated observations from recorded measurements. |
| DM pre-dive script | Restore the introduction, site and visual aids, observed conditions, wildlife, entry and exit, hazards, limits, gas signals, buddy assignments, lost-buddy and recall procedures, emergency roles and plan. Cover hand and torch signal checks and continuing education prompts. Adapt introductions, group formation and emergency roles to the presence or absence of a sweep. Require actual team confirmation for outing-specific claims. |
| In-water guiding | Restore equipment and stress checks, group control, gas checks, multiple control aids, problem solving and points of interest. Rehearse short, altered and canceled dives. Remove fixed scoring promises. |
| Post-dive and coaching | Restore roll call, debrief, training suggestions, log supervision, cleanup and travel reminders. Keep actual individual outcomes separate from the plan. Check SSI criteria, scoring cues, spoken lines and instructor prompts with a current evaluator. |
| Emergency panel | Restore verified EMS, park, DAN and emergency care contacts, calling and directions. Confirm communications, oxygen, first aid, equipment location, personnel and alternatives for the actual outing. |
| Sharing and old links | Restore Share Plan, copy confirmation, copy fallback and versioned links with unit, pool, heading, lighting and mode preferences. Preserve relevant nonpersonal query parameters without forwarding personal details. Preview imports, handle missing or conflicting data and same-tab changes, and round-trip values exactly. Keep contact exchange separate and optional. |
| MySSI and QR codes | Restore site logging and opt-in buddy QR cards, site ID and leader label. Keep the opt-in buddy code and label in sync with leader edits. Test scanning both cards from phones and desktop in MySSI. A scan alone does not establish actual depth, duration or sign-off. |

## Later · Operational release

- [ ] Separate the site model, calculations, units, link handling, briefing and presentation so a graphics failure cannot change a plan. Keep a usable fallback and test dated offline copies.
- [ ] Compare each supported scenario against independent references. Cover changed conditions, missing equipment, different diver outcomes and a missed wreck. Recheck every dependent screen, shared plan and script tab after an input changes.
- [ ] Obtain separate qualified diving, local site and SSI review for the complete operational build. Resolve findings and repeat browser and field tests on the release candidate.
- [ ] Prepare a tested fallback page and rollback procedure. Obtain release approval before merging to the Pages publishing branch. Verify the deployed files, old links and first visit after publication.
