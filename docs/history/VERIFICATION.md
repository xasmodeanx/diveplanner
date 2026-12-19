# Archived through Beta 10.4

Historical record only. Use the [current release procedure](../RELEASE.md) and [current verification plan](../VERIFICATION.md). Earlier destinations, commands, results and pending actions apply to their named builds.

# Evidence and release boundaries

## Beta 10.4 · Phone trial

[JB-116–122](../../tests/qa-browser/history/beta104/QA_PLAN.md) covers the map, submerged model, emergency access, script and original links. The Node cases in tests/beta10.test.cjs and the matching browser cases in tests/qa-browser/outing.cjs cover different outcomes. Keep both. Repeat the workshop and comparison page on the exact package.

At 15 ft the example three-minute hold uses 94.71 psi on the rated AL80 within 0.01 psi. At reference pool, t = 0.36 gives 77 additional whole minutes in the stated model. At the end, independent numerical integration gives about 1,821.35 psi. These are regression anchors for this example only.

The first phone checks found a covered buddy pair, scrolling of the entire page on a Plan jump and a shore invitation that retained the previous dive’s limits. The computer now occupies the upper corner on narrow screens. Shortcuts scroll the Plan container. The writer omits shore limits, the reader suppresses stale ones and the personal draft survives. Keep the test with a populated proposal. An empty proposal missed that failure.

## Beta 9.16 · From the logbook to the briefing

[Phone and calculator trial](../../tests/qa-browser/history/beta916/QA_PLAN.md). JB-111–115 and JB-107 run in tests/workshop.test.cjs and tests/qa-browser/workshop.cjs. Check both tab order and the visible scroll position on return. Retain a 9.15 link as a fixed compatibility case. The independent gas sum and known-pressure cases distinguish an almost empty cylinder from actual depletion. Use tests/qa-browser/outing.cjs for damaged and older links, code selection, interrupted rehearsal and optional module failures. Test the real disclosure, example draft and one visible code at a time. An old test assumed a blank draft, two simultaneous codes and a collapsed example that exposed all its contents.

These checks do not establish outdoor readability, device equivalence, diver weighting, team acceptance or a second deployable site. Human trials remain separate.

## Beta 9.15 · One proposal from the V and back

**JB-110** [Browser trial](../../tests/qa-browser/history/beta915/QA_PLAN.md). Apply a 32.5 minute EAN32 swim, add a synthetic private row and rehearse. Preview the proposal, copy one link and open it as a guest. Read 32:30 at the surface and 50 ft at the truck. Toggle to metres. Compare the spoken card, preview and draft. Change total time. Check that inclusion clears, earlier copies stay fixed and a new copy loses the detached timings. Interrupt a pending copy, test both outcomes and reject malformed inputs.

## Beta 9.14 · Review the edited swim

**JB-109** [Browser trial](../../tests/qa-browser/history/beta914/QA_PLAN.md). Choose Edit swim and enter limits. Try an identical prior swim. Invalid inputs must remove old findings. Compare the 20 m examples with the independent fixtures. At 0.8 bar after two minutes down to 24 m and 18 minutes there on air, GF high 85, a one-minute ascent ends with a negative tissue margin even though a projected 10 m/min ascent still allows a whole minute.

## Beta 9.13 · Edit the swim

**JB-108** [Browser trial](../../tests/qa-browser/history/beta913/QA_PLAN.md). Select Edit swim. Set the circuit to 7.5 minutes and truck to 50 ft. Expect 32.5 minutes and 15.24 m. Seek from the truck to the stop and back. A blank duration hides the old gauges. Restore it and verify the same map position.

## Beta 9.12 · Team gas scenarios

**JB-107** [Browser trial](../../tests/qa-browser/history/beta912/QA_PLAN.md). Enter a reserve, change rates and add a delay. Compare a donor with two independent cylinders. Check equality, depletion, missing rates and a late change of units. Clear the marker and verify stale results disappear.

## Beta 9.11 · Independent arithmetic check

