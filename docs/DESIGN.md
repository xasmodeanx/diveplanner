# Juniper Breaks · Historical design record

This historical record preserves engineering rationale. For current procedures use [the engineering guide](engineering/index.md).

## Beta 9.16 · From the logbook to the briefing

- **JB-111** A guide returning from a pause or group map can continue at the same visible passage with keyboard focus in view.
- **JB-112** A guest can choose units before reading the proposed limits and distinguish elapsed swim times from planned depths.
- **JB-113** A second route with the same seven legs can change landmarks and positions without changing the underlying time, depth and gas calculation.
- **JB-114** A guide can estimate cylinder-specific SAC and volume rate from one logged freshwater interval without changing a proposal.
- **JB-115** A guide can compare an initial freshwater AL80 ballast estimate based on body weight and exposure suit with a previous check in that kit. The guest receives neither value.

A guide can privately consult one logged interval or prepare for a weight check before rehearsing the proposed swim. Choosing a calculator never replaces the invitation or changes a limit. The guest reads the same elapsed swim on a separate phone.

**JB-111 and JB-112.** Both the map and pause paths restored the scroll offset but then focused a hidden heading. Focus the named article for an offset passage, including after the dialog opens. The heading still identifies a new card. Use one structured schedule for spoken and visible times, derived from the validated tuple. Keep the precise proposed values across unit changes. A plain timeline remains available during an asset update. The units button precedes the values and confirms its action through a status region.

**JB-107 and JB-113.** The gauge had a special near-zero formatter but the private scenario used an ordinary decimal. Share a single pressure formatter so positive remainders cannot appear as zero. Retain the distinction between a trace, depletion and unmet demand. Compare sharing and delays separately from the proposal. The rehearsal asks each pair to confirm their own turn and reserve. Neither a shared marker nor a preset policy is imposed on the team.

The optional route contract accepts eight trusted captions and four increasing progress fractions before a stationary stop. Each site supplies its reference level, stop progress and position sampler. Reject bad geometry. A second fixture changes those inputs, preserving the same vertical itinerary and station pressure. Sharing stays Juniper-only. Version 3 carries no site identifier. Issuing alternate routes with that format could send guests to the wrong site.

