# Juniper Breaks · Architecture

- **Scope** Plan 4a · One static site, a local comparison generator and isolated browser state.
- **Status** current
- **Basis** [release record](../RELEASE.md) and [prior architecture](../HISTORY.md#docs-architecture)
- **Format** 1

## Context

| Boundary | Dependencies | State ownership |
| --- | --- | --- |
| Class address or invitation → browser | [HTML and classic scripts](../../index.html), optional dynamic scene imports and local vendors | One document owns its editor, selected snapshot and presentation. The original message remains the recovery source. |
| Browser → recipient | Fragment URL or manual selection, optional buddy fields, map and call links | The organizer chooses the snapshot and sends it externally. Anyone with it can read or forward it. No server-side outing state. |
| Source → hosting | [Packaging](../../tools/stage.py), [tracked comparison](../../compare.html) and Pages configuration in the root | The author controls source and preview. A merge to main can publish. No runtime build service or private data dependency. |

## Components and interfaces

| Element | Responsibility | Inputs | Outputs | Failure behavior | Check |
| --- | --- | --- | --- | --- | --- |
| [Controller](../../src/app.js) and [preferences](../../src/preferences.js) | Entry, mode, errors and one editor | Address, form and gestures | Guest, Pro or map view | Bad invitation clears the guest selection and presents the example. A missing renderer leaves text. | JB-004, JB-017, JB-187 |
| [Codec](../../src/outing.js) and [session](../../src/session.js) | Validate fragment and isolate pending copies | Decimal strings with units, meeting, goal, optional swim and buddy | Frozen snapshot and versioned fragment | Damaged input is rejected. An overlapping local copy is refused. A failed current copy offers selection. | JB-005, JB-027, JB-056, JB-132 |
| [Local code reader](../../src/buddy.js) and [codec](../../src/outing.js) | Verify a consented buddy photo without upload | Image selection and local decoder | Supported fields after a byte check against the regenerated code | Changing or cancelling the selection invalidates stale work. A failed check blocks inclusion until manual correction, retry or opting out. | JB-193, JB-194 |
| [Guest guide](../../src/guide.js), [schedule](../../src/itinerary.js) and [atlas](../../src/atlas.js) | Render sections, proof and map | Example or validated snapshot and local units | Proposal, timeline, route and optional codes | Text can outlive a missing map. The schedule expands when compact labels would change order. Map preferences can still differ across devices. | JB-064, JB-110, JB-112 |
| [Planner](../../src/planner.js), [team](../../src/team.js) and [clearance](../../src/clearance.js) | Turn private equipment into checked results | Per-diver fill, capacity and rate, plan and optional stages | Field error or projected pressures | Missing or invalid checks prevent progression. The same surviving serial identifies the field, alert and result after deletion. | JB-062, JB-197–200 |
| [Presenter](../../src/presenter.js) | Keep voice, prompts and scoring separate | Checked plan or untouched example | Private pre/post cards and position | A different message clears the old presentation. Invalid input goes back to the form. | JB-111, JB-201–203 |
| [Adventure](../../src/adventure.js), [sound](../../src/sound.js), [crew](../../src/crew.js) and [scene](../../src/scene.js) | Story pace, cues, companion positions | Story beat, controls, audio choice | Story, motion and bookmark | Reduced motion and silent operation remain available. Sound storage errors are tolerated. | JB-149, JB-150, JB-171 |
| [Scene](../../src/scene.js), [terrain](../../src/terrain.js), [lake](../../src/lake.js) and [field](../../src/field.js) | Combine registered positions, estimated surfaces and seasonal views | Grid, datum, level, camera and season | Map, places, ruler and water | Missing graphics must leave the guide usable. Retain estimate boundaries. | JB-021, JB-025, JB-175 |
| [Lens](../../src/lens.js) and [instrument](../../src/instrument.js) | Move the swimmer and advance a separate exposure | Depth in metres and active elapsed seconds | Gauge, underwater warning or return | Release stops movement. A new swim creates a new instrument. | JB-163–169 |
| [Gas](../../src/gas.js), [profile](../../src/profile.js), [nitrogen](../../src/nitrogen.js) and [limits](../../src/limits.js) | Integrate each leg and assess projections | Station pressure, mix, depth, duration, tissues and equipment | Pressure, exposure and margins | Outside-domain results require explicit treatment. The private check catches exceptions. | JB-022, JB-109, JB-199–200 |
| [Comparison generator](../../tools/compare.cjs) and [staging](../../tools/stage.py) | Generate fixed synthetic examples and check inventory | Template, reviewed fixtures, allowlisted files | Root comparison, site, holding page and manifest | Reject foreign input, stale HTML, symlinks, unexpected paths or changed files. | JB-124, JB-135, JB-147, JB-151 |

### Source and state transitions

The ordinary address offers the example. Opening a current link validates a versioned fragment and attempts to remove it from the visible address. Save the original message. Refresh after removal can lose the invitation. Juniper Breaks home refuses reload during a pending copy or unsaved edit. Otherwise it attempts to restore the received fragment before reload. The map’s house button only restores the overview. Theme and display changes last for the document. Sound alone attempts to persist the on/off choice and two volume levels in `juniper-sound-1`.

The codec can represent an unscheduled v1 example. The current Pro writer requires a unique Denver minute, route, limits and private equipment before sharing a reviewed scheduled v2 or timed v3 snapshot. Early steps can privately encode and decode an incomplete section, including an empty profile. Decoder acceptance alone cannot demonstrate Pro validation. Seven tenths-of-minute durations and three micrometre depths make up a timed swim. Team rows and pass flags stay local. A buddy payload can contain a name, diver ID, email and optional Pro ID. The checksum detects damage. It supplies no identity or permission check.

An incoming invitation resets the presenter, prior proof and selection around the new guest view. The same document can still expose the previous editor when anyone re-enables Pro. A separate recipient gets only the message. No authentication or remote deletion is available. A manual copy belongs to the originating preview. A document can block overlapping writes but cannot retract an issued one. Participating pages request `juniper-copy` without queuing and hold the lock through settlement. Without Web Locks the current preview offers manual selection only. A busy tab offers retry. Closing the preview clears its selection. Only pending or explicitly earlier results can appear in the editor. External writers and tab destruction are outside this coordination. See [copy and privacy findings](VERIFICATION.md#findings-and-gaps).

### Following a worksheet result

The planner allocates a serial until reset. TeamPrep supplies that serial and its field error, while the optional name stays private. The controller pairs successful results with the same team read. The current row position locates a field only. A reusable alert sits beside that control, survives removal and clears on correction or confirmed reset.

Clearance still compares raw projections. The controller increases precision from a conservative tenth when needed to show a passing limit. If the displayed conversion is higher than the projection it gives the bound in source units. Pressure order uses integer ticks. On collision, the affected conversions expand to at most 20 decimal places. Editing a shorter value is a new entry. An unrelated invalid depth cannot suppress the pressure check. Timed proposals use the schedule’s maximum precision. The guest schedule keeps compact conversions only when distinct stages stay ordered. The briefing retains detailed stages. Ordinary untimed proposals retain compact conversions.

### Calculation boundaries

Use 0.3048 m/ft and 0.06894757293168 bar/psi. Absolute ambient pressure in bar is station plus 0.0980665 times freshwater depth in metres. Pressure thresholds are gauge values. Gas volume at one atmosphere divides ambient demand by 1.01325 bar. A rated cylinder uses rated free volume over rated pressure. A water-capacity cylinder uses litres divided by 1.01325. Confusing these conventions changes both pressures. See [numeric replay](VERIFICATION.md#numeric-replay).

The single Pro exposure begins at air equilibrium at 0.85 bar, with 16 nitrogen compartments, GF high 85%, 21–40% oxygen and maximum depth 18.288 m. An ordinary plan uses all minutes at maximum depth and turns halfway. An attached route uses the stage knots and turns at the fourth knot. Both budget from the proposed common starting pressure, even with a larger actual fill. Ideal gas demand omits delays, inflation and sharing. Timed checks use [exposure inspection](../../src/limits.js) for the analytical leg margin, with direct ascent sampled every 15 seconds from each leg start and at leg ends. This sampling leaves intervals between projections. A 10 m/min direct-ascent projection does not enforce a real leg speed. Free swim uses a separate fresh exposure, the projection default of 9 m/min and unrounded psi thresholds. A metric label can straddle either threshold. The return at 200 psi occurs underwater before painting the final sample. The timed Pro replay clock runs surface to surface, including the example stop. Scene movement alone cannot establish exposure time. Free swim uses 18 L/min on air with an AL80 at 3000 psi. Gas and time can advance while stationary. The comparison uses its own example history and sample clock. Keep [qualified review](CONSTRAINTS.md#constraints) separate from arithmetic agreement.

### Build boundary

The static assembly regenerates synthetic HTML, checks it against the tracked root page and adds a package-only `.nojekyll` marker. Production uses root Pages exclusions in `_config.yml` with the theme disabled. Preview bytes alone cannot establish live production delivery. See [release and rollback](../RELEASE.md) for the independent route, exclusion, warm reload and recovery checks. [Earlier component contracts](../HISTORY.md#docs-architecture-component-contracts) describe past alternatives and some retired flows.

## Decisions

| Decision ID | Choice | Alternatives | Tradeoff | Revisit when |
| --- | --- | --- | --- | --- |
| D1 | One self-contained link per outing | A mutable roster or saved alternative drafts | Independent delivery works without accounts. Old copies cannot be revoked. | A new supported writer, identity or revocation need arises. |
| D2 | One editor and a frozen guest proof | Live editable guest form or duplicate layouts | Proofreading reuses guest rendering. Text, units and optional inclusions must be compared at every handoff. | A renderer, unit choice, clipboard callback or optional field changes. |
| D3 | Keep the phone with the professional | Show the group cards and pass the screen around | Private evaluation cues stay off guest screens. A shared document still has no access boundary. | Device ownership or briefing use changes. |
| D4 | Separate illustrated swim, private exposure check and comparison | One shared exposure state across modes | An exploratory swim cannot change the proposed dive. Parameters must remain explicit per caller. | Projection, pressure source, exposure model or scope changes. |
| D5 | Track the public comparison and build a separate allowlisted package | Build dynamically on each visit | Static hosting needs no visitor runtime service. Two packaging paths require byte and route checks. | Source hosting or package inventory changes. |
| D6 | Keep row serials and coordinate precision across caller views | Renumber only the summary or increase every label to fixed precision | Serial gaps retain the same identity after deletion. Nearby limits need distinct text. Extra digits imply no new measurement accuracy. | Changes to units, team order, projection or timed format. |
| D7 | Use manual selection when cross-tab exclusion is unavailable | Write optimistically or queue a second invitation | One extra manual step avoids an older write replacing a newer link in cooperating tabs. | Clipboard permissions, browser lifecycle or new sharing surfaces. |