**JB-104** Use the [DecoTengu 0.14.1 source archive](https://pypi.org/project/decotengu/0.14.1/) with SHA256 1c59b41c0f753e1d769542d2f8228907c779171f1f668dc5c4001db873ac6f0b. With the verified extracted source root as PYTHONPATH in a clean offline environment, run python3 -B -S tools/check_engine.py and compare stdout byte for byte with tools/engine.ndjson using LF endings. This is an optional reproduction step. Do not include the package in the site. The adapter uses private methods pinned to this release.

**JB-105** Start in equilibrium with air at station pressure, including for EAN32. Use nitrogen fraction 0.79, water vapour 0.0627 bar, freshwater 0.0980665 bar/m, ZH-L16C with four-minute first tissue, two minutes of linear descent and the indicated hold. Use the same breathing gas throughout. Check additional whole minutes from 0 through 99 and a 10 m/min direct ascent at fixed GF high. GF low does not set this limit. Juniper checks the whole ascent. [DecoTengu](https://wrobell.dcmod.org/decotengu/_modules/decotengu/engine.html#Engine._ndl_ascent) checks the surface after gas exchange. Shared coefficients and conventions limit independence. Agreement does not establish firmware behavior or operational suitability.

Run node --test tests/beta911.test.cjs. Require exact lead and hold categories and differences below 1e-9 in bar or metres. At depth the maximum required pressure determines the leading tissue before converting to a nonnegative ceiling. The earlier gap groups rank nitrogen excess at projected failure, a different quantity.

**JB-106** Follow the [browser plan](../../tests/qa-browser/history/beta911/QA_PLAN.md) for isolation, units, navigation and reflow. Keep physical phone, spoken labels, synchronized device readings and qualified operational review open.

## Beta 9.10 · NDL differences

[Calculation checks](../../tests/gradient-comparison.test.cjs) · [Browser checks](../../tests/qa-browser/history/beta910/QA_PLAN.md)

- JB-101 reconcile all 481 scheduled samples in each run. The slower model has 108 higher, 188 equal, zero lower, 183 capped and two surface pairs. Check exclusions for each phase. Agreement and no coverage must look different.
- JB-102 independently group each eligible instant and compare peak times, signs and counts. Verify the selected direct projection. The default T4 group has 102 higher and 158 equal pairs.
- JB-103 test touch and keyboard jumps in both directions, stable focus, settings changes and recorded-mode isolation. Changing the units preserves both values. Repeat the earlier Pro checks and both hosted edition paths.

## Beta 9.9 · Ascent assumptions

[Calculation checks](../../tests/ascent-projection.test.cjs) · [Phone checks](../../tests/qa-browser/history/beta99/QA_PLAN.md)

- JB-098 compare the three rules at all synthetic instants, then check fixed expectations from independent numerical integration at descent, level and ascent. Change station and GF high separately without moving time.
- JB-099 compare the whole-minute tie at 2:10 with the nearest-minute split. Verify separate travel clocks and unit conversions. Check the same values via the generated page and CLI.
- JB-100 verify both endpoints, asymmetric caps, invalid rules, zero passing minutes versus an immediate failure, recorded-mode exclusion and reload. Rerun earlier comparison controls and both test paths. Synthetic agreement alone cannot identify a device algorithm.

## Beta 9.8 · Hold depth versus exposure history

[Calculation tests](../../tests/smoothing.test.cjs) · [Staged experience](../../tests/qa-browser/history/beta98/QA_PLAN.md)

- JB-095 verify six true samples, order, spacing, weights and missing values. A reversed weighting must fail the asymmetric impulse test.
- JB-096 compare with independent closed-form leg calculations at 0.85 bar on air and GF high 85, 10 m/min. At 120 seconds the three estimates are 31/34/33 minutes. At 610 seconds they are 27/25/26. Verify the original state and prior demo output remain unchanged.
- JB-097 test incomplete and interpolated seconds, true surfacing, cap and outside states, future data perturbation, changes in units and settings, a recorded-mode page and both trial paths. A match does not identify a device filter.

## Beta 9.7 · Timing evidence

[Clock tests](../../tests/sample-clock.test.cjs) · [Browser trial](../../tests/qa-browser/history/beta97/QA_PLAN.md)

- JB-093 independently advance a counter through each second and phase. Check boundaries, no prediction before the first update, equal values after a refresh, and different compartments across a held interval. A one-tick look-ahead must fail.
- JB-094 check seeks in both directions, changed assumptions, the two-second reference clock, invalid selection and recovery, unavailable and capped readings, and recorded-page exclusion. Reject a redirected helper during staging. Check the prior synthetic payload unchanged apart from the added schedules. Keep actual display timing open until independently measured.

## Beta 9.6 · Projection rules

[Unit tests](../../tests/compartment-comparison.test.cjs) · [Phone and integration checks](../../tests/qa-browser/history/beta96/QA_PLAN.md)

- JB-090 checks paired first compartments against independent midpoint integration for a 120-second descent to 30 m from 0.85 bar in air. At 10 m/min and GF high 85, the 12-minute failure margin is about −0.00021616 bar. Check the sign before rounding and T2–16 invariance.
- JB-091 distinguishes a half-minute change from a crossing. Solve the T1 threshold from both sides of 0.5 minute. Include immediate failure, zero whole minutes, surface, cap and invalid parameters. Reject a mismatched T1 coefficient.
- JB-092 compares every default prediction with its original trace value and checks a different failing compartment from the current leading tissue. Exercise the generated page via Pro, change settings, return, and recheck the missing-data cases. No test here validates a dive computer.

## Beta 9.5 · Tissue evidence

[Unit cases](../../tests/log-snapshots.test.cjs) · [Browser path](../../tests/qa-browser/compare.cjs) · [Trial](../../tests/qa-browser/history/beta95/QA_PLAN.md).

- JB-087 checks synthetic binary order, mixed endianness, explicit offset, residual helium and rejection of malformed records. Real clock mapping is a separate field question.
- JB-088 independently computes all 16 constant-depth tensions. Raising only the stored fourth compartment by 0.100 bar changes a synthetic 28-minute projection to 26 while the replay remains unchanged. Check odd seconds, missing data, initial-state labeling, and stable reference values across pressure and GF changes.
- JB-089 exercises navigation, keyboard and touch, stale values, reflow, synthetic-only staging, and unaffected 9.4 controls. Keep device observations separate from constructed agreements and never treat display precision as validation.

Preserve explicit origin, timing, provenance, projection isolation and absence of private data. The chosen sample times and T1 contrast are fixture-specific. Physical-device, spoken accessibility and operational qualification remain open.

## Beta 9.4 · Compare readings

[Tests](../../tests/nitrogen-integration.test.cjs) · [Pro browser path](../../tests/qa-browser/compare.cjs) · [Acceptance](../../tests/qa-browser/history/beta94/QA_PLAN.md).

- JB-084 pairs explicit reference edits with unchanged modeled tissues. Check 37 seconds into a two-minute linear descent to 30 m against independent integration. Reject time gaps, invalid units or codes and distinguish 99 from an exact number.
- JB-085 checks separate effects of pressure, GF low, GF high and ascent speed. The two-minute synthetic sample at 20 m and 0.85 bar gives current −48.545418% and instantaneous surface +0.571389%. Seek by touch and keyboard, switch cases and verify fixed time, missing pairs and direction.
- JB-086 compares staged bytes with the synthetic generator. Check a previously rendered template, symlinks, prohibited CLI arguments and unfiltered recorded-mode fields. Verify popup isolation, storage, blocked page, previous root, invitation, team and Home paths. Preserve research exclusion from guest and Pro plans.

Preserve aligned observations, transparent assumptions and separation from live plans. The exact synthetic times and fixed-rate comparisons belong to these fixtures. Human interpretation, device equivalence and operational qualification remain open.

## Beta 9.3 · Local synthetic research

[Bench tests](../../tests/repetitive-dives.test.cjs) · [Browser checks](../../tests/qa-browser/research.cjs) · [Reader trial](../../tests/qa-browser/history/beta93/QA_PLAN.md).

- JB-081 checks all 16 tensions against one-second or finer fourth-order Runge–Kutta integration through a dive, air interval and partial EAN32 replay. A disposable reset between dives must break the repeated-history checks. Exercise backward seeking, future changes and equivalent units.
- JB-082 checks the last passing and first failing margins on a second dive to 1e−9 bar, compartment six, fixed-factor comparison, underflow, zero, immediate violation, cap and station changes. Preserve earlier square fixtures. Numerical agreement under shared assumptions cannot establish computer equivalence.
- JB-083 checks 96 timelines, 16 tensions per frame, playback interruption, units, keyboard, narrow layouts, missing case and local isolation. Compare staged hashes against 9.2 and preserve the root trial. Screen-reader, phone, reference-device agreement and operational validation remain open.

Preserve reproducible time, history, units, honest bounds and guest isolation. Case count, search horizon, particular fixtures and exclusion of the lab from the build describe this experiment. Revisit them explicitly when its scope changes.

## Beta 9.2 · Timed cove

[Phone trial](../../tests/qa-browser/history/beta92/QA_PLAN.md) · [Numerical tests](../../tests/cove-profile.test.cjs) · [Browser checks](../../tests/qa-browser/outing.cjs).

- JB-078 checks both surface transitions, the tilted loop, elapsed boundaries and the 15 ft hold. At 0.85 bar and 18 L/min the hold consumes about 69.19 L per diver. Compare unrounded gas to a separate midpoint integration of the original curve. The displayed values follow the sampled model. Near a rounding boundary the two displays may differ by a litre.
- JB-079 checks repeated map positions with different gas states, pressure during the stationary stop, late map relief, live marker motion, keyboard seek and missing or mismatched helpers. Check visible movement as well as timestamps. Previous 23-minute fixtures explicitly select Wall.
- JB-080 checks blank and unsupported draft times, decimal minutes, opt-in, nonmutation and standalone isolation. Earlier guest links use the original schema. Repeat the two-version check after any change to static paths.

Preserve total time, one clock, private inputs and historical proposals across future changes. The 20–45 minute range, reference route, fixed circuit and example mixes are beta choices. Field accuracy, reserves, operational gas and decompression validation, assistive technology and physical-device acceptance remain separate.

## Beta 9.1 · Private equipment

[Phone trial](../../tests/qa-browser/history/beta91/QA_PLAN.md) · [Numerical checks](../../tests/surface-consumption.test.cjs) · [Browser cases](../../tests/qa-browser/outing.cjs).

- JB-075 checks pressure and volume rates, rating assumptions and invalid row provenance. The wall integrates 712.5 ft·min over 23 minutes. For the 15 psi/min example, divide integrated absolute pressure by the rate’s reference pressure before multiplying by the rate. At the same 0.85 bar station, 1 atm and 0.85 bar references give 2,395 and 2,279 psi left from 3,000.
- JB-076 checks duplicate names, mixed units, changing one fill, all twelve rows, overflow, exact depletion and deficits. Subtracting near-equal volumes can leave machine noise at empty. Snap the signed difference within 16 machine epsilons of initial volume. Test on both sides. Check displayed consumption even when a gauge is empty.
- JB-077 checks Escape, immediate close, an incoming invitation, outgoing link decoding, storage and missing team support. The browser queues a dialog close event. Retire private results synchronously on the close button and before replacing content. Keep the native event fallback for keyboard dismissal.

Keep the unit, provenance, privacy and balance tests permanent. Fixed swims, preset values and the current twelve-person limit describe this beta. Revisit them explicitly if requirements change. Qualified operational validation, physical phones, assistive technology and both human trials remain separate.

## Beta 9.0 · Profiles and repetitive research

[Trial](../../tests/qa-browser/history/beta9/QA_PLAN.md) · [Numerical fixtures](../../tests/multilevel-profile.test.cjs). JB-071 uses a synthetic 23 min freshwater wall dive. The depth integral is 712.5 ft·min. With 0.85 bar absolute station pressure and constant ambient ventilation of 18 L/min, the result is 725.633192687 L at one atmosphere. The 12 L cylinder starting at 200 bar ends at 138.729347293 bar. At minute 12 dry air PO₂ is 0.454938884 ATA. Verify the 19–22 min stop, repeated depths and every elapsed second in equivalent units. Tolerances are 1e-9 in the reported units, 1e-6 for rounded input conversions. Test the source cylinder and station reference independently. Compare all eight earlier examples.

JB-074 uses air-equilibrated initial tissues, a fixed station and one nitrogen/oxygen mix per dive. Surface gaps use air. Independent Simpson integration at 256 and 512 subdivisions per minute gives the vectors at minutes 23, 83 and 106. Check all 48 values within 1e-9 bar. See the [nitrogen table and equations](https://wrobell.dcmod.org/decotengu/_modules/decotengu/model.html), [cylinder dependence](https://dan.org/alert-diver/article/estimating-your-air-consumption/) and [altitude](https://dan.org/alert-diver/article/diving-at-altitude/). These numerical comparisons cannot establish personalized NDL, oxygen dose, ascent policy, altitude acclimation or suitability for a real dive.

Regression notes for JB-071 and JB-072. Subtracting nearby timestamps rejected an exact minimum interval at one minute. Test equality and just below against the absolute next threshold. Rounding elapsed time ahead of the hold countdown disagreed during the last half second. Test 21:59, the stage boundary and sparse frames. Display the breathing rate separately from rounded gas totals. Test visibility loss, replacement and the original invitation recipient. JB-073 needs the previous release inventory alongside the new one.

## Beta 8.2 · Pressure and gas examples

[Phone checks](../../tests/qa-browser/history/beta82/QA_PLAN.md) cover JB-068–070. The editor used to revert a blocked unit choice with the reason below the phone viewport. Each invalid input now describes its own error and a blocked change focuses the first one. Verify pressure order as well as invalid decimals. Inspect selected option text at larger type even when the dialog fits.

For JB-068 use tests/beta82.test.cjs. Absolute pressure in bar is the selected 0.85 or 1.01325 plus depth in metres × 1000 × 9.80665 / 100000. Neither is a local measurement. Multiply by dry oxygen fraction for bar and divide by 1.01325 for ATA. A foot is 0.3048 m, a cubic foot is 28.316846592 L and a psi is about 0.068947573 bar.

For one diver at constant actual ventilation of 18 L/min, sum time × mean absolute pressure × ventilation / 1.01325 for equivalent litres at one atmosphere. Use ideal gas at constant temperature and exclude inflation, leaks, sharing and workload changes. Subtract equivalent litres × 1.01325 / internal litres from 200 bar gauge at the same surface. Compare to a 50 bar line before rounding. Pressure SAC here uses local surface pressure. See [DAN on consumption and cylinder differences](https://dan.org/alert-diver/article/estimating-your-air-consumption/) and [altitude](https://dan.org/alert-diver/article/diving-at-altitude/).

At 45 ft and 0.85 bar, descend at 15 m/min, hold for 20 min, rise at 9 m/min with three minutes at 4.572 m. Independent phase integration gives 25.4384 min, 915.042086 L and 122.736134 or 107.283361 bar remaining for 12 or 10 L. Compare all legs and both depths, pressures and mixes within 0.000001 in tabulated units. Check a negative difference separately. Display precision does not establish field accuracy.

For JB-B6-5 and JB-069 the source-only direct ascent has **no stop**. At both pressures, test the last whole hold and next minute for all eight examples. Independent fourth-order Runge–Kutta integration at 4096 and 8192 steps per segment agreed on the compartment and sign with minima at surfacing. Compare margins within 0.000000001 bar. A nitrogen result alone ignores oxygen and gas constraints. Keep the solver off both sites. No personal NDL or operational validation follows from these tests.

## Beta 8.1 · Presenter and safety stop

[JB-065 through JB-067](../../tests/qa-browser/history/beta81/QA_PLAN.md) cover private recovery, safe map handoff and the illustrated stop. The prior handoff rebuilt the atlas at a default place. The old ascent shot used a fixed elevation, which at low water put the eye above the intended stop. Test the model crossing across every hundredth of a foot in the supported range. Test arrival during playback separately from a jump. Applying the movement cap to the clock made the hold run long on slow devices. Check sparse frames against elapsed time and keep movement bounded on exit. Keep the guest OK, thumbs-up, moving fins, night ascent, hand signals and lighting checks as story positions change.

A browser capture cannot validate physical screen sharing, an assistive speech queue, a guide’s confidence in front of people or a dive plan. Rehearse these with the people who will use the app.

## Beta 8 · Pro workspace

See [JB-061 through JB-064](../../tests/qa-browser/history/beta8/QA_PLAN.md). The earlier editor could rebuild a place tour when geography arrived, losing the current stop. Repaint the selected tour in place. A rehearsal shortcut must explicitly select its source, even after returning from a different one. Test both directions repeatedly.

The first rate field captured a cylinder on every edit. Even a trailing space could silently reassign an existing pressure rate. The regression changes the cylinder, edits whitespace, checks the original label, then clears and re-enters a rate. Check actual field width after conversion as well as numeric equality. Keep the optional planner and both artwork URLs in the edition checks.

Two historical checks conflicted with the current script. JB-G12 now requires the group proposal on the private limits cue while excluding the personal alternative and contact details. Check the guest-facing map separately for private cues and proposal values. JB-G13 follows the objectives on Get our bearings and The turn. Welcome is spoken. Preserve map navigation, interruption, cancellation and the covered return.

Passing these checks establishes a rehearsal workflow. It leaves gas sufficiency, oxygen exposure, decompression, field behavior and human comprehension open.

## Beta 7.3 · Explore and guest Plan

[JB-059 and JB-060](../../tests/qa-browser/history/beta73/QA_PLAN.md) protect the return path, measurement geometry, guest context, destinations, late terrain and current buddy selection. A closed drawer previously left keyboard focus on a hidden item. A full Plan redraw after graphics startup could also replace a guest’s chosen units. Preserve these outcomes as the layout evolves. Retain JB-G7 for camera sharing, JB-G11 for landscape exit, JB-B6 for proposals and historical conflicts, and JB-L7 for parking and restroom access. Static captures cannot establish motion, QR recognition or human interpretation.

## Beta 7.2 · Around Picnic Road

[JB-L6 and JB-L7](../../tests/qa-browser/history/beta72/QA_PLAN.md) cover automatic map framing, terrain continuity, visible road texture, the west bend and the return to parking. The browser fallback check now compares a rejected legacy depth against the default example and opens the private notes via Pro. Earlier versions expected an empty depth and a top-level briefing tab. Continue testing the single-link workflow below.

## Beta 7.1 · One link

[JB-L5](../../tests/qa-browser/history/beta71/QA_PLAN.md) replaces file transfer and standalone requirements in JB-018 and JB-028. Earlier results below document their own versions. Keep late startup, interruption, in-tab separation, pressure and rehearsal coverage. A successful open tab test says nothing about loading a new page without reception.

## Beta 7 evidence boundaries

Use the [Beta 7 replay](../../tests/qa-browser/history/beta7/QA_PLAN.md) alongside the guest and Pro protections. Check the exact release package, record browser versions and distinguish rendered results from source checks. A still cannot show two complete circles. Profile fit on the observations used for a seasonal curve cannot establish predictive accuracy. Compare independent days before drawing field conclusions. No device calibration, GPS fix or operational approval follows from a release check.

## Beta 6 evidence boundaries

The [targeted checks](../../tests/qa-browser/history/beta6/QA_PLAN.md) describe the Beta 6 guest workflow. Historical results below belong to their earlier candidates. Recheck older journeys before any production rollout. Guest directions use [Diventures Colorado Springs](https://www.diventures.com/locations/colorado-springs/) and [Lake Pueblo State Park](https://cpw.state.co.us/state-parks/lake-pueblo-state-park). Consult [Colorado water rules](https://cpw.state.co.us/activities/water-activities) and [group use guidance](https://cpw.state.co.us/state-parks/lake-pueblo-state-park/lake-pueblo-state-park-activities-trails) for each outing. Neither the shop link nor the guide reserves equipment or admission.

The source-only tools/pressure.cjs experiment uses the [ZH-L16C nitrogen table](https://wrobell.dcmod.org/decotengu/_modules/decotengu/model.html#ZH_L16C_GF), 4-minute first tissue and constant 85% gradient factor. Fixed synthetic descent and ascent rates are 15 and 9 m/min. Tests use 0.85 bar station pressure, air equilibrium, water vapour 0.0627 bar and freshwater density 1000 kg/m³. Exact linear loading is checked against independent numerical integration at adjacent whole hold minutes. This tests model arithmetic. Prior dives, altitude transitions, oxygen exposure, reserve sufficiency, ascent schedules, individual computer behavior and site conditions have no operational sign-off. Neither package calls the experiment.

Branch review of the Juniper Breaks rewrite, 14 December 2026. See the [design and acceptance exercises](../DESIGN.md), [test commands](../../tests/qa-browser/README.md) and [remaining capabilities](../../ROADMAP.md). This is development evidence. Operational use and public rollout remain open.

## Beta 2 checks

Run the [guest exercises](../ADVENTURE.md) on the separate test site. V49 now protects private drafts and the division between rehearsal and external logging. The earlier personal log form is retired. Earlier screenshots and six-stop walk-throughs describe older builds. Repeat the phone and clipboard tests on physical devices. Independent decoding of a QR image tests the encoded text only. Check that MySSI recognizes the site and a consenting test account before using those codes. No operational use has been approved.

## Engineering verdict

**Hold release.** Local regression tests cover the earlier duplicate-write and draft failures. Physical clipboard behavior, guide and guest review, field evidence and operational sign-off remain open. Use synthetic invitations only.

### Phase 6A · Personal pressure comparison

Node passed 25 domain checks and Chrome passed 71 distinct scenarios. Three graphics cases timed out in the initial group and passed in a complete replay of that group. Firefox verified its existing scene, draft and invitation workflow. The new comparison cases ran in Chrome.

**V47.** The initial comparison subtracted floating point values. Both gaps in 150, 149.99 and 149.98 should display as 0.01. One appeared below that threshold. Integer arithmetic now applies the display rule to the original source strings. Verify tie cases and both adjacent millionths in psi and bar, confirm mixed-unit results against the independent conversion table, and check that invalid or missing data cannot leave an earlier comparison visible. Confirm the private panel updates on import, replacement and reset and the derived text stays out of invitations, notes, briefing and backups. Gas sufficiency, altitude and decompression methods, other operational calculations and qualified guide sign-off remain open.

### Phase 5 · From the cars to the cove

All 22 domain checks and 69 distinct Chrome scenarios passed. Two timed out during a longer batch and passed on isolated replay with the same timeouts. Firefox exercised site, lighting, draft and invitation paths. Direct local files used projected art in Chrome. The standalone preview used textures.

The mobile map used to shrink while the visit borrowed its canvas, triggering a reset of manual zoom on return. Limit the compact fallback to an unavailable scene. Recheck a changed zoom before entry and the same visible framing afterward.

**V44.** The owner preferred pixel identities over solid models. The old joint test would reject an intended visual change and the old mesh-only loop would silently pass without testing any sprites. Require both original artwork hashes, distinct fin movements and repeatable poses on seek. Sample two rings outside each card and the paired lens at 1,001 cursor positions on three waterlines. Retain the visibility, paused swim, lighting, layer, interruption and missing-character cases.

**V46.** Sample each scenic lens and 201 points along each of four glides at three waterlines. Compare actual views and direct, missed and successful discoveries. Test a zoomed return, large text, voice attribution, sound switching, rapid interruption, missing graphics, landscape and keyboard access. Slow screenshot capture can skip an entire glide. Compare successive WebGL frames during motion as well as settled phone captures. Captures cannot establish physical phone performance, comfort, sound level or guest comprehension.

### Phase 5 · First swim (earlier solid models)

Node 24 passed all 21 domain checks. Chrome 159 passed 62 scenarios across six groups with no skips. Firefox 162 passed its existing local scene, water, draft and invitation checks. Physical phones and actual guest review remain open.

**V44.** An independent pair of moving legs on each diver follows the sample position. Check that both poses repeat on seek, that pausing freezes them and that the map and buddy layer return after inspection. Sampled bounding-box corners for the swimmers and camera positions cleared the terrain at 1,001 cursor positions for each of three lake levels. This is a finite geometry check. Continuous collision testing, real-world scale confirmation and physical-device performance remain open.

The missing-module check originally judged the central inlet crop by compressed file size. Open water produced a small image despite successful rendering. The test now compares the inlet to a detailed wreck frame and verifies the exact return. The ordinary map still works without the character module. A missing graphics context leaves the log and worksheet available.

**V45.** At the reference waterline the deepest sampled diver viewpoint is about 44.4 feet. Even the highest simulated pool gives about 56.6 feet. The 60-foot scene belongs only to the memory illustration. Composited screenshots of the daytime Lake water view showed a darker wreck than inlet, a further decline as the pool rose and a clear return at the same cursor. The separate illustration responded at the surface, 45 and 60 feet with WebGL unavailable. These comparisons establish rendered behavior, not field optics.

### Phase 4C · The knowing wink

Node 24 passed all 18 domain checks. Chrome 159 passed all 57 scenarios in five groups, including five new expression checks. Firefox 162 opened both stories under reduced motion and exercised the existing scene and outing workflow.

**V43.** The original portrait provided a still wink. In the offline preview at 390 × 844, the opening changed 61 pixels inside one eye. The other eye and Bubbles stayed still. A separate pair of samples confirmed the wink after the reader opened the ending. Then 149 pixels changed inside Bubbles’ eye region. A control region below the divers’ faces stayed unchanged. These counts describe the observed render. Preserve the sequence, voluntary reveal and readable alternatives across future artwork changes.

Independent review caught an incomplete test of the second wink, a replay on collapse and a lost text alternative when the image failed. The final checks sample both sides of each transition, verify no active motion after collapse and read the fallback. The keyboard path includes hiding the pair and accepting a cancellation. At 320 × 568 with 150% story text, the picture can scroll away so the whole ending fits. The guest can still read the exchange. The still image remains available under reduced motion. No physical phone or guest timing trial has been completed.

### Phase 4B · Buddies and guest copy

Node 24 passed all 18 domain checks. Chrome 159 passed 52 scenarios in five groups, including four focused checks with invented outing details. Firefox 162 opened both disclosures in the local guide. The copy review covered the opening, tour voices, field book, fallback, worksheet, invitations, spoken prompts and saved text. Two independent readers flagged a meeting promise on the plain tour, a reference to an instructor guests might not know, and invented detail in the buoy story. Those lines changed. The [writing guide](../VOICE.md) describes the guest exercise still to do.

- **V41.** The first phone capture cut off both divers’ heads behind the sticky header. After allowing for the header, the title and whole illustration fit the 390 × 844 viewport. Check both speakers, the optional ending, the reset on hiding and the separate buoy entry. With the image missing, both stories still open by keyboard at 320 pixels. The story stays out of the private briefing download.
- **V42.** The previous welcome promised a briefing after cancellation. The saved cancellation still mentioned navigation and limits. Read the notice, expanded details and actual downloaded file separately. Verify the early invitation leaves the meeting open. Keep the issue record and proposal visible on request. Preserve one reminder that a copy cannot update.
- **Lasting protections.** People need to understand who is speaking and what changed, even offline or without the art. Specific names, sentences, the two disclosures and the current header layout can change. Recheck the outcomes with any replacement. Keep permission to share the story and likeness, physical phone checks, guest interpretation and professional review open.

### Phase 4A · Bubbles

Node 24 passed 18 domain checks. Chrome 159 passed all 48 scenarios across four groups with no skips. Compare the 42 earlier test names and six new cases to ensure complete coverage. Two long runs stopped early and three grouped checks initially timed out. The affected group passed separately with the same timeouts. Firefox 162 opened the local log, switched the storyteller off and back on, and checked the existing scene, invitation and private draft paths.

An interim phone layout changed two pixels by one color step in the restored rock garden view. With a little more vertical space for the story controls, the original exact image checks passed unchanged. The observation applies to these browser sizes and rendering settings.

- **V39.** The character is decorative. Compare the actual wave frames and confirm that reduced motion leaves a still pose. The original phone layout put Next and the expanded answer below the fold. A visible element can be outside the viewport. Test bounds relative to the sticky header and the bottom of the screen. The compact view keeps the wreck in sight and trades the sketch for the answer while a clue is open.
- **V40.** An early cancellation interrupted the story but left the banner above the visible page. With the stylesheet unavailable, both voices were visible. The application now returns the guest to the status banner when a cancellation arrives during exploration and explicitly hides the unselected voice even without CSS. The host, private worksheet, shared edition and presentation cards keep their existing contracts.
- **Evidence boundary.** The buoy story describes one past visit and a subjective distance impression. The model illustrates a possible trailer arrangement. Neither supplies a current marker, a position fix or an operational judgment. Keep physical phones, assistive technology, guest interpretation and permission for publication open.

### Phase 4 · Discovery and guiding

Node 24 passed 17 domain checks. Chrome 159 passed all 42 scenarios with no skips, including the five focused discovery and rehearsal checks. Firefox 162 opened the raw folder, showed the catfish and guide cards, and passed the existing invitation and visible scene checks. All data was synthetic. No physical phones or live sharing were involved.

- **V36.** The first player control reused the worksheet turn pressure identifier. The browser caught two controls. Require unique live identifiers and confirm a private turn pressure survives the guide. The first wreck view also put the paused divers and ring over the truck. The reading view now suppresses these overlays on a focused subject. Compare the same phone crop at two cursor positions. One channel differed by one step on one of 19,690 pixels after resizing. Allow up to two steps per channel, require zero pixels beyond that tolerance for the same view and over 5,000 for the fish view. Keep the existing exact comparisons elsewhere.
- **V37.** The timed option turns pages silently and stops at the last reading. The browser exercises explicit play and pause, interruption, switching workspaces, replay and keyboard return. Guide pacing, physical touch, backgrounding and a screen reader remain human checks.
- **V38.** In an early version, a new fragment closed the cards before validation. A malformed link uncovered the briefing and a valid link exposed free text in the confirmation. Reproduced with synthetic data. Ending and incoming links now cover the briefing before any private review. Recheck on a real shared display. The application cannot turn off screen sharing.
- **Sources checked 14 December 2026.** The owner recalls a buddy temporarily marking the wreck and visits when the truck was missed. No permanent marker or success rate is inferred. See [park geology](https://cpw.state.co.us/state-parks/lake-pueblo-state-park), [transbasin water](https://www.usbr.gov/projects/index.php?id=460), [storage timeline](https://www.usbr.gov/gp/aop/fa/fa24.pdf#page=7) and [park activities](https://cpw.state.co.us/state-parks/lake-pueblo-state-park/lake-pueblo-state-park-park-highlights). Animal sketches are illustrative. Travel, conditions, traffic and equipment care are discussion topics. Local guide and qualified operational review remain open.

### Phase 3 · Outing integrity

Node 24 passed 16 domain checks. Chrome 159 passed all 37 scenarios together with no skips. The 14 focused scenarios are a subset. Firefox 162 exercised the raw folder including the invitation preview, personal draft, notes, visible 3D changes and camera return. The new delayed clipboard and backup tests are Chrome evidence. No real clipboard or physical phone was used.

| Risk and owner | Before | Local evidence and remaining checks |
| --- | --- | --- |
| Critical · Outing · V03, V05, V27 | Two writes could be pending. After Canceled succeeded, late Invitation success replaced the simulated clipboard. Late rejection selected the old link for manual copying. | Corrected in one document. A second write cannot start until the first settles. Tests check both terminal results, close, Help, resumed form, same-status revisions, a new code, a received copy, manual selection, retry and the decoded simulated destination. Verify real clipboard permission and paste on devices. |
| High · Brief · V15, V29 | A host previewing cancellation could still welcome guests. An old welcome could contradict a revised meeting point. | Corrected for tested sender and recipient paths. The selected copy drives the group rehearsal. Stale welcome text is blocked even after opting back in. Inspect the full script with a guide. Free text still needs human review. |
| High · Editor · V12–13, V24, V28 | Re-entering a converted value failed. Invalid exports dropped quantities and a team selection. | Corrected for tested conversions and unfinished entries. Reopen a private file after reload, reject malformed data, decline replacement and check the resulting notes and team. Verify file handling on physical phones. |
| High · Startup · V17, V19, V24, V28 | A delayed core reopened the welcome, hid an early note and missed the exit warning. | Corrected in the delayed browser cases. A staged note remains visible and a cancelable exit event is prevented. OS termination and browser prompt behavior remain unverified. |
| High · Site and diving · V21–23 | The old model mixed scales and intersected the roof. The replacement has a uniform display scale but the reconstructed top differs from the observation. No approved operational engine is connected. | Review [site evidence](../TERRAIN.md), geometry and all derived statements independently. Keep navigation, gas, ascent, exposure and decompression decisions outside this preview. |
| Medium · Guide · V20, V26 | Player controls previously overlapped at 844×390 and 915×412. Dark text surfaces, pin collisions and trailer framing needed correction during the scene work. | Repeat closed and open controls, landscape and portrait, both palettes, keyboard, assistive technology, large text and actual phones. |

The four earlier failures were reproduced using a disposable copy before Phase 3. Independent review covered the session, unit handling, privacy, briefing and guest interface. The destination is a synthetic clipboard. No external invitation was sent. Earlier approvals apply only to the versions and paths checked. No field, clinical, training or operational validation is implied.

## Phase 2B · Environmental realism

The final preview passed 13 domain tests. Chrome 159 passed 27 of 28 scenarios together. In the remaining scenario a screenshot timed out during lake motion while another browser ran. That scenario passed alone with the same timeout. The cause is unconfirmed. Firefox 162 exercised visible diver, overview, return, night and lake changes and the text and invitation workflow. Phone checks were emulated.

- **V32.** The old catfish body measured 9.2 world feet after the inherited fourfold scale. The illustrated replacement uses feet directly. Check scale in world space and sample fish movement and bed clearance. Compare the garden with wildlife hidden and restored. Inspect the visible paths and occupied plant area against the draped road, apron and paths. Keep the colors check. A first render allocated colors at zero instances, leaving black and brightly colored plants. The corrected renderer reserves colors before changing the active count.
- **V33.** Test the water mode, viewpoint and eye height against low, example and high pool levels. Compare motionless frames, explicitly opt into motion, then suppress it again and recover the same phone image, profile and cursor. The first overview had a hard-to-see dashed path. Check visibility, hide and restore in the same north-up phone view. Marks are larger in both layouts. Compact views use 48 instead of 96. Neither the sample trajectory nor the personal worksheet changes.
- **Limits.** These are illustrative effects. Human recognition of this version, physical phone performance, live rotation and readability in sunlight remain open. The previous geographic preview was recognized by the owner. The Phase 3 section supersedes the earlier delivery and editing findings.

## Geographic correction

The preceding geographic candidate passed 10 domain checks and 27 Chrome scenarios including the portable document. Firefox 162 exercised the local WebGL path, visible camera and water changes, notes and invitation preview. A combined run was interrupted. Three Chrome scenarios timed out on a later run (landscape, offline return and north reset). All passed in a separate Chrome run with unchanged timeouts. The cause remains open. Chrome verified the compass and the written guide fallback on a simulated WebGL 1 device without 32-bit indices. All phone checks are emulated.

- **V30.** Independently projected controls check the rendered parking apron against the original pin and the road against four locations on the aerial. Translating the mesh while leaving its label behind trips the test. A digest of the previous 145 × 109 area inside the new 221 × 185 crop confirms identical samples. All 2,501 slider values keep the inlet on the rendered shoreline with the pullout to its northwest. Independent engineering review also checked the projection and the difference between the original entry and the moving inlet.
- **V31.** A first mobile run lost the wreck label. New framing checks cover phone portrait and the short landscape layouts. Rotate, use the keyboard to return north and compare the central image, compass, cursor, water setting and draft. Close inspection of the full screenshot complements the central comparison.
- **Limits.** The [terrain record](../TERRAIN.md) documents a remaining local shoreline mismatch at the photo comparison level. Remaining human review includes the actual walking path, shoreline, bluff identification, imagery alignment and device usability. The geographic changes predate the Phase 3 corrections.

## Prior survey preview checks

The previous local Linux candidate passed 8 Node 24 domain checks and 23 Chrome 159 scenarios with the portable edition included. Firefox 162 verified visible camera return, lighting and clarity changes in the raw folder. The 844×390 and 915×412 simulations showed separate controls with room for the player, including with options open. Guest interviews, large-text accessibility and physical phones remain open. A separate simulated clipboard replay on this same candidate reproduced the critical issue above.

- Node checked the exact grid bytes, dimensions and origin, all 15,805 sample heights, rejected data, vehicle contact and bounds. For each end of the display range and the historical level it samples 1,001 camera positions and an 11 by 11 array of floor comparisons around each position, on both surfaces. A changed approach failed the exclusion radius at sample 492. The revised approach preserves the radius. This checks discrete samples, not a continuous sweep of every object.
- Chromium uses a synthetic subpath, separate offline single file and deliberately missing, corrupt, delayed and lost graphics. A motionless center crop must visibly change on camera, lighting, water, model and elevation actions and return exactly after reset. Palette changes must leave that crop unchanged. Compare the actual profile and private draft too.
- Firefox opens the raw folder. A reduced-motion replay samples the canvas itself for camera, return, night and water. Credit graphics only when the visible-change assertions run. A fallback-only pass is useful evidence about notes and failure handling.
- Before Phase 3, standard browser tests disabled the clipboard. Their pass establishes no assurance about asynchronous delivery. The comparison of two pending writes is a separate negative result. Original single-file containment tests remain pinned to their own build.
- Architectural review checked delivery and recovery boundaries. Domain review recomputed the transformed mesh and challenged the previous placement assumptions. Experience review found low contrast in invited and canceled states and clipping at the wreck. Recheck these responsibilities whenever their inputs change. A local guide, qualified diving and training reviewers, accessibility testers and first-time guests still need to assess the corresponding scenarios.

## Earlier rewrite baseline

Node 24.22.3 ran six domain checks. Chrome 159.0.8154.58 ran thirteen earlier browser scenarios including an offline standalone build. Firefox 162.0 exercised the WebGL path, invitation and notes. Eleven separate Chrome checks passed against the old 141ddd5 document only.

The first graphics pass caught a missing shader line break. The corrected program rendered terrain in both engines. An intermittent Firefox rendering timeout warning appeared during headless replay even though the functional assertions passed. That revision reduced distant vertices and batched path marks. Two repeats with a settling interval before driver teardown completed without that warning. Its precise cause is unresolved. Check real hardware and slower devices before release. Chrome's touch emulation is not a physical device result.

## Trace and evidence limits

| Scenarios and checks | Implementation | Evidence and limits |
| --- | --- | --- |
| S1 · V01–05, V54–57 | [Link encoding and validation](../../src/outing.js), [arrival and draft separation](../../src/session.js), [preview, copy and guest view](../../src/app.js) | Open two messages with different meeting times. Each must retain its own details. Check optional fields, clipboard fallback, damaged links, the public example and an independent draft. Read historical cancellations using [saved fixtures](../../tests/retired-links.json). The guide communicates changes and cancellations directly. |
| S2 · V06–07, V19–20 | [Guide](../../index.html), [content](../../src/site.js), [styles](../../style.css) | Desktop, touch emulation, keyboard and reduced motion exercised. Physical phone, large text, sunlight, assistive technology and first-visitor interviews remain open. |
| S3 · V08–11 | [One rehearsal timeline](../../src/site.js), [renderer](../../src/scene.js), player in [app](../../src/app.js) | Pause, inspect, jump, return and resume in Chrome. Firefox smoke replay. 1,001 cursor samples against the model floor and a horizontal wreck exclusion radius. This does not check real clearances, actual contact, a complete swept volume, buddy placement or navigation. |
| S4 · V12–14 | [Profile and units](../../src/outing.js), personal editor in [app](../../src/app.js) | Metric round trip, zero, adjacent pressures, conflicting pressures, malformed and unsupported links. Unit conversion and input consistency only. |
| S5 · V15–16 | Briefing, outcomes and private text in [app](../../src/app.js) | Synthetic no-sweep, early return, cancellation and explicit independent rehearsal. Spoken review with a guide, current instructor evaluation and real guest comprehension remain open. |
| S6 · V17, V24, V28, JB-L5 | [Native notes](../../index.html), personal draft and scene fallback | Late scripts, connectivity loss in an open tab, guarded Home and interrupted handoff |
| S7 · V21–23 | No operational engine or navigation service connected | Blocked pending independent site evidence and qualified diving and training review. See remaining work below. |

## Permanent protections and temporary containment

The original app could present an unrelated sample if the scene failed before link parsing. Static defaults included identifying fields. A partial check produced a general safety verdict. An animated instrument and spoken claims exceeded the evidence. A changed pool offset altered manual depth. These are hazards to keep testing even when their original user interfaces disappear.

| Enduring behavior | Temporary measure in 141ddd5 | Successor test or open gate |
| --- | --- | --- |
| No unrelated values after startup, malformed input or scene failure | Refuse every link | V01–05, V13, V17, V19. Read supported formats, including older invitations. Identify the example on damage. Preserve the independent draft. |
| Private data is shared only by deliberate choice | Ban all clipboard code, storage and personal fields | V05 inspect allowlisted preview, recipient and file content. The public example never supplies identity to an invitation. No automatic persistence. |
| A general notice appears once and specific errors still surface | Match exact dialog text and form structure | V19, V24 exercise dismissal, delayed startup, loss warning and cancel. |
| Draft survives mode and graphics changes | Exactly three blank controls and no other planner | V04, V16–17 cover all three notes, personal inputs, no-script fallback and failed requests. |
| Visual settings cannot alter planning or observations | Suppress all planning fields, route and instruments | V09–12 compare source quantities across views. Real instrument and water-level coverage remains blocked by V21–22. |
| A briefing reflects the actual scope and evidence | Suppress every briefing, spoken claim and calculation label | V15 and V23. Rehearsal stays conditional. Unsupported decisions, scored performance and operational outputs remain withheld. |
| Essential actions are reachable without overlap | Count exactly five labels and seven controls | V06, V08, V20 exercise tasks across responsive layouts. Use the list when a pin would obscure another control. |

V27–29 remain permanent protections. Verify the selected edition at the destination, the explicit source of a rehearsal, and private recovery even if the delivery mechanism or file layout changes. The original two-write reproduction is a negative control. On a build that prevents overlap, verify the second operation never starts and exercise a fresh retry. Do not require a second pending operation to make the old sequence runnable.

The historical suite reads its own checkpoint from Git. Its passing result says nothing about a build that has restored a capability. Run the active suite for the current files. Before changing a protection, link the new test, make it fail on the old mistake in a disposable copy, demonstrate recovery, then have someone review the replacement. Never delete a protection because the interface changed.

## Review record

Independent reviewers began with the guest and guide needs. They predicted that a saved invitation could become stale. A dated edition with a portable copy and explicit resend was selected over an account-backed service. They later reproduced a retained invitation message on cancellation, a contradictory guest welcome and precision loss in displayed conversions. That revision suppressed canceled instructions at serialization, showed cancellation before independent rehearsal and included original units for converted figures. They rechecked the corrections. Browser tests also exercise invalid links while an edition is open and the transition from a tour stop into the corresponding swim. No independent engineering verdict substitutes for local or diving expertise.

## Reopening review

Treat a new renderer, grid, pose, camera path, units or briefing algorithm as a change to the associated evidence. Rerun affected callers, saved copies and failure paths. Reopen accessibility and visual checks after a palette or layout change. Reopen privacy, compatibility and release review after changes to links or packaging. Original constraint checks remain historical even when their replacement experience passes.

## Release gates

1. **Site.** Compare allowed observations, dates, units, water reference, coordinate transforms, chart coverage, horizontal and vertical scales against held-out control points. Document uncertainty. Visually inspect the pickup orientation with the author. Keep model geometry out of arithmetic.
2. **Diving.** Qualified reviewers specify supported exposure, altitude, gas, depth, reserve, ascent, stop and decompression methods. Build independent reference vectors for every supported boundary, missing and conflicting input, changes and exclusions. Prove that each downstream statement agrees or is withheld. Do not infer a safe dive from passing an individual calculation.
3. **Guiding.** Check each statement, prompt, role, emergency detail and training claim with local professionals and an appropriate current evaluator. Repeat no sweep, canceled outing, no wreck, split outcomes, transport and changed conditions. Use fresh official sources for changing claims.
4. **Field study.** Ask first-time guests to find a landmark, explain the meeting arrangement, name a possibility and an uncertainty, and identify what changed in a revised invitation. Collect misunderstandings without coaching. Compare against a short plain-text invitation. Include bright light, interruption and no connectivity.
5. **Candidate.** Pin the exact tree and dependency inventory. Repeat all permanent, compatibility, visual, privacy, field and independent checks. Test from the deployed subpath in isolation. Prepare a reviewed fallback and verify rollback in a disposable environment. No release on a failed, stale or missing mandatory result.
6. **Rollout.** After separate approval only, use a reviewed branch change to the Pages source. Verify deployed assets, new and old invitation behavior, clean and returning clients and the release revision. On a material discrepancy stop distribution and restore a tested fallback through the same approved process. The original public version contains known problems. Prefer a reviewed fallback that explains failed imports and offers no unsupported operational claims. A fallback cannot recall sent copies. Notify the group through the organizer.

**V48 · Permanent.** Compare mixed units including two entries which look identical after conversion. Exercise missing, zero and invalid values, change objectives and units, then replace and cancel the group on a narrow screen with graphics unavailable. Verify source values and the absence of stale results.

**V49 · File race retired in Beta 7.1.** No file read can replace a newer draft. Keep tests for early return, privacy across invitations and safe return from presentation.

**V50 · Retired in Beta 5.** The file handoff and readable invitation export were removed. JB-G14 retains the URL round trip and checks that a first visit needs only a tap. V13, V27 and JB-G12 retain malformed link, delayed clipboard and changed contact checks.

**V51 · Permanent.** Toggle larger text with a keyboard. Verify the rendered size, stationary question, text contrast in both palettes, narrow reflow, escape cover and return to notes. Print the independent guest and facilitator pages separately on letter paper. Record real device, glare, motion and interpretation checks privately with consent. A replay counts only as a rehearsal.

**V50 · Copy overlap.** Superseded by JB-G14. Reopen the same outing as a guest while a Pro write is pending. A late failure used to select the organizer’s full URL in guest mode. Verify that the guest sees no manual field on either outcome.

**V52 · Permanent.** Refuse reuse of the output folder, added files, symlinks and changed bytes. Verify inventory and a complete static round trip under /diveplanner-beta/ without network access. Keep an existing tab during fallback. Check a fresh launch during interruption and return with old parameters and cancellation. Hosted publishing rules, caches, installed clients and actual rollback remain release checks.

**V53 · Permanent for test builds.** Check the beta label on arrival, including historical notices. Forwarded text exports retired in Beta 5. Keep the test context visible on the site.

## Beta 3 checks

The [guest acceptance exercises](../ADVENTURE.md) replace Beta 2’s guided transport and feedback expectations. Keep V09 on the sample swim. Test exact still-frame return separately in JB-G3. The first view should offer both paths without the free map toolbox. Check the word and image together at the V, the gesture, the whiskers and the wheels. Validate actual movement as well as reduced motion. Try a cold visit without optional art, 3D or sound. Exit at the wreck, inspect another landmark, resume and finish. Test the public link parser and its interaction with a pending invitation copy. Rehearsal and external verification remain separate.

Have a guest use a physical phone in daylight. Ask them to recognize the point and to describe what they saw first. Record their time without prompting. Check audio comfort on a speaker and headphones. No emulated screen, synthetic clipboard or rendered frame establishes physical usability, site accuracy, a safe route or real MySSI acceptance.

## Beta 4 · Group handoff

**JB-G12** The dated group copy and personal proposal stay distinct. Beta 5 retired the invitation file. Beta 5.1 retires the change comparison prompt. Check the selected buddy and exclude all contact data from public cards.

**Permanent protections** include source separation, explicit consent, faithful display of each sent link, recovery of private worksheets, exact pressure ordering before rounding, consistent camera bearings and protection of notes. Recheck both sides of a disagreement with the historical pressure comparison. Keep a conflicting proposal readable without letting it overwrite a draft.

**Temporary checks** cover the rehearsal copy, card sequence and blocked operational outputs. Update them only with the corresponding design decision and replacement coverage. Keep the separate release review for gas, altitude, decompression, local conditions, emergency arrangements and the full briefing. A QR payload match leaves recognition in MySSI open.


## Beta 5 · Message, shoreline and swim

Exercise JB-G13–15 in the [browser runbook](../../tests/qa-browser/README.md). Keep URL interoperability, explicit consent, source identity, privacy on interruption and recovery from delayed clipboard writes as permanent protections. Treat button text, preview labels, illustrated stops and seasonal order as changeable design choices. A browser replay demonstrates behavior on the fixture. Physical devices, independent local observations and qualified dive review remain separate.

## Beta 5.1 · Invitation and character continuity

Use the [acceptance plan](../../tests/qa-browser/one-link/QA_PLAN.md) with synthetic contacts. V54–58 cover JB-054–058. Keep one-tap access, compatibility of sent links, deliberate disclosure, source separation, recovery from interrupted writes and equipment continuity permanent. Treat exact labels, checksum format and pixel coordinates as implementation choices. The issue clock, invite comparison prompt and cancellation composer are historical at 21bbb15. Continue testing read-only notices with original fixtures.

The old kick sheet left both pockets out of every intermediate pose. The upper-body and fin tests missed that band. Render the assembled frame before measuring each thigh. The regression must fail for frames 2, 4, 6 and 8 with the previous renderer. Physical phone motion, real clipboard permissions, MySSI recognition and operational review remain separate checks.

## Beta 5.2 · Hand signals

JB-G9 and V44 cover the adventure sheet and greeting. Earlier tests could detect a missing pose or glove color but missed changes to anatomy and line weight. Keep both approval checks and the [visual replay](../../tests/qa-browser/README.md#jb-g9-character-checks). Evaluate the distant Stop and ascent on real phones. A successful render leaves human recognition open.

V17 and V52 cover local assets, packaging and warm upgrades. The move to 5.1 showed that a fresh page could request cached scripts from a prior build and lose interactive controls. Check returning browsers as well as clean installs during [release rehearsal](../RELEASE.md). Old open tabs and saved copies can keep their earlier edition.

## Beta 5.3 · Buddy check-ins

JB-G9 checks the three memories, entry signals, both named speakers, the guest’s response and the two glove colors on the scene canvas. Check the actual poses visually as color counts alone cannot distinguish OK from a wave. Repeat on Back, in text mode and in the staged site. See the [character replay](../../tests/qa-browser/README.md#jb-g9-character-checks).