**JB-114.** QuickEstimates.sac accepts local absolute station pressure in bar, depth in freshwater metres averaged over the same interval, gauge readings in bar, minutes and a single rated or water-volume cylinder. Divide pressure loss per minute by mean ambient pressure in atmospheres. Multiply that SAC by the existing free litres per bar at one atmosphere to get estimated RMV. The local pressure starts at 0.85 bar as a Pueblo example. SAC is normalized to 1.01325 bar even here. The calculator uses the full entered interval, unlike a rolling display. See [Shearwater SAC calculations](https://www.shearwater.com/wp-content/uploads/2022/05/Perdix-2_Technical_Manual_RevB.pdf#page=47). The linear approximation includes other gas drawn from the cylinder. A start above rated pressure prompts a check. Team replay enforces rated fill for preset cylinders only.

**JB-115.** QuickEstimates.ballast returns a rough total in pounds for one standard AL80 in fresh water. Convert once using 0.45359237 kg per lb. The [Alberta Underwater Council table](https://www.albertaunderwatercouncil.com/diver-safety) uses 5% of body weight in a 3 mm wetsuit and 10% in a 5 mm. Add 3–5 lb to the 10% base for 7 mm with hood and gloves, 7–10 lb for neoprene dry and 7–14 lb for a shell with heavy insulation. We extend the same setup to a 6 mm full suit at 10% from [DAN](https://dan.org/alert-diver/article/weight-up/) and a light shell at 10% plus 3–5 lb from [Scuba Diving](https://www.scubadiving.com/training/basic-skills/buoyancy-calculator-how-figure-out-how-much-lead-you-need). The 60–550 lb input bounds are software limits. These heuristics cannot resolve individual buoyancy, existing ballast, plate, suit fit, compression or layer differences. Prefer a prior check in the same kit, show it separately, and confirm weighting with a pro in water accounting for end pressure. No body composition inference.

**Privacy.** A private calculator dialog receives the initial unit preference only. Entered measurements stay in the live dialog. A unit switch reformats the original values. Invalid readings clear results. Replacing the dialog or closing it discards the inputs. A delayed close event cannot remove a newly opened tool. No storage, link fields, automatic plan transfer or remote calculation service.

## Beta 9.15 · One proposal from the V and back

**JB-110** A guide can apply an edited swim to a private proposal, rehearse it and send the same timing in one link. Guests can read it in either unit system.

Apply takes an immutable itinerary and replaces the truck objective, depth, total and mix. A change to those fields detaches timing. Keep pressures separate. The proposal carries only the seven leg durations and three depths as a fixed numeric tuple alongside ordinary public fields. Outing validates the redundant summary in both directions. Only scheduled copies use invite version 3, with nullable buddy and time slots. Guest Plan and both briefing sources read the same elapsed timeline. No scenario, model results, team or equipment are encoded. Keep existing link formats byte compatible. Never include a schedule without proposal consent.

## Beta 9.14 · Review the edited swim

**JB-109** A guide can compare an edited profile and an optional identical earlier exposure with explicit depth, oxygen and no-stop margins.

The shared nitrogen module keeps one set of ZH-L16C coefficients and linear leg equations for the previous comparison and the private swim. The offline adapter retains existing exports. Evaluate the minimum pressure margin through each actual leg, including surface arrival, separately from hypothetical direct ascents at the knots and every 15 seconds between them. NDL margin checks use only the knots. Report oxygen pressure and duration above the chosen line for this swim only. No toxicity score, device adjustment, staged stops or gas sharing in this projection. Constant station, single gas, T1 four minutes, constant GF high, 10 m/min direct ascent and air between identical dives. Limits are comparison inputs only. Operational qualification remains open.

## Beta 9.13 · Edit the swim

**JB-108** A guide can change seven leg durations and the wall, truck and stop depths while following one elapsed swim on the map, trace and gauges.

Itinerary describes tenths of minutes and integer micrometres. Linear depth legs and a horizontal track share timestamps. The illustrated route supplies horizontal points only. The guide can change depth without implying terrain clearance. Durations total at most 120 minutes and the three depths follow stop below surface, wall, truck in increasing depth order through 40 m. Preserve original fixed and draft-time choices.

## Beta 9.12 · Team gas scenarios

**JB-107** A guide can compare each cylinder against a chosen reserve during a delay, faster breathing or a shared supply.

GasBudget.review consumes the same compiled swim and divers as the gauges. Each starting pressure is gauge pressure. Integrate demand in litres at one atmosphere using absolute ambient pressure. Assign both rates to the donor only after the event and exclude inaccessible gas. Locate marker crossings in elapsed time by monotone search. Show unmet demand separately. The change lives only in the dialog so it cannot change the baseline, briefing or link. A single team total could hide an individual shortfall.

## Beta 9.11 · Separate implementations

A guide investigating different no-stop times needs to separate arithmetic from assumptions and instrument behavior. Keep this research in Pro. The guest plan and operational limits stay unchanged.

- **JB-104** A reviewer can independently reproduce each fixed synthetic reference from its surface pressure, gas, GF high, depth and elapsed time. Reject changed reference data before packaging.
- **JB-105** Show both estimates of extra whole minutes and the first minute over the limit under matched conditions. Distinguish zero, an immediate violation and a search that ends before a violation. Compare all 16 nitrogen pressures, ambient and required pressure, leading tissue and ceiling at the query time.
- **JB-106** A reader can inspect either unit system without losing the replay position or confusing the examples with a log. Keep private readings and engine software outside the static build.

The optional Python adapter generates nine fixed rows using DecoTengu. The Node generator checks their digest after CRLF normalization and calls the existing replay functions for the Juniper side. Each row pairs [surface bar, O₂ percent, GF high percent, metres, minutes after arrival] with two outputs. Pressure fields are absolute bar, ceiling is in metres and lead is one-based at the query. Hold is a whole number, outside or capped. Only demo() attaches the pairs. Recorded rendering drops the field. The example selector follows the fixture order independently of the main trace controls. [Verification](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/docs/VERIFICATION.md) defines the common assumptions and the different ascent checks.

## Beta 9.10 · Finding NDL differences

A dive professional looking at a synthetic profile wants to know where the model gives more or fewer whole minutes than the reference. The guide needs to inspect the readings behind a summary on a phone. No outcome establishes the behavior of a particular computer.

- **JB-101** · A guide shall be able to distinguish higher, equal, lower and excluded no-stop readings by dive phase.
- **JB-102** · A guide shall be able to associate the same comparisons with the model compartment furthest over its limit at the first failing whole minute.
- **JB-103** · A guide shall be able to inspect the earliest largest absolute difference in a selected group, with both readings at their original time.

[Generator](../tools/compare.cjs) · [Pro view](../compare.html) · [Browser plan](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta910/QA_PLAN.md)

The existing comparison passes numeric pairs to an optional visitor in chronological order. Only demo() builds gaps, keeping recorded traces and planner outputs unchanged. Each run groups the pairs twice. Leg keys are inclusive start seconds 0, 120, 600 and 720 on the fixed profile. The last period includes the 5 m stop, final ascent and surface. Tissue keys are one-based model compartment numbers from the matching direct ascent and four-minute T1 matrix row. They can differ from the current gradient leader. Reading pairs can cluster in a group because of exposure duration.

Each group counts higher, same and lower. Peak is null for empty or equal groups. Otherwise it carries the first elapsed second with the largest absolute gap and the signed model minus reference minutes. Keep the original reference grid. Interpolated seconds are outside the population. Count a 99+ pair once even if both sides cap. The two unsupported endpoints in the fixed example are at the surface. Show the exclusion counts before comparing runs because their eligible sets can differ. Group membership follows the model, independent of cursor, units and other trials. Precomputing the summaries keeps the phone view and JSON on the same pairing rules.

## Beta 9.9 · Ascent assumptions

A guide comparing no-stop estimates wants to know whether the trip to the surface explains a difference. They need to compare the same instant on a phone without carrying an outing or personal record into the experiment.

- **JB-098** · The guide shall be able to isolate the effect of modeling a direct ascent at 9 or 10 m/min or applying surface pressure without allowing time for gas exchange.
- **JB-099** · The guide shall be able to distinguish elapsed dive time, travel duration and additional whole minutes at depth in either unit system.
- **JB-100** · The guide shall be able to distinguish a numeric difference from a capped, surface or immediately exceeded result.

The synthetic generator adds one ascentTrials entry per second to each run. Keys 9 and 10 denote metres per minute. The surface key means a surface-pressure threshold after the hold. Values are additional whole minutes or a model status. Reuse the current frame and the matrix's four-minute T1 threshold. Calculate only the other rate with predict and that frame's nitrogen state, unrounded depth, station, oxygen and fixed GF high. Comparing across model runs could change pressure or GF. Use the local 10 m/min row for differences. The [Peregrine TX manual, p. 12](https://cdn.shopify.com/s/files/1/0838/3732/1530/files/Peregrine_TX_Manual_RevC_51037c95-4e6b-4c53-b0cf-516a926361ce.pdf?v=1715718477#page=12) gives that rate for predictions. It does not validate these estimates.

The page derives travel seconds from metres divided by rate and rounds once for display. Travel excludes stops. The two direct projections account for nitrogen exchange throughout ascent. The shortcut omits transit. Keep all three separate from later profile samples, display timing, depth averaging, nearest rounding and the deep example. No additional generator inputs, storage, guest controls or recorded-mode output.

## Beta 9.8 · Depth averaging

A guide investigating a surprising no-stop reading wants to see whether depth changes could explain a difference even when the display updates immediately. The synthetic comparison is separate from the outing and from operational calculations.

- **JB-095** · A guide shall be able to compare the latest depth with equal and recent-weighted averages of the same six samples spanning ten seconds during descent, level swimming and ascent.
- **JB-096** · The guide shall be able to isolate the change in predicted no-stop time caused by changing the projection depth while preserving the instant, tissue loading, pressure setting, gas and gradient factors.
- **JB-097** · The guide shall be able to distinguish a numeric comparison from a missing sample, incomplete history, surface or limited result.

[Depth trials](../tools/smoothing.cjs) · [Demo builder](../tools/compare.cjs) · [Pro comparison](../compare.html) · [Phone trial](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta98/QA_PLAN.md)

At each two-second sample from second ten onward, take the latest depth and the preceding five. Use unrounded pressure-equivalent freshwater metres. Equal weights divide the sum by six. Linear weights run from 1 to 6 in chronological order and divide by 21. On a constant slope the effective lags are five and ten thirds of a second. Using interpolated seconds as extra observations would conceal the actual sample spacing. No trial runs between samples. A true surface endpoint suppresses both averaged predictions even when the average is positive.

Keep the existing four-minute T1 nitrogen state at the selected second. Project the hold and direct ascent from each hypothetical depth at the active station pressure, oxygen percentage, ascent rate and GF high. Replaying the entire exposure with filtered depths would also change the tissue history, confounding this comparison. The clock experiment instead holds a previous result. Both experiments remain independent and the original reference never moves relative to the trace. The three shortcuts deliberately move the shared cursor.

Only demo() adds depthTrials to each synthetic run. The index is the sample number. A null trial has no comparison. Each estimate contains a depth in metres and either whole no-stop minutes or a model status. Preserve zero and never subtract status strings. Recorded mode has no control. No storage, imports or new runtime dependencies.

## Beta 9.7 · When a reading changes

During a descent, a guide wants to know how much a previous no-stop reading could differ from a fresh calculation, even on the same model. A repeated number alone cannot establish whether a display refreshed.

- **JB-093** · A guide shall be able to identify the age, no-stop time and limiting compartment of the last displayed estimate alongside the current estimate at a chosen point in a synthetic dive.
- **JB-094** · Changing the assumed refresh interval shall preserve the selected dive instant, model settings and reference evidence, including absent and capped readings.

[Clock](../tools/timing.cjs) · [Synthetic demo](../tools/compare.cjs) · [Comparison](../compare.html) · [Acceptance](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta97/QA_PLAN.md)

A timer tied to page activity would give different answers after a seek or a background pause. Instead the demo builder computes the most recent scheduled second on an absolute elapsed clock. For an integer second t, period p from 1 to 12 s, and integer phase k from 0 to p−1, the last update is k + p × floor((t−k)/p). Before k there is no value. The public schedules start at zero. They store only indices into the existing one-second runs. Invalid parameters throw. The page clears a missing selection.

Use the direct-ascent, four-minute T1, whole-minute prediction at each index. Each estimate carries its own failing compartment. The timing difference is displayed minus current model, unlike model minus reference above it. Never subtract a status or infer a missing observation. The separate deep example, tissue snapshots and reference clock stay independent. Only the synthetic NDL view offers this control. No device behavior, live updates or changes to planning are implied.

## Beta 9.6 · Why no-stop times can differ

A guide comparing readings wants to identify which modeling choices can change the answer. Keep the guest plan, existing trace, and separate tissue snapshot experiment unchanged.

- **JB-090** · A guide shall be able to isolate the effects of the fastest nitrogen compartment and of modeling gas exchange on ascent while holding the dive and other assumptions fixed.
- **JB-091** · A guide shall be able to distinguish a displayed time from the first additional whole minute over the limit and identify the compartment furthest beyond that limit when one exists.
- **JB-092** · A guide shall be able to distinguish the selected instant on the synthetic trace from a separate example without losing their place or creating an observation.

[Pressure model](../tools/pressure.cjs) · [Scenario comparison](../tools/matrix.cjs) · [Demo builder](../tools/compare.cjs) · [Pro display](../compare.html) · [Acceptance](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta96/QA_PLAN.md)

Keep the default four-minute model. Changing only T1 at the cursor would mix models. Instead use one nitrogen parameter set throughout descent, history, hold and projection. Replace only T1, using the [paired constants in table 5.6](https://www.engan.se/files/torrt_om_kvave.pdf#page=45). The four-minute set uses a = 1.2599 bar and b = 0.5050. The five-minute set uses 1.1696 bar and 0.5578. Both retain T2–T16, gas and water physics. This experiment is separate from the historical-only snapshot trial.

For each validated state, predict tests additional holds from 0 through 99 minutes at the current depth. Use absolute station pressure in bar, freshwater metres, O₂ percent and one constant GF high. Direct ascent checks the entire linear transit at 9 or 10 m/min. The alternative compares post-hold tensions immediately with the station threshold without any transit. For each failed hold report the most negative allowed-minus-actual nitrogen margin in bar. First index wins an exact tie. Only the instantaneous experiment treats margins within 1e−14 bar of zero as equality. Keep the original direct-ascent comparison strict, since even a tiny negative initial margin can change the entire search. Subtracting nearly equal pressures could otherwise turn a zero-minute boundary into an immediate failure. A zero-minute failure is outside, a one-minute failure leaves zero whole minutes. Surface and through-99 are separate outcomes. For a finite boundary test the preceding half minute to estimate nearest-minute display, with equality rounding up. No rounding changes the failure test. GF low remains a separate ceiling experiment.

Only the fixed demo adds these predictions to each run. Each second uses the main four-minute history and a parallel five-minute history from air equilibrium. A separate linear descent to 30 m in two minutes exercises an earlier T1 crossing than the existing profile. It never writes to the trace. The browser displays precomputed results, with no new storage, input files or planning API. The synthetic match cannot establish a device's display policy, tissue parameters or readiness for operational use.

## Beta 9.5 · Compare tissue loading at a known instant

A guide wants to distinguish an initial loading assumption, a change in modeled loading during the dive and differences in a whole-minute projection.

- **JB-087** · A local investigation shall retain compartment order, pressures and elapsed times independently of sample count, rejecting unsupported or ambiguous input.
- **JB-088** · At an aligned snapshot, the investigator shall be able to compare 16 nitrogen tensions and direct ascent results from equilibrium replay, replay from the first stored state and substitution of the current state without changing later replay.
- **JB-089** · The guide shall see which timestamp and source each comparison uses, including missing observations. Only a synthetic experiment shall ship on the beta site.

[PNF adapter](../tools/pnf.cjs) is local only. Its input is an integrity-checked uncompressed Buffer of 32-byte records. It reads ordered six-record tissue groups, little-endian floats and a separate big-endian clock relative to the opening record. The [independent PNF description §7.1](https://github.com/snehankekre/pnf/blob/main/SPEC.md#71-tissue-loading-snapshots-0x700x75) is an interoperability hypothesis. A caller must check device and firmware, completeness, gas, density and sample spacing. Unknown words are ignored. The output includes N₂ and He vectors in bar, count of preceding samples and device-relative elapsed seconds. No absolute timestamp or identity is returned. An explicit signed clock offset maps seconds onto the first depth sample. Verify its uncertainty separately. Only verified air or nitrox traces are eligible for alignment. He words up to 0.00101 bar are treated as residual baseline. Larger values block nitrogen-only alignment.

[Snapshot comparison](../tools/snapshots.cjs) optionally augments [each existing run](../tools/compare.cjs) with a strictly increasing series, origin first-sample, unit bar and samples of {sec, n2}. Each vector contains 16 finite positive tensions in T1–T16 order. Initialize once at the first snapshot, then integrate every elapsed second without resetting on later observations. Compare only exact whole-second instants. Show the signed replay minus snapshot difference, and separately the index of its largest magnitude. No difference is reported for initialization. The three direct ascent calculations use the same ambient pressure, mixture, GF high and rate at the instant being tested.

The [synthetic display](../compare.html) keeps the original two-second reference, with separate tissue snapshots. Only their first compartment is generated with a five-minute half-time using one-second midpoint exposure. The main replay and the projection of future holds and ascents still use four minutes for T1. The illustrative five-minute match is constructed. It cannot establish a device algorithm. A snapshot may exist at a time with no NDL observation. Neither device states nor model estimates measure a diver’s physiology.

## Beta 9.4 · When two readings diverge

A guide investigating a surprising result wants to compare the same instant, isolate one assumption and understand whether two readings are actually available.

- **JB-084** · At any elapsed second the guide shall distinguish an observed pair from unavailable, limited or interpolated evidence and identify the earliest comparable difference for each metric.
- **JB-085** · A guide shall be able to compare the effects of surface pressure, ascent speed and gradient factors at the same point in the swim without changing the reference.
- **JB-086** · A public comparison shall use synthetic examples only and leave the outing, stored work and other hosted editions unchanged.

[Comparison](../tools/compare.cjs) advances [pressure states](../tools/pressure.cjs) directly. The 9.3 history path requires complete profiles with at most 512 knots. A partial observation stream can start below the surface, and a long trace can have many more samples. Each case assumes initial air equilibrium at one station. Prior loading, altitude travel and pressure changes between dives remain unknown. No adjustment is fitted to a device.

The local compare input requires unit m, absolute stationBar, oxygen percent, low and high ordered integer percentages and 2–7201 rows of [seconds from first sample, pressure-equivalent freshwater metres, NDL whole minutes or null, whole current gradient percent or null]. Require regular two-second rows starting at zero. Depth uses 0–40 m. Single gas 21–40% oxygen, balance nitrogen. Reject gaps in depth or timing. Use null for unavailable readings. Remove stop times and device codes upstream. Elapsed time is nominal. Interpolate depth for odd seconds, never the comparison reading. One to four experiments supply [absolute station bar, ascent m/min (9 or 10), optional GF high]. Recompute the full history at each pressure. Use only GF high throughout the hypothetical direct ascent. Low is a constant ceiling sensitivity. No graduated stop algorithm is implemented.

Each run reports current and instantaneous surface gradients, controlling compartments, 16 modeled tensions, fixed ceilings and the additional whole-minute limit. Model minus reference is in minutes or percentage points after rounding current gradient. Negative signed model gradients have no implied device code. Zero whole minutes is comparable. Surface, immediate violation, missing and capped readings are excluded. Track the first one-sided cap separately from numeric differences. Show last preceding match, first difference and largest absolute gap with earliest tie. The synthetic control shares the equations, so it tests comparison behavior only.

[Stage](../tools/stage.py) generates [the page](../compare.html) from the fixed demo. The template in a raw checkout requires generation. The CLI takes no paths, reads no user files and emits HTML or --json. Nothing loads into the guide on startup. A constant Pro link opens an isolated tab without opener or referrer. The page uses inline data, no storage or network, no invite contract and no planning output. No private comparison belongs in the template or build. The earlier local lab stays separate.

## Beta 9.3 · A second dive at the same station

A guide wants to freeze a swim and see the effect of an earlier dive without changing the point being compared.

- **JB-081** · The same elapsed exposure, station and initial history shall give the same 16 nitrogen tensions regardless of seek order, depth units or later route. Residual loading shall survive an explicit air interval.
- **JB-082** · A comparison shall identify the gradient, its controlling tissue, ceiling assumptions and first whole additional hold beyond the direct ascent limit. Distinguish surface, immediate violation, zero remaining whole minutes and a bounded search with no violation. Invalid inputs shall fail without a time estimate.
- **JB-083** · A guide shall be able to compare synthetic histories locally, see what time and assumptions each result describes and repeat the comparison without changing either hosted guide or retaining personal information.

### Calculation contract

[computer](../tools/computer.cjs) accepts {stationBar, low, high, dives}. One absolute station pressure of 0.65–1.1 bar spans 1–20 dives. Each dive supplies unit (m or ft), knots ([elapsed minutes, depth] pairs following [profile](../src/profile.js), surface to surface, up to 40 m and 240 min), oxygen (21–40 percent, balance nitrogen) and intervalMin (zero before dive one, 1–1440 on air thereafter). Low and high are ordered whole percentages from 1 to 100. Air equilibrium precedes the first descent. No pressure changes between dives, gas switches or helium.

Call at(zero-based dive index, elapsed minutes) for detached nitrogenBar, metres, ambientBar, current and instant surface fractions with one-based compartment IDs, ceilingM at high, lowCeilingM and ndl. The [pressure module](../tools/pressure.cjs) advances the last completed state over a partial linear segment. Use 1000 kg/m³, 9.80665 m/s², 0.0627 bar water vapour and [ZH-L16C nitrogen coefficients](https://wrobell.dcmod.org/decotengu/_modules/decotengu/model.html#ZH_L16C_GF) starting at four minutes. Its segment adapter takes sixteen tensions in bar, starting and ending metres, duration in minutes, station bar and oxygen percent. Depth cannot change in zero time.

At absolute pressure P the signed gradient is (tension − P) / (a + P/b − P). Instant surface substitutes station pressure without changing tissues. Each ceiling inverts the adjusted limit P + GF × (a + P/b − P) using a constant fraction and clips depths below zero. Low is a separate comparison only. No gradient ramp, decompression schedule, gas budget or oxygen limit is implied.

Projection starts at the cursor and tries zero through 99 additional whole minutes at current depth followed by a linear ascent at 9 m/min on the current mix. The lower-level API also accepts 10 for sensitivity. Hold loading is monotonic per tissue. Check the starting state at zero hold and the full ascent at each trial, including endpoints and any interior stationary point. Stop at the first negative margin. Return boundary with the previous passing minute, outside if zero failed, capped if all passed or surface for zero depth. Only boundary has numeric minutes. Preserve the earlier independent square-dive API and its separate 240-minute horizon.

### Display boundary

[The generator](../tools/lab.cjs) compiles synthetic profiles into a self-contained local [template](../tools/lab.html). Use --json for unrounded fixtures. The page displays samples every 30 seconds, optionally at 30× speed. Compare to a first dive at the same instant, pressure, gas and depth profile. The preceding dive, when present, always uses the 30-minute cove on air. The deep test stresses the boundary. Neither profile is a recommendation. No app caller, link data, local draft, account, network, personal trace or generated file enters the staged site.

## Beta 9.2 · One clock from descent to surface

A guide comparing a team wants to explain where the divers are and how much time they have spent underwater at any point in the cove. A thirty-minute dive ends at thirty minutes. The stop is part of that time. A diver opening a previously sent invitation still sees the original values.

| ID | Outcome | Observable check |
| --- | --- | --- |
| JB-078 | A stated total covers the whole swim from initial descent through surfacing. | For each supported runtime, start and finish at zero depth. Include the circuit, one three-minute stop and the final ascent once. |
| JB-079 | At any elapsed time the route, depth, stage and individual gauges describe the same moment. | Seek both ways through the circuit, repeated positions and stop. Compare pressure changes to independent integration. Repeat with delayed terrain. |
| JB-080 | A guide can explicitly try a proposed duration without applying or changing other proposed values. | Compare the preview to a draft with different depth and gas. Offer only supported times. Check unchanged proposals, sharing and standalone examples. |

JB-078 resolves the duration question in JB-061 and extends JB-071. JB-079 extends JB-076. JB-080 retains JB-072 and JB-077 isolation. The new choice borrows only a valid total. Duration remains minutes on the wire. Existing invitations retain their original wording and quantities. Depth and time alone cannot specify a dive.

**Contracts.** CoveProfile.compile(totalMinutes, oxygenPercent, stationBar, divers) produces a DiveProfile with immutable track samples in local feet, named stages in elapsed minutes, and at(min) returning x and z alongside depth in metres, gas and pressure. The sampled segments drive the overlay, chart and calculations. Named jumps are independent of the number of samples. No browser or invitation data enters the engine. The caller owns duration syntax and team snapshots. Changing time or profile restarts playback. Unit changes leave elapsed time alone.

**Geometry and timing.** Use Site.position at the reference pool. The camera curve begins and ends 4.83 ft under water. Add one vertical minute at each end. Allow one further minute between leaving the stop and reaching the V. Preserve five minutes around the truck, including both depth extremes of the tilted circuit. Split the remaining travel along the wall in the proportions of the reference swim, rounding intermediate boundaries to whole seconds. The 30-minute milestones are 0, 1, 4, 7, 10, 15, 18, 22, 25, 28, 29 and 30 minutes. The last three-minute stop uses the existing return crossing. The five-minute circuit is only time around the truck. It does not define decompression bottom time.

Uniformly stretching the animation would also stretch the stop. Interpolating only the ends of the circuit would lose its shallow side. The current approach samples the route, adds the extrema and integrates a single linear approximation with the existing gas engine. The atlas paints a separate cached relief crop and can arrive later. The line works without it. Adventure remains guest-paced and Follow retains its animation clock. This is the illustration path, without an assertion of field clearance or an operational schedule.

## Beta 9.1 · A guide compares the team

A guide wants to see why two gauges can tell different stories during the same swim. The guide may have a pressure rate from one cylinder and a volume rate for another diver. These working notes have no audience outside private prep.

| ID | Outcome | Observable check |
| --- | --- | --- |
| JB-075 | Keep the original meaning of each rate, cylinder and starting pressure. | Compare equivalent units. Change cylinder, custom volume or SAC reference. Unknown or mismatched inputs need correction. |
| JB-076 | See every participant at the same elapsed time, including a diver who runs out. | Compare independent starts, duplicate names, no omissions, exact depletion and a deficit. Keep actual gas drawn separate from unmet demand. |
| JB-077 | Keep the comparison private through interruptions and sharing. | Dispose of active gauges, decode a new proposal and try a missing module. The standalone examples and original trial remain available. |

JB-075 extends JB-062. ProPlanner owns the rows. TeamPrep.read takes one row and returns an actionable field error or a separate engine input with presentation labels. Named examples carry numerical capacity and rated pressure. Other requires a name and internal litres. A pressure rate stays bound to cylinder identity, units and absolute reference at entry. The example station pressure can change independently. Each private start uses its own units. A preset caps entry at its example rating. Custom cylinders use the engine range only.

An explicit replay sends one to twelve complete rows to DiveProfile.onRoute. The standalone JB-072 replay keeps its own pair. Both use the same fixed paths and compile function. Each bar represents a fraction of that diver’s own start. The legacy usedL field measures demand, so delivered litres equal usedL minus shortfallL. The cursor continues after depletion. No gas transfers, reserve, suitability ranking or schedule inference. Modal disposal removes private results. Neither the proposal, presenter nor storage receives these rows.

The model scales free gas linearly. Examples use [Catalina S80](https://www.catalinacylinders.com/product/s80/) at 77.4 ft³ and 3,000 psi, [Faber X7-100](https://www.n2diving.net/calculating-scuba-cylinder-capacities.html) at about 101.3 ft³ and 3,442 psi and [Faber LP85](https://www.divegearexpress.com/faber-lp85-steel-cylinder-gray) at about 81.1 ft³ and 2,640 psi. These are specific examples. Trade names alone cannot determine capacity. Real pressure, gas composition and temperature can change usable volume.

## Beta 9.0 · A guide walks through an example dive

Two humans are evaluating the existing site. Meanwhile a guide needs to see how pressure, breathing gas, time and the illustrated water change together. A given depth can occur more than once. The time spent getting there matters.

| ID | Outcome | Observable check |
| --- | --- | --- |
| JB-071 | Inspect both divers at any instant of the same example. | Seek in either direction. Compare repeated depths, the full stop, mix, units and the existing five-leg results. |
| JB-072 | Interrupt an example without changing personal work. | Hide, reopen, change views and receive a different invitation mid-play. Check no continuing clock, lost edit or changed sharing choice. |
| JB-073 | Continue the original trial in parallel. | Original bytes, old links and new links resolve to their intended editions on the test host. Verify clean and returning users separately. |
| JB-074 | Account for nitrogen history across successive example dives. | Compare all 16 compartment tensions before and after the surface interval with an independent numerical solution. Exclude this research from both hosted editions. |

A presentation-only animation would accumulate errors on seeks. A second independent calculator would duplicate the comparison. The shared gas module integrates a linear leg using its mean absolute pressure. The profile engine precomputes completed legs and evaluates only the partial leg at the cursor. The dialog owns time, controls and cancellation. Time derives from frame timestamps at 30×, so a slow frame cannot skip gas consumption. The water illustration supplies temperature and any supported bands independently of 3D. Changing season does not change ideal gas behavior.

DiveProfile.compile accepts 3–512 increasing time and depth pairs, 0–240 elapsed minutes from zero, minimum spacing 0.000001 min, feet or metres to 40 m, starting and ending at the surface. Fresh water, one 21–40% oxygen mix and one absolute station pressure of 0.65–1.1 bar apply throughout. These are software input ranges. They establish no exposure clearance. One to twelve example divers carry starting gauge pressure in bar and either cylinder water litres or rated cubic feet at rated gauge psi. The latter uses a linear free-gas approximation at one atmosphere. Accept ambient litres or cubic feet per minute, or pressure SAC in bar/min with source cylinder and reference pressure. The derived breathing volume must be 1–150 L/min. Unsupported inputs throw. No inference from tank names.

The returned at(min) reports metres, ambient and dry oxygen pressure, equivalent litres used, pressure remaining relative to the original surface and any shortage in equivalent litres. No underwater gauge correction, heat transfer, reserve judgment or real-gas compressibility model. The public dialog accepts only closed examples. It never reads an invitation, draft duration or personal equipment. Outing remains authoritative for wire compatibility. JB-022 and JB-B6-5 still apply.

## Beta 8.2 · Understand the gauges

A guide wants to show why two divers breathing at the same rate can return with different gauge readings. A guest still needs a single link and a clear description of the outing.

| Need | Outcome | Acceptance |
| --- | --- | --- |
| JB-068 | Explain gas use, pressure and time on the same example. | Trace each leg and the surface result for two cylinder sizes. Both unit systems describe the same dive. Distinguish gas pressure at depth from the reading on a gauge. |
| JB-069 | Keep examples distinct from the group’s dive. | Opening, changing or losing an example cannot alter a proposal, permission to share, link, guest view or rehearsal. Keep personal time limits and reserve judgments out. |
| JB-070 | Recover from a blocked unit change on a phone. | Keep the original quantities and units, identify the field and correction together, and permit conversion once corrected. |

The Pro dialog owns selections. It receives only an initial unit preference and has no save path. The pure gas module accepts a closed set of example choices. It computes five linear legs, each cylinder’s pressure change and dry oxygen partial pressure. Unit conversion happens on display. The research wrapper reuses the absolute pressure identity in one direction. No tissue model comes back into the site. The proposal still has independent depth and duration bounds. Neither supplies a timed profile.

JB-068 permits fixed worked examples in Pro. JB-B6-5 continues to exclude the experimental nitrogen solver and personal decision guidance from both packages. A comparison line illustrates subtraction. It cannot establish whether a reserve covers an emergency.

## Beta 8.1 · A guide’s place and a guest’s ascent

A guide wants to look up, answer a question and find the next line. A guest may hold the phone to point out the way back. On the illustrated dive the same guest should recognize a brief pause before the group surfaces.

| ID | Need | Observable outcome |
| --- | --- | --- |
| JB-065 | Recover the correct passage in a private briefing. | Read a line, distinguish spoken text from actions, pause, rotate and resume in that passage. A different outing or script cannot inherit the bookmark. |
| JB-066 | Share a specific landmark without revealing the script. | Keep the selected occurrence of a place through handoff. Hide private cues and require explicit return. A newer invitation takes priority. |
| JB-067 | Recognize the illustrated safety stop on the return. | Both experiences show 15 ft for three minutes, permit an abbreviated viewing and continue to the surface. Water level changes move the stop. |

**Presenter.** The guide module supplies named cues. The app assembles a scenario. The optional presenter consumes a script, an in-memory owner reference, source, objective and validity check. The full written briefing remains available if presentation fails to load. The presenter retains one local place. It restores the scroll position at unchanged geometry and the visible passage after reflow. A new script, lake setting or outing invalidates that place. A group view renders only site text and a map. The atlas reports the selected index because the return may revisit the same feature. No storage or sharing format change is needed.

**Stop.** Site finds the return crossing by bisection against the active pool elevation in feet. Follow advances the route cursor and a separate elapsed duration. Keeping the original path preserves tangents, direction, terrain clearance and the distance profile. The model spends 180 seconds at the crossing, consuming six seconds of playback at 30×. Only camera travel is capped on slow frames. The stop clock uses active elapsed time and the display updates on the next rendered frame. Seeking resets the hold. Adventure places its eye at the same crossing and advances by explicit time jump. Route and clock never write proposal or computer values.

## Beta 8 · Pro planning

A guide opens the example or an invitation, works through a different proposal, and prepares to speak. The guest sees the proposal selected when the guide made the link. The guide can return to that copy after experimenting.

| ID | Guide need | Observable outcome |
| --- | --- | --- |
| JB-061 | Understand the proposed limits and the site while editing. | Vary depth and duration independently. Missing bounds or invalid inputs remove the old graphic. Switching units preserves original values. Late terrain keeps the selected place. |
| JB-062 | Record each diver’s equipment and rate assumptions privately. | Each rate keeps its own units. Pressure rates identify their original cylinder or an unknown source until cleared. Reset requires confirmation and preserves the briefing. |
| JB-063 | Know which dive I am about to describe. | Identify the group by date, meeting and objective. Repeatedly select either rehearsal and get the requested values every time. |
| JB-064 | Check the exact proposal a guest will receive. | Opt in, inspect the included fields, copy a single link and open it independently. The guest receives the snapshot without private prep or subsequent edits. |

### Ownership and failure behavior

The app owns the editable profile and uses Outing for source quantities, comparisons, conversion and link fields. The optional planner module reads the profile and unit system to draw two scaled bounds. Only the compact converted label rounds for space. There is no assumed path between bounds. The text inputs, comparison and rehearsal remain usable if the module fails to load. The site supplies elevation. A historical copy with different elevation stays identifiable until explicitly reset.

Equipment rows live only in the current document. Each captures its own unit and cylinder label. A different cylinder triggers a review message for pressure rates. Free text supplies no capacity, working pressure or gas budget. JB-075 adds explicit model examples for private replay. These rows never enter Outing or the presenter. The session owns the active outing and rehearsal source. Explicit rehearsal actions select a source before opening the script. Preview selects a new group copy. A later change to the proposal or meeting clears inclusion. Editing private notes leaves that choice alone.

The existing place tour returns a repaint function. Retaining it across terrain arrival keeps the selected stop and focus. Changes to objective rebuild the tour. See the [Pro checks](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta8/QA_PLAN.md).

## Beta 7 · Discoveries in changing water

A guest follows two guides down, spots a wheel and turns to see what a second light picked out on the way home. Later the guest compares seasons or follows the pair from the map. The invitation and the guest’s briefing stay intact. A person using text or reduced motion gets the same discovery and can take their time.

| ID | Guest need | Acceptance |
| --- | --- | --- |
| JB-L1 | Compare how the water might feel and look at different depths and times of year. | Compare seasons at one location, check units and layer ranges, then return to the original outing. |
| JB-L2 | Notice a buddy’s discovery on the return and distinguish it from the wreck. | Follow a second light across the guest’s beam, turn, go back and repeat with motion off. |
| JB-L3 | Recognize the same two guides and tell their actions and equipment apart from the guest’s. | Match actual diver art and signals across the log, map, story and Follow. Check scale, three light sources and the silent guest’s hand. |
| JB-L4 | Recognize the time of the outing from arrival through surfacing. | Compare day and night, including delayed artwork, the return line and the sky over the V. |

The [water model](../src/conditions.js) takes camera depth in feet and a zero-based calendar month. It returns illustrative temperatures, ordered depth bands and display properties. Band endpoints use the same temperature curve as the compass. A band changes tint gradually and gaps hold the preceding transition. This avoids implying an extra thermocline between separated layers. The [guide](../src/app.js) owns preview selection and units. The [camera](../src/lens.js) and [map](../src/world.js) consume the same model. These local choices never edit a link, a plan or the terrain.

The [sprite module](../src/pixels.js) owns the waiting poses, glove anchors and current kick frames. It projects the illustrated lamp bezels into the scene and the [lake](../src/lake.js) supplies depth-tested light cones. The guide beams illustrate direction. The guest and the return cue also paint spots in the Adventure terrain shader. The full moon holds a world direction chosen for the return shot. It is scenic art. The compass still uses the actual camera.

## Beta 6 · operating model at that milestone

The guest opens the professional’s message, checks the meeting, gets directions, meets the buddies and reads the plan before the outing. The guide edits and rehearses privately, then turns the screen around for a map. An independent visitor opens the original example. This revision supersedes earlier menu and editable guest proposals below. The prior selection, copy, privacy and recovery protections remain.

| ID | Required outcome | Acceptance |
| --- | --- | --- |
| JB-B6-1 | Guests can review the sent information without editing it. | Open a metric proposal, edit a separate draft, reread Plan and check pickup, parking, pass and QR choices. |
| JB-B6-2 | A timed invitation preserves one unambiguous local meeting time. | Round-trip Denver time, reject gap and fold, preserve untimed bytes and compare night with day. |
| JB-B6-3 | A presenter can show a location without revealing private prompts. | Interrupt a map, cover the screen, return to the same cue. Withhold conflicted limits on all new projections. |
| JB-B6-4 | Guests can examine the cove at their own pace. | Identify landmarks, follow the pair, swim freely and check a distance in both unit systems. |
| JB-B6-5 | Keep experimental nitrogen results and operational judgments out of both guides. See JB-068 and JB-069 for worked examples. | Compare pressure and nitrogen fixtures independently and inspect both package inventories. |

### Contracts and decisions

One validated edition feeds guest displays. This avoids copying untrusted fields into forms. Untimed v1 stays byte-compatible. Timed v2 adds a reserved buddy slot and HH:MM to the existing checksummed array. Fragments are readable, forgeable and can remain in history. The site strips them after opening and holds a clean guest link in memory for the Home action. A browser reload opens the example. Pro is a menu, with no authentication. Anyone can open it on the same unlocked device.

Juniper supplies local data and route copy. DiveGuide renders the itinerary and the spoken script. The personal worksheet owns notes. Group projection uses selected route copy and atlas only. The static example includes the public guide code. Guest links with omitted values keep those fields open. The pressure conflict check runs before presenting limits. Map controls work independently of a proposal. DiveWorld uses camera rays, local feet and the selected bed layer. The direct 3D segment ignores intervening obstacles. The camera and buddy track use separate headings and depth sources. Scene time uses approximate solar elevation and a stylized full moon, without a lunar ephemeris.

A second location needs its own site identity, clock, goals, terrain, access and art. Current links are Juniper-only. Before any shared routing, reject site mismatches and prove a second fixture against the hosted site. Prefer a new wire version over reinterpreting old links. [Replay checks](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta6/QA_PLAN.md).

Development design · 14 December 2026. Public product material only. No operational or release approval.

## Concept of operations

A first-time visitor usually has an invitation from a dive professional. At home they should get a first glimpse of the upturned wheels, recognize the inlet and have a question for their guide. At the lake the guide can pause a rehearsal, pull back to show the entire setting and return to the same moment. Someone who came for a different dive can plan it independently. The guide can still give an honest debrief if nobody saw the truck.

The owner chose the guided visit first, equal access to exploration and planning, a personal welcome before details are settled, the entire outing from arrival to debrief, crystal-clear water on demand, and seamless changes of perspective. The following design choices are proposals to test against that vision. The original site (9f97cca) supplies use cases and field observations. The temporary checkpoint (141ddd5) supplies failure cases. Neither defines the final user interface.

### Scenarios and acceptance exercises

Use fictional groups. Each exercise is a proposed acceptance test. A browser replay alone cannot pass a human exercise.

| ID | Actor, setting and task | Observable end state |
| --- | --- | --- |
| S1 | A guide sends a link before the dive. The meeting changes or the guide calls it off by message. | A guest opens the original details in one tap. A second link opens independently. The guide handles any change directly. |
| S2 | A guest opens that invitation on a phone before the trip. Another visitor arrives without a link. | Each can find something they want to see, point out the inlet and share a question without filling in a planner. Only the invited guest sees a group edition. |
| S3 | During the briefing a guest asks where the truck is relative to shore. | The guide pauses the swim, changes perspective and water clarity, points out the objective and resumes the exact moment. A guest can distinguish the illustrative swim from the outing. |
| S4 | Two buddies prepare an alternative, switching units and comparing it to the invitation. | Their edits survive changes of view and arrival of a new edition. Both can identify the group's unedited values. |
| S5 | The leader has no sweep, changes the objective and comes back early. Repeat with a cancellation. | Read all briefing sections aloud. No missing role, animal sighting, equipment, computed limit or completed dive is invented. The group explains what actually changed. |
| S6 | A guest opens a link before losing reception. A second guest loses 3D while typing. | The first identifies the outing date and how to check for changes. The second retains their text and can finish the worksheet. A cold offline visit without any copy is outside scope. |
| S7 | A local diver disputes the scale of a wreck depiction. A reviewer challenges a calculation. | Trace each claim to evidence, datum, method and tolerance or withhold that result. A model discrepancy alone cannot disprove a field observation. |

### How the guide uses the site

A guide can send a welcome before settling the details. Guests see the outing date, meeting and any greeting before they meet Bubbles. A guest can find the V and explore the route, with or without a proposal. Visitors without an invitation can see the original dive as an example.

Only the professional decides what to share. The guest’s private draft and the guide’s unfinished form survive a new incoming link. Guide cards cover private work until the presenter returns. Messages stay the source of later changes.

## Requirements and verification

Stable IDs. A change to a requirement reopens its linked checks and any dependent checks. Keep the ID and revision reason when replacing or retiring a row. Evidence status belongs in [verification](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/docs/VERIFICATION.md). Every V number denotes the acceptance check in that row.

| Requirement | Source | Single outcome | Owner | Verification |
| --- | --- | --- | --- | --- |
| JB-001 | S1 | A host can invite guests before a profile exists. | Outing | V01 Open a welcome with no numbers and find no assumed profile. |
| JB-002 | S1, S6 | Retired in 5.1. Guides handle changes directly. Previous checks distinguished revisions by code, status and issue time. | Outing | V02 retained in 21bbb15. See JB-054 and JB-055 for successors. |
| JB-003 | S1 | A historical cancellation must never become an active invitation. Creation retired with JB-002. | Outing | V03 Open a Beta 5 cancellation. Verify the date and absence of meeting, profile and codes. See JB-055. |
| JB-004 | S1, S4 | A received invitation cannot silently replace personal work. | Editor | V04 Open a second link mid-edit. Compare the draft and the unfinished form. |
| JB-005 | S1 | Sharing includes only information the sender elected to share. | Outing | V05 Put unique markers in private and optional fields. Compare preview, link and recipient. |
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
| JB-018 | S6 | Group details already in memory remain readable during a connection interruption. | Outing | JB-L5 Block requests after arrival and reopen details. Cold starts need connectivity. |
| JB-019 | S2, S6 | A general notice appears once per load. | Guide | V19 Dismiss and navigate. A specific failure must still reach the user. |
| JB-020 | S2, S6 | Core tasks work without dragging or relying on motion. | Guide | V20 Operate by keyboard, enlarged text, reduced motion and physical phone in sunlight. |
| JB-021 | S7 | Spatial claims can be traced to independent evidence. | Site | V21 Study chart editions, horizontal and vertical datums, control points, water reference and scale with a local reviewer. |
| JB-022 | S5, S7 | Every operational calculation has a validated domain. | Review | V22 Qualified independent reviewers must set methods, exclusions, tolerances and reference examples before use. |
| JB-023 | S5, S7 | Each operational spoken claim has current support. | Review | V23 Check every dependency against current local, diving and training evidence. Repeat with one input missing. |
| JB-024 | S6 | People learn about possible loss before discarding their work. | Editor | V24 Cancel a destructive change. Verify the draft survives. Check the browser exit warning where supported. |
| JB-025 | S3, S7 | A guest can distinguish the surveyed relief from a reconstruction at different water levels. | Site | V25 Compare unchanged sample elevations, fitted footprint, shoreline movement and exact recovery after reset. |
| JB-026 | S2, S3 | A visitor can choose a legible page palette independently of the depicted conditions. | Guide | V26 Compare invitation, cancellation, guide and draft contrast in both palettes. Check that switching leaves the view and values alone. |
| JB-027 | S1, S5 | Each outgoing action belongs to the preview the sender chose. | Outing | V27 Interleave edits, navigation, failures and retries. Decode the selection and destination. See JB-056. |
| JB-028 | S4, S6 | Keep unfinished work in the same tab through delayed startup and changes of view. | Editor | V28 and JB-L5 compare original units, notes, checklist, rehearsal, and Home before and after interruption. |
| JB-029 | S1, S5 | Guests can distinguish a group briefing from a private rehearsal. | Brief | V29 Compare a preview, a received link, a legacy notice and a separate rehearsal. |
| JB-030 | S2, S3, S7 | Guests can recognize the fixed approach landmarks relative to the changing inlet. | Site | V30 Compare rendered road and apron against independent controls, verify shoreline tracking through the display range and inject a displaced lot. |
| JB-031 | S2, S3 | A visitor can tell which way north lies and recover a north-up overview without losing their place. | Scene | V31 Orbit, reset by touch and keyboard, compare projected landmarks, camera image, waterline, draft and paused cursor. |
| JB-032 | S2, S3 | Visitors can recognize the approach and underwater landmarks amid the illustrated scenery. | Scene | V32 Check occupied space and scale in world feet, compare shore and rock garden with the previous preview and ask guests to locate the landmarks. |
| JB-033 | S2, S3 | Visitors can inspect the site goal and profile without distracting water effects or motion. | Scene | V33 Check submerged and above-water boundaries, suppressed and enabled motion, and return to the same clear wreck view on a narrow screen. |
| JB-036 | S2, S3 | A guest can recognize and discuss subjects even when a picture or the scene fails. | Guide | V36 Check seven subjects, five discoveries, legible alternatives, framing at two paused positions and return to the unchanged swim. |
| JB-037 | S2, S3 | Guests control the pace of site stories and can interrupt them to inspect the cove. | Guide | V37 Check manual reading, opt-in pacing, interruption, restart, end and keyboard return. |
| JB-038 | S1, S5 | A guide can present the selected rehearsal without disclosing private work on completion or interruption. | Brief | V38 Compare both sources, five scenarios, end, cancellation and incoming changes. Keep incoming details private until deliberate return. |
| JB-039 | S2, S3 | Guests can enjoy a personal recollection or choose a plain tour without losing their place. | Guide | V39 Check all seven stops, optional story, art loss, keyboard controls, motion and legibility. |
| JB-040 | S1, S5 | Guests can distinguish a storyteller from their host, the outing status and the professional briefing. | Guide | V40 Open a dated invitation and interrupt an active story with a cancellation. Repeat without styling and during startup. |
| JB-041 | S2, S6 | A guest can discover how a buddy made a new diver feel welcome, even without pictures or a connection in a saved guide. | Guide | V41 Read both voices, reveal the ending, reopen the log and find the buoy story. Check the phone viewport, keyboard and missing art. |
| JB-042 | S1, S5, S6 | Guests can tell what is happening and what remains undecided from each copy they receive. | Outing | V42 Expand an early invitation. Compare a cancellation on arrival with its outing details. Check for contradictions, missing facts and repeated instructions. |
| JB-043 | S2, S6 | A guest can enjoy two buddies reacting to one another at their own pace and follow the story with motion off or the illustration unavailable. | Guide | V43 Check the order and visible change of both expressions, still alternative, missing art, enlarged text, replay and interruption. |
| JB-044 | S2, S3 | Guests can recognize the two buddies in motion, pause and inspect them, and return to the same moment without changing their personal work. | Scene | V44 Compare the buddies’ gear, poses, shared cursor, alternate camera, interruption and plain fallback. |
| JB-047 | S4, S7 | A diver can compare their own pressure entries in either display unit without sharing derived results or implying gas adequacy. | Editor | V47 Exercise supported decimals, mixed units, incomplete and invalid inputs, replacement and sharing boundaries. |
| JB-046 | S2, S3, S6 | A guest can explore arrival, wildlife and the return at their own pace with or without a wreck sighting, then resume their original view. | Guide | V46 Compare the scenes, discovery choices, quiet and interrupted states and return in both layouts. |
| JB-045 | S2, S3, S6 | Guests can experience a diver’s recollection of fading light, recover a clear view and distinguish that memory from the route and today’s conditions. | Guide | V45 Compare shallow and deep scenes, vary the waterline, then take the separate illustration through twilight to darkness without changing the swim. |

## Architecture decisions

The [guest adventure](ADVENTURE.md) governs Beta 3. A separate scene script supports close-ups, direct entry and self-paced discovery. The sample trajectory still owns its chart and alternate views. Tying story actions to that timeline exposed replay controls and forced dialogue to follow an unrelated clock. Both cameras borrow the same renderer, survey and objects. The optional wreck hunt keeps its own controls.

A compact, versioned invitation carries one date, optional meeting details, optional host and welcome, objective, units, original quantities and optional buddy. Changing the meeting or date clears sharing choices. The original public guide profile belongs to the example only. The QR canvas is built locally. The preview names the fields before sharing.

- **Site and tour.** A local terrain model and a single normalized rehearsal timeline supply the position, illustrated profile and camera targets. Graphics consume these values. No distance, bearing, depth limit, gas prediction or observation comes back from pixels or scene coordinates. First-person and overview share the cursor. A separate video would lose that relationship.
- **Guide and scene.** The text guide, native form and opening limitations precede optional WebGL. Use the existing Three.js r128 and matching orbit controls locally for continuity. The cost is bundle size and ongoing dependency review. The fallback needs neither a network nor a working GPU.
- **Reading.** A field page names a tour camera, an original illustration and a complete caption. Some include a clue or external source. An illustration can represent a past observation without placing a permanent buoy in the lake. The timer advances readings only. The application pauses the swim before focusing a stop. The scene sets aside the pair and position ring while inspecting a page, preserving the visitor’s layer choices.
- **Storyteller.** Each existing site stop carries an extra first-person passage after the icon. The application selects a voice for this page after processing the initial link. A cancellation overrides that preference and closes the log. Explicit hidden attributes protect both startup and missing styles. The first-person account is static, independent of the sender and of all worksheet data. The scene has no character dependency. The optional [sprite](../assets/bubbles.webp) matches Bubbles’ four 128 × 172 greeting frames in the [adventure](ADVENTURE.md). CSS supplies brief gestures only when motion is allowed.
- **Buddy stories.** Independent entries let guests reveal a punchline, read the buoy memory or try the daylight slider. Closing the log collapses the entries. The [illustration](../assets/buddies.webp) loads with the hosted guide. Speaker names and text stand on their own. Review [guest wording](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/docs/VOICE.md) separately from the map and briefing.
- **Expressions.** The log background supplies Pip, the crayfish and scenery. A separate layer uses the approved diver frames. The blink and laugh reuse mask pixels with short CSS animations when motion is enabled. The log remains readable without the layers.
- **Scenic visit.** The dialog borrows the canvas and render loop, with its own camera and clear daylight. Show wildlife and the model here even if hidden in the map. Freeze the ordinary cursor. The visit uses scenic cuts and short glides between selected views. It supplies no measured path from road to water. A preference for reduced motion skips glides. Local audio starts on request and disconnects on exit, page hiding or another invitation. No sound, graphics or story dependency is needed to keep a plan. An unavailable scene or character module removes the trip action.
- **Buddy camera.** The map uses the same lit profile poses as Adventure. Follow looks past the two cylinders and uses the eight rear kick frames. Normal rendering uses depth-tested textures. A projected canvas fallback handles local image restrictions with approximate occlusion. Returning from Follow restores map framing at the same viewport size. Plain swimmers remain available if the character module or sheet fails.
- **Daylight.** For underwater daytime Lake water, depth in feet is lake elevation minus the 4,800-foot origin minus camera Y. Apply a display brightness multiplier to the whole canvas, including terrain, equipment and haze. Keep controls outside that filter. The artistic curve is the remaining fraction to 60 feet, clamped to zero through one and raised to 1.25. That gives about 18% at 45 feet and black at 60 in the memory study. Follow floors brightness at 68% to retain the lit team. Adventure and Free swim use the separate water model. It interprets a recollection. It measures neither visibility distance nor the ability to read an instrument. The log slider uses its own depth input and the same curve for a separate illustration. It cannot move the swim, change a plan or award training credit.
- **Invitation text.** Arrival shows the date and any sender, meeting and greeting. The guide’s latest message carries changes. Expand the proposal to see values. A historical cancellation omits the ordinary swim notice and any meeting instructions.
- **Presenting.** The rehearsal supplies a short opening and ordered prompts to both the written script and the presentation. The private worksheet, proposed figures, host message and validation errors are excluded from the cards. A dated group heading distinguishes the edition from an independent personal rehearsal. End, Escape or a new fragment covers the briefing. The last incoming fragment waits in memory until private review. A guide still controls actual screen sharing.
- **Outing.** Static links are forwardable and cannot prove authorship. A live service would require accounts and retention decisions. The professional already has a channel for changes. Keep that responsibility there.
- **Editor.** A personal draft is separate from a received edition. Keep entered quantities with their original units. Only explicit edits change them. Share from an allowlist and preview the actual output. Private notes stay in memory.
- **Brief.** Compose a rehearsal from the selected facts. Separate questions for the guide from words to say. Unknown facts stay open. No approval state can be set by an invitation. Actual outcomes require the team. Operational calculators, directions, emergency procedures and training claims have a separate release gate.
- **Review.** Track restoration by capability in [the roadmap](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/ROADMAP.md). Replacing a containment rule requires a directly demonstrated enduring protection and review of its callers. Review changed spoken and exported text as carefully as the screen.

## Component boundaries

The deployment target remains a static GitHub Pages subpath with local assets and a raw folder for development. Native module loading is incremental. The core retains classic script compatibility. The graphics modules register factories on the browser global object so the same source runs from file origins that reject module loading. This costs namespace isolation. Keep those dependencies confined to the renderer and the composition root.

| Unit | Receives | Owns and returns | Consumers |
| --- | --- | --- | --- |
| [Outing](../src/outing.js) | Text, unit pairs, selected public fields or a fragment | Validation, conversions, encoding, legacy reading and descriptions | Personal plan, preview, guest and briefing |
| [Session](../src/session.js) | Validated edition, source, explicit rehearsal selection and copy callback | Per-document active snapshot, separate group and personal scenarios, one pending write and its result | Composer, invitation, briefing and link sharing |
| [Application](../src/app.js) | DOM events, optional fragment, user choices | Private draft, received edition, composer, playback, theme and failure UI | Guide, briefing, link copying, optional scene |
| [Field guide](../src/field.js) | Existing stop positions, page turns and interruptions | Selected reading, timer, local [illustrations](../assets/field.svg) and reveal text | Explore and camera focus, independent of the draft |
| [Site](../src/site.js) | Normalized progress, visual level or illustrated depth in feet | Stop content, camera trajectory, chapters and display brightness | Text guide, profile and scene |
| [Scenic visit](../src/journey.js) | User gestures, current waterline, terrain and landmark coordinates in local feet | Runs a temporary sequence and optional filtered sound, returns control on exit or interruption | Explore, scene and V46 |
| [Swimmers](../src/crew.js) | Three.js, sample progress, position and forward vector, observer mode and local water height in feet | Uses shared profile and kick frames, registers lamps and returns a submerged lens position | Scene and geometry checks |
| [Grid](../src/grid.js), [basin](../src/basin.js) and [terrain](../src/terrain.js) | Survey payload and proposed wreck center | Checked elevation samples, optional modeled bed and triangle heights | Lake, scenery, vehicle seating and tests |
| [Geography](../src/geography.js) and [shore](../src/shore.js) | Aerial traces, survey, visual level and named stop keys | Fixed reference points, shoreline crossing, geographic north, curved road and footpaths | Tour cameras, compass, scenery and tests |
| [Lake](../src/lake.js), [wreck](../src/wreck.js), [scenery](../src/scenery.js) and [habitat](../src/habitat.js) | Geometry, visual level, eye height, common lighting and motion time | Meshes, illustration and visibility of underwater effects | [Scene](../src/scene.js) and regression tests |
| Scene | Camera, cursor, level, layer flags, pause and loss callbacks | Rendering, framing and projected labels | UI requests a view and receives no planning quantities |

The page owns the optional module manifest. Over HTTP the browser imports these modules in parallel after loading Three and OrbitControls. Local files load the same factories with script tags. A missing grid must never select a fictitious replacement site. Without graphics, preserve the written stops and worksheet. If core scripts never start, preserve native notes. On delayed startup, keep the active notes field available.

### Edition and draft boundaries

**Selection.** A successful host preview selects an immutable group copy. Editing leaves it selected. An accepted guest copy selects that edition, and a separate rehearsal requires an explicit choice. The initial invitation fills no private values. Replacing a personal plan with an invitation proposal or a file needs confirmation. The composer can resume after accepting a different copy. Clear form resets the composer and clears its own preview after confirmation. It preserves a received invitation. Group scenario and team choices survive an unchanged reissue and reset on changed details. Personal rehearsal settings stay separate. The three private note fields are shared by the person across rehearsals in this document. They never enter an invitation.

**Identity.** JB-002’s ID and issue clock retired in 5.1. The sender controls the message thread. Each URL selects one complete snapshot. An ordinary site release keeps existing formats readable.

**Copy.** One action at a time per document. When Web Locks is available, a nonqueuing same-origin lock also excludes another tab. Recheck preview ownership on grant and settlement. An earlier write can finish after the sender leaves. Keep manual selection and identifying feedback in the initiating preview. Never promise the clipboard still contains that result. Other applications, older builds and browsers without Web Locks can write independently.

**Quantities.** On a display change keep the source decimal and unit. Converted length uses up to six places in feet or seven in meters. Pressure uses up to six in psi or eight in bar. Re-entering the same projection in its field retains the source pair. A wider converted value typed from scratch is accepted only when a supported source pair renders back to exactly that string. Show the stored pair alongside converted numbers in the proposal. This is representation precision only. The existing pressure ordering check is not operational validation.

**Personal comparison.** Outing.comparePressures consumes the source pairs and display system after each edit, redraw and reset. It returns blank field names, an invalid flag, the unit and up to two labeled differences. Require three valid ordered pressures and no other invalid entries. The private panel shows the gaps. The proposal summary and rehearsal reuse the missing field names. Derive both differences again on every redraw. Never store them in the profile or infer a pressure target, gas volume, time, altitude limit or readiness.

Each accepted decimal becomes integer millionths in its entered unit. Express both operands using the same fixed psi-to-bar factor as the conversion display, 6894757293168 / 100000000000000. Subtract first, then divide into the selected unit. Show positive differences below one hundredth as less than 0.01. Round other differences to the nearest hundredth with exact ties upward. This is display precision for the stored factor. The reference values in [NIST SP 811, Appendix B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8) give 6,894.757 Pa per psi and 100,000 Pa per bar. The reference test allows for the shorter printed factor and a half hundredth of the displayed unit. Compare pressure order using the same integer representation. Historical jb1 and jb2 decoding alone retains the original floating comparison. Display a historical conflict and block copying it into a draft. New proposals use the same exact order as private inputs.

**Recovery.** Retain private work in memory through view changes. Keep any native note through late startup and guard Home while work or a clipboard operation is outstanding. Browser exit warnings are best effort. Closing or reloading can discard the work. A guest returns through the original message.

## Visual direction

Start with the original navy and cyan identity. Bright cyan identifies the selected workspace or primary action. Orange marks landmarks and the moving point. Playback follows the primary action palette. The alternative uses paper, deep green and natural shore colors for readers who prefer a field guide in daylight. Both share the same artwork and geometry. Changing palette must never turn on a dive light. The opening window carries the general limitations once. Specific errors and changed outing status remain visible when relevant.

The [terrain record](TERRAIN.md) documents the survey, coordinate system, local observations and limits of the reconstruction. Neither a known position in the model nor its displayed depth qualifies as a field fix.

### JB-048 · Compare two proposals (S4)

Before adopting a group proposal, a guest can compare objectives and all seven entries without replacing either copy. The editor passes the active edition, editable values and display system to `Outing.proposals`. Each cell preserves the entered text and unit. Approximate conversions never imply agreement. A draft issue suppresses its numeric comparison. A replacement refreshes both columns and a cancellation clears them. No new data enters links or guide cards. See V48.

### JB-049 · Return and reflection (S5, S6)

A guide can ask the group to explain a changed plan and rehearse an early return with or without a sweep. Cards and script share prompts. Personal notes stay labeled across outings. Use an external logbook for individual records. The guest adventure ends back at the V. Only the guide rehearsal includes optional return and post-dive questions.

**JB-L5 · One link.** Guests and guides complete the whole visit without transferring files. The only shareable outing is the existing invitation link. MySSI codes stay on screen. Beta 7.1 retires standalone HTML, draft import and export, and text downloads. It introduces no replacement storage or server. See [acceptance](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta71/QA_PLAN.md).

**JB-L6 · Continuous scenery.** A guest opening the map or returning to an overview sees continuous land and water across the frame and can distinguish the road from the shore. Keep the cove, landmarks and dive measurements registered. The surrounding terrain uses the same survey at lower resolution. See [geometry and imagery](TERRAIN.md).

**JB-L7 · Find the restroom.** A guest can locate the restroom relative to parking and return to the meeting point even when both places cannot fit on screen. Keep the land stops separate from swim destinations. The west bend is the seventh named place (#place-6). The existing bounds for sharing a custom camera still apply. Only the named place can be shared that far west.

### Historical JB-050 · Superseded by JB-054 (S1, S6)

This iteration of JB-050 covered a guest opening a single message. Only the guide needs creation controls. The app removes the fragment on arrival. Reopening after refresh requires the original message. Former file transport retired in Beta 5 along with the independent file portion of JB-018. The guest requested one tap and no file exchange. See JB-054–057.

Beta 5 retires invitation files and the readable invitation export. They required an extra handoff and let stale copies travel separately. See JB-G14.

### JB-051 · Read and rehearse on shore (S3, S5, S6)

A guide can enlarge the prompts without losing the current card or exposing private work. The reading size belongs to this page only. Testers can give a first-time guest just the first page of the [shore exercise](shore.html) and record the guest’s first interpretation before prompting. Browser layout checks support a physical trial. V51 cannot supply human acceptance.

**Copy visibility · JB-027 and JB-056.** See JB-056, V27 and JB-G14. A guest must never inherit manual copy selection or organizer feedback.

### JB-052 · Isolate delivery and rehearse interruption (S1, S6)

A maintainer can reproduce an exact application inventory, detect stale files, and show an interruption notice without asserting an outing status. The local staging tool takes a fresh external folder, emits allowlisted static files, licenses, a separate holding page and a SHA-256 manifest. Check mode compares all names and bytes against current sources, without writes. A failed preparation is disposable. V52 tests the nested path with local interception. See [release rehearsal](RELEASE.md).

### JB-053 · Recognize a test visit (S1, S6)

A guest can distinguish a rehearsal from an actual outing even on cancellation or in a saved copy. The original local tester feedback export was retired in Beta 3. The organizer collects feedback separately. Guide coaching prompts remain. See V53.

See [the guided visit](ADVENTURE.md) for the next guest experience and acceptance criteria.


## Beta 5 · Explore and rehearse

- **JB-G13** A guest can compare the shoreline at different elevations. A guide can show places relevant to the selected objective without transferring personal work. The [atlas](../src/atlas.js) samples terrain in local feet, projects with the same north correction as the compass and offers fixed examples. The visual elevation stays local. The plan and the cards select independent sequences. The rehearsal starts on the target by place name even when a landmark repeats. On interruption clear the card, map and source before reviewing only the newest link privately.
- **JB-G14** One URL opens the guest experience. Settings → Pro owns creation, preview and clipboard fallback. No private notes, camera course or editable local state travels in the URL. See JB-054–057.
- **JB-G15** A swimmer can surface, descend, see their position and recover to the V. The [lens](../src/lens.js) pauses controls while the map is open. The marker uses the camera position, yaw and horizontal field of view. The wedge illustrates direction on a flat map, without terrain occlusion. Optional companions use the existing swim cels. The starting surprise rotates by calendar quarter. The four close-ups move the camera only. The school reacts to a passing swimmer when motion is enabled.

## Beta 5.1 · One message

| ID | Scenario | Promise | Implementation | Acceptance |
| --- | --- | --- | --- | --- |
| JB-054 | S1, S6 | The guest can open the exact shared details in one tap after ordinary releases. | Outing, Pro composer | V54 and JB-G14. Tap the complete link in a fresh context. Compare two independent messages. Replaces JB-002 tracking. |
| JB-055 | S1, S2 | An unavailable invitation opens a clearly identified example. | Outing decoder and arrival | V55. Try missing fields, unsupported formats and damaged input after an active link. Keep JB-003 notices separate. |
| JB-056 | S1, S4 | Only the originating preview may offer a failed copy for manual selection. | Session, Pro preview | V56 and V27. Delay grant, success and failure. Switch audiences, attempt a second copy and retry. |
| JB-057 | S2, S4 | The original example is available independently of group and personal proposals. | Plan, Briefing and codes | V57. Check seven fields against 9f97cca, then open a link without identity. No example values or buddy may transfer. |
| JB-058 | S2 | Bubbles keeps both thigh pockets throughout the kick. | [Pixel animation](../src/pixels.js) | V58. Check both sides across all eight frames and the seam. Compare motion and stills in Adventure and Free Swim. |
| JB-059 | S2 | A guest can inspect a place or story and return to the list and item they chose. Changing the view or taking another measurement keeps the subject and result intelligible. | Explore, field guide, scene and ruler | [Cove guide replay](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta73/QA_PLAN.md) |
| JB-060 | S1, S2 | A guest can distinguish the meeting from optional stops, revisit the proposed dive and find the current codes without changing the invitation or losing their place while the map loads. | Guest Plan and pocket atlas | [Guest replay](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta73/QA_PLAN.md) |

The fragment begins with `#invite=1.`, then an unpadded Base64URL encoding of a UTF-8 JSON tuple, a period and a base-36 FNV-1a checksum of the encoded body. The tuple stores date, meeting, host, welcome, objective, unit system, profile and optionally [first name, last name, member ID, email]. Compression here means omitting repeated field names. A 4,800-character limit bounds input. Checksum, canonical re-encoding and field validation catch corruption. The link offers neither secrecy nor proof of sender. A client key would be public and rotating it on deployment would break working links.

A fragment avoids sending the payload to the static host. A missing fragment looks like an ordinary visit. Label the original public example wherever it is shown. Require explicit confirmation to bring a proposal into the private draft. The illustrative route, elevation control and contact consent never derive from the example on invited visits. Retain the five original-format fixtures generated with 21bbb15 in [tests](../tests/retired-links.json).


## Beta 7.3 · Reading the site and the plan

The [workspace](../src/app.js) separates the guide page from the camera selection. Closing clears the panel, Back returns to the parent and Overview resets the camera. Hidden wildlife and wreck layers offer an explicit reveal at their stops. A shared landmark restores the same subject framing. [Measurement](../src/world.js) projects the last valid pair every frame, even if a subsequent tap misses the grid.

[Guest Plan](../src/guide.js) reads only the current edition or site example. Shortcuts focus sections without writing a URL fragment. The invitation still owns the fragment and the Pro editor owns the draft. A changed edition drops the previous map callback. [Atlas](../src/atlas.js) returns a repaint function capturing the current step, so survey arrival can repaint the map even without WebGL. The rest of the guest page and the display units stay in place. This changes neither the invitation format nor proposed limits.

## Beta 10 · From the pullout to the return

A guide inspects the cove before the group arrives. A guest opens a years-old message, explores the site and watches the buddies. On shore the speaker needs a line to read after losing their place. Anyone with the loaded page needs to find help without starting a rehearsal.

| Need | Design and trade-off | Acceptance |
| --- | --- | --- |
| JB-116 · Compare several measured legs and their reverses in either system. | Preserve JB-059 terrain picks in memory. Straight spans include rise. Compass correction applies only to measured courses. Changing terrain invalidates picks. | Compare known vectors, reverse, dry land, zero, keyboard and two successive pairs. Delete one or all. |
| JB-117 · Choose whether a measured depth replaces a personal limit. | Explicit Pro action with captured value. No automatic writes from the camera. | Cancel, accept, check timing removal and unchanged received values. |
| JB-118 · Follow a buddy’s exposure through a replay including stops. | Integrate the existing submerged track using shared gas and tissue functions. Keep guest proposals separate. | Seek both ways, pause, change lake height and units. Compare the hold with an independent calculation. |
| JB-119 · Discover the stories behind visible objects and terminology without requiring a precise tap. | Provide guide alternatives and scene hits. | Try touch, keyboard, hidden layer and fallback. |
| JB-120 · Recover the spoken briefing at a glance and rehearse through the return. | One script drives private and presentation views. Keep notes out of group visuals. | Exercise shore, dive, changed outcome, sweep and privacy cover. |
| JB-121 · Find local emergency resources without opening Pro. | Bundle dated public contact details, require user action for calls. | Check loaded page without network and compare destinations without placing calls. |
| JB-122 · Recognize an original shared plan without confusing it with a dated invitation. | Strict original fragment adapter beside JB-054. Preserve historical values, avoid guessing a date or authorizing edits. | Round-trip original units, identity, night and malformed links. Check interruption and private drafts. |
