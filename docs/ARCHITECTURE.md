# Juniper Breaks architecture · Plan 4

**JB-196–204.** [The controller](../src/app.js) keeps one step cursor. Section previews reuse the guest renderer with a temporary owner, preventing access to a previous buddy. Only Review freezes a complete encode/decode snapshot. Share checks the owner, current fields and link bytes again. The invitation session owns clipboard state. [Private cards](../src/presenter.js) own the two reading positions and reset on edits. Only aggregate provenance enters [About](../src/preferences.js).

[PlanLimits](../src/clearance.js) checks the source quantities before display rounding. Equipment stays local. For the ordinary envelope, load all 16 nitrogen compartments at maximum depth for the whole elapsed time, budget gas at that depth and turn halfway. This bounds demand at the cost of rejecting some viable shaped profiles. For an explicit swim, inspect every leg for tissue pressure violations, project direct ascent at knots and 15-second intervals and integrate gas to the scheduled turn and surface. Compare pressures before rounding. A successful pressure-order check alone once allowed a diver to consume reserve. Compare 10 and 12 L at 140/85/50 bar in [the regression](../tests/clearance.test.cjs). Settings cannot change source limits. Equipment and lab scenarios never enter the link.

**Plan 2 · JB-060, JB-112, JB-121, JB-136–137, JB-189–191.** The shell uses one QR renderer for the welcome site shortcut and return dialog. Only the built-in example uses the author’s professional field. See the Plan 3 extension below. The guest renderer places lake directions in the meeting card and uses the plan’s light condition for the Night tag. Its units switch reuses the Settings control and preference. Outing formats converted guest values to about two significant digits or whole units, whichever retains more precision. It adds pressure digits when needed to preserve order. The timed schedule uses the same label at maximum depth. The static final card opens emergency actions in the shell dialog, including on shore visits. Plan 1 at be7cd06 kept the parking link with passes and displayed contacts inline.

**Plan 3 · JB-162, JB-184, JB-190, JB-195.** Free swim borrows the live header because an external header is inert behind the cinema dialog. Restore it on every exit. The navigation height places the instruments. The lens suspends time while a dialog or Settings is open. A camera-relative shader cube shares the lake’s grain and light direction. This avoids remote panoramas, preserves the fog color and gives the above-water sun a matching direction through the ripples. The moon keeps its night path.

**S4–S5 · JB-064, JB-187, JB-192.** One inline editor supplies a validated, encoded and decoded invitation. The ordinary guest renderer reads that snapshot in the proposed units. Review lists the inclusion choices. Preview as guest opens the real Plan, with Edit plan and Share link outside the guest content. A separate template could drift from the page the recipient sees. The sharing dialog owns the copy operation. A late result stays with the organizer.

## Structure review

- **S2–S3 · JB-183–186.** The fixed-ratio welcome image and choices live in the shell. [Preferences](../src/preferences.js) owns the two switches, Pro state and About. Display changes ask the controller to redraw guest Plan, the guide, lake elevation, map and computer. Keep numeric inputs in their original scales. Explicit editor choices and unfinished entries keep their units. Use the same wet visibility for scene fog, terrain and pickup shaders. The override belongs to one Free swim lens. Clear water and Adventure bypass it.
- **S1, S4–S6 · JB-187.** One editable plan feeds the briefing. Only a validated organizer preview supplies a meeting clock there. Guest Plan reads an immutable snapshot or the example. Preview validates a fresh copy before enabling Copy. The session keeps the pending writer and suppresses organizer feedback on guest screens. The browser owns the tab lifetime. Disabling Pro hides work and preserves it in this tab.
- **S8 · JB-188.** The current writer still emits all three invitation variants below. Retire previous readers, saved camera input and staging redirects. The same allowlist builds both packages. The preview repository receives only reviewed site files.
- **Maintenance findings.** Keep root entry pages and styles, runtime modules in src, generated inputs and build logic in tools, runnable checks in tests and historical phone plans under tests/qa-browser/history. The settings extraction removes duplicated preference handlers. The main controller still spans navigation, invitation and scene lifecycles. Phone rules overlap in the large stylesheet. The browser suite still combines several generations of UI selectors. Extract an invitation controller and group tests by journey when changing those flows, retaining interruption, focus and delayed-copy cases. No new dependency.


**Explore 4 · S2–S3 · JB-178–182.** The guide orders place buttons separately from the permanent stop indices used by focus and camera shots. One manual reader owns title, slide position, illustration, Back and Next for wildlife, history and the buddies. This keeps scroll and focus behavior together without adding timed playback. Wreck hunt still uses the camera tour, with one pickup shot replacing the three prompts. The visibility canvas and text share a distance threshold independent of the 3D scene. Lake level still changes the shared elevation. Only the comparison atlas enhances the edge of the current shore.

**JB-173–177.** The welcome and swim shortcuts share the guest Plan action. The header retains the brand. Plan labels its example or active invitation. View options share an inset from the upper right of each scene. The house resets the overview. The conditions module supplies one winter profile across the table, swim and replay, independently of haze. The guide reads depth bands and temperatures from this module. Each entry uses the landmark row. Map discoveries and place pages share one description per object. About owns the inline references and [terrain count](TERRAIN.md).

**Explore 2 · S2–S3 · JB-159, JB-171.** The app routes a fresh visit, header Explore and Adventure Exit to one immediate overview with the guide closed. Explicit places retain their target. Adventure owns a separate shot bookmark. Resume alone restores the camera. Missing graphics leave the text guide available.

**Water from below · JB-172.** The lake renderer reuses the surface plane with a reverse face when the viewing camera is submerged. World-space waves alter the apparent normal. The water-to-air ratio of 1.333 defines the refracted sky window and the transition to internal reflection. Reflected color, sky, ridge and clouds are illustrative shader approximations. Light direction, viewing distance, water tint and seasonal haze shape the result. The torch is independent of night. The plane clears the near clip immediately below the surface. Above water and in cutaway it stays hidden. No survey, depth or exposure calculation consumes this effect.

**Explore 1 · S2–S3.** Replace the separate playback camera with one route in scene, shared with the free lens. Unlike the precomputed buddy replay, the guest can stop or reverse course. Instrument integrates measured camera depth and active time using the existing gas and nitrogen modules. Keep the display and gesture lifetime inside the borrowed lens. The modal needs its own usable navigation because the page behind it is inert. Explore 5 retains only the Adventure shortcut.


A browser owns one visit. Static hosting serves the application, terrain and artwork. A guide sends an immutable snapshot through a message. The receiver validates it locally. No application server resolves a token, verifies the sender, syncs edits or restores lost work.

```mermaid
flowchart LR
  Mail[Message] --> Entry[Entry and link validation]
  Entry --> Edition[Received snapshot]
  Edition --> Plan[Guest Plan and codes]
  Editor[One Pro plan] --> Cards[Guide cards]
  Editor --> Preview[Explicit preview]
  Preview --> Plan
  Preview --> Copy[Copy link]
  Editor --> Check[PlanLimits and private team]
  Terrain[Site and terrain] --> View[Explore and Adventure]
  View --> Swim[Guest simulation]
  View --> Pick[Selected bed depth]
  Pick -->|Confirm| Editor
  Editor -->|Explicit selection| Replay[Private replay]
  Math[Gas and tissue functions] --> Swim
  Math --> Replay
```

## Two ways in

[Operating constraints](CONSTRAINTS.md) and [scenarios](CONOPS.md) govern the boundaries below. The arrows above show the outing path. The ordinary address enters without a group snapshot.

| Entry | Owner and data | What survives |
| --- | --- | --- |
| Ordinary site address · S1, S2, JB-057, JB-125 | The site provides its original example. A whole class can use one address. | No organizer session, per-student identity or scheduled meeting is required. |
| Outing link · S1, S4, JB-001, JB-005, JB-126 | The professional chooses the contents and sends the link. Each valid message supplies its own snapshot. | Reopening A after B selects A. Omitted fields stay absent. An invalid message clears the group and identifies the example. |
| Public shortcut · S3, JB-G8 | Open Adventure. | It conveys no outing or editor data. |

The professional sends a fresh link for changed arrangements and communicates cancellations directly. There is no automatic association, replacement, latest-version lookup or transfer of old choices. A registry would require trip identity, a network authority and rules for concurrent edits. None is needed for a guest to open a specific message. A separate class composer would duplicate the ordinary address.

### Editor and reader boundaries

- **Objectives · JB-127.** The editor offers three actual dive routes. The reader can recognize a shore walk or a partial payload. Only the checked controller can issue a guest link.
- **Plan to speech · JB-129, JB-131, JB-132.** Revalidate the selected plan on every entry. Changing meeting details clears optional identity and welcome consent. Never read a guest message aloud automatically.
- **Evidence.** See [Plan 4 verification](VERIFICATION.md#plan-4-review).

## Component contracts

Files in this table live in [src](../src). The browser loads classic scripts in the order in [index.html](../index.html). Many numerical and parsing modules also expose CommonJS exports for the Node checks. Preserve both call paths.

| Owner | Inputs and behavior | Outputs, lifetime and failure |
| --- | --- | --- |
| app, juniper, session, outing | The shell routes views, selects the site example and validates a fragment before activating a cloned edition. | A received edition or explicit preview can replace the active group. It never populates a new sender’s form. Invalid input clears the active group and identifies the example. |
| guide, presenter, planner | Render guest sections, the selected briefing and private controls. Keep edits separate from group snapshots. | Private prompts and progress live in the tab. A changed script invalidates stale position. Interrupting group view covers the map before private review. |
| adventure, journey, lens, pixels, crew, sound | Map the guest’s story position, camera pose and motion preference to scene framing, sprite frames and optional sound. | One scene render loop. Exit opens the full overview. Resume restores the saved shot. Missing graphics permit reading. Sound preferences can persist under `juniper-sound-1`. |
| scene, world, compass, atlas, field | Orbit, select, measure and project landmarks. The compass reads the camera direction. | Two points produce a straight span, course and reverse. Only confirmed endpoint transfer can write a depth to a draft. Water changes clear stale measurements. |
| site, geography, grid, basin, terrain | Detailed and outer survey crops, local rotation, water level and route geometry. | Local axes are east, up and south in feet with a 4,800 ft vertical origin. The [registration and source record](TERRAIN.md) distinguishes surveyed and reconstructed geometry. |
| lake, shore, scenery, wreck, habitat, conditions | Water surface, roads, objects, scene lighting and month-dependent visual samples. | Season and visibility are illustrative. A sample cannot alter a proposal. Missing optional content must leave the guide readable. |
| instrument | Free swim supplies camera depth in metres and active seconds. An instantaneous relocation preserves tissue loading and gas. | One simulation per entry. Calculate gas and tissue changes over linear segments. Project NDL once per displayed second. Reject depth outside 0–40 m. The older fixed-track functions remain for historical tests. |
| gas, profile, nitrogen, limits | Pure freshwater gas and nitrogen functions. Separate starting history, absolute pressure, gas and gradient inputs. | Expose units and the difference between a number, cap and outside-domain result. Reject invalid inputs at the owning boundary. |
| legs, itinerary, cove, replay | Build seven legs, sample one clock and map elapsed time to the cove. | Route geometry and time series remain distinct. A timed proposal requires a deliberate apply and inclusion. |
| team, budget, scenario, estimates, calculators, review | Convert individual cylinders and rates, evaluate gas scenarios, private margins, SAC and starting ballast. | No team entries or estimates in shared URLs. Invalid inputs retire obsolete estimates. |
| comparison and the separate comparison page | In-app examples and a standalone generated research page serve different purposes. | The standalone page uses only the synthetic output of [compare.cjs](../tools/compare.cjs). No link, user files or current draft feed it. |

## Wire format and trust

[Outing](../src/outing.js) is the format authority. Keep validation before display. Treat all strings as untrusted text. A checksum catches accidental changes and offers no authentication. An invitation carries readable information to anyone with the URL. Never log one for diagnosis.

| Input | Meaning |
| --- | --- |
| Empty | Start with the local example. |
| `#invite=1.…` | Untimed snapshot. The packed sequence holds date, meeting, host, greeting, objective, display system, profile and optional guide identity. |
| `#invite=2.…` | Adds local meeting time. A missing guide slot is null. Reject ambiguous and missing Denver clock times. |
| `#invite=3.…` | Adds a timed route after reserved guide and time slots. The itinerary uses seven integer tenths of minutes and three integer micrometre depths. |
| `#adventure` | Open the story with no invitation data. |
| Unrecognized fragment or retired plan query key | Show the failed-link notice and example. No rescue from another sender’s data. |

**JB-193–194.** The optional identity tuple contains first name, last name, diver ID, email and an optional fifth value for SSI Pro ID. The four-field form stays byte-stable. The logbook payload uses the same order as the supplied codes with the diver ID first and optional leaderNr last. [Local import](../src/buddy.js) tries the original pixels then a pass joining separated dots. It validates the fields with Outing, renders a fresh QR and compares both decoded byte arrays to the canonical UTF-8 payload before filling anything. A newer selection, identity edit, changed meeting, consent withdrawal, mode change or invitation invalidates pending work. While a replacement is pending or has failed, Preview cannot include the prior buddy. The guide can complete a successful scan, edit the retained details or withdraw consent. No image enters the session snapshot, logs or link.

The app removes consumed fragments from the address bar when history replacement succeeds. Reopen the original message after reload. The hash is absent from HTTP requests, but visible to recipients and browser-side code. Legacy query data may already have reached the original host. There are no redirect pages. The incoming handler rejects retired fields. Recheck every reader before extending the writer.

For historical writers and previously accepted formats see `413fa58`. Their absence from the current contract is deliberate.

Copy attempts belong to an immutable preview. A pending write cannot be revoked. The session rejects overlaps and the browser lock coordinates cooperating tabs where supported. Recheck the active preview before showing fallback text. The operating system clipboard remains outside the application’s control.

## Physical and numerical boundaries

Quantities retain entered decimal text and unit. Convert at module boundaries. Model pressure uses absolute bar for the environment, gauge bar for cylinders and ata for displayed oxygen partial pressure. The gas module uses 1.01325 bar per atm and 0.0980665 bar per freshwater metre. Pressure SAC depends on the original cylinder. RMV uses free gas volume per minute. Keep absolute station pressure distinct from geographic elevation.

Free swim uses an AL80 at 3,000 psi on air, 18 L/min ambient ventilation, 0.85 bar surface pressure, GF high 85 and a 9 m/min direct ascent projection. Convert camera feet by 0.3048. Start each entry at equilibrium. Hidden tabs, the chart and definition dialogs pause the simulation. Use unrounded remaining gauge pressure for alerts in either display system, ignoring roundoff within 10⁻⁸ psi. At or below 200 psi only a submerged swimmer is returned. Missing instrument support leaves other views available. Pro replay retains its own profiles and prior exposure.

## Which clock is running

| Experience | What time measures | Boundary |
| --- | --- | --- |
| Full Pro cove example · JB-078–079 | From the surface back to the surface, including one three-minute stop | Position can repeat while time and gas continue. |
| Edited route · JB-108–110 | Seven chosen durations including the edited hold | Only an explicitly applied and included proposal travels. |
| Free swim · JB-166–169 | Active elapsed seconds, even without movement | No dependency on the 90-second ambient route, Adventure time jumps or Pro history. |
| Investigation · original JB-081–106 and their [successors](REQUIREMENTS.md#retired-requirements) | A selected instant, projection or comparison under stated assumptions | Local records stay outside the public synthetic page. |

## Who can see the result

The following records earlier findings at `7439966`. The current snapshot and editor contract above supersedes the two-source rehearsal. Follow the [audience transitions](AUDIENCE.md) and [presentation choices](VOICE.md) alongside the data flow. A private draft and a received snapshot can coexist in one tab. A public view shares a location without an invitation. In a briefing the private cue, group map and cover have different audiences even on the same device. [Presenter](../src/presenter.js) holds one private bookmark in memory. The group map keeps the private reading position even when the group scrolls. A same-document fragment change while cards are open covers both views and retains the most recently selected pending outing or damaged invitation. When the tour is available, the handler ignores a recognized public view shortcut while the cards are open. It does not replace the pending outing. Keeping the passage drops that link and returns to the pause cover. Opening it clears the bookmark before [the app](../src/app.js) reads the link, even when a damaged link leads to the labeled example. Finishing removes the bookmark. The rehearsal bookmark stays in this tab. The clipboard is a separate shared destination.

Opening a message is deliberate. A fragment change is a browser event, never evidence of unsolicited delivery or trip currency. The current Keep my place / Open link choice is an implementation detail. Preserve the public cover, the private passage on ordinary pause and the separation of different scripts when evaluating alternatives. Test actual message taps, new tabs, same-document changes and reload separately.

The heading follows the active snapshot. A preview identifies itself. A valid outing can omit a goal. New authoring is subject to JB-127. See [review checks](VERIFICATION.md#review-findings).

## Boundaries to preserve

| Outcome | Implementation and consequence |
| --- | --- |
| Changed dive and return · JB-049, JB-120, JB-128–131 | [The shell](../src/app.js) chooses a rehearsal state. [Session](../src/session.js) keeps separate personal and group rehearsal state. Only Personal rehearsal offers Changed. Set the sweep before selecting a return outcome. Preparing and Changed use [the dive script](../src/guide.js) with a change prompt added for Changed. Returned and Ended early use the shell’s own prompts. [The presenter](../src/presenter.js) renders cards. Written prompts remain available without it. Review both paths when a cue changes. A historical message about a change does not exercise the Changed selector. |
| Pacing and sound · JB-037, JB-149, JB-150 | The reading drawer can time a story. [Adventure](../src/adventure.js) handles a guest’s next action independently of [sound](../src/sound.js). Finishing a cue does not grant permission to advance. |
| Buddy view and Free swim · JB-153–157 | The map and Free swim share one ambient route. The guest steers independently. A marker reading the camera position and a command returning to the inlet serve separate purposes. Neither changes a personal dive. |
| Reuse · JB-113 | The [second route fixture][route-fixture] substitutes positions and landmark labels on seven legs. Equal durations, depths, gas inputs, divers and pressure must yield equal readings. Keep geometry out of the calculations. Changing actual depth or time changes the inputs. |
| Public comparison · JB-138, JB-151, JB-152 | The public [command](../tools/compare.cjs) generates fixed synthetic examples. Local analysis may render filtered records privately. [Staging](../tools/stage.py) regenerates the public example and rejects a different tracked page. Opening the separate page must leave existing visits intact. Checking the input alone says nothing about the other two boundaries. |

[route-fixture]: ../tests/workshop.test.cjs

## Decisions and alternatives

- A self-contained fragment meets one-tap sharing without a database. The trade-off is no revocation or sender proof. Do not add a client-side secret or send personal fields in a query.
- Native scripts and bundled dependencies keep the static site portable. Their order and cache keys are contracts. A bundler would add a production build dependency.
- Production builds the repository root. Keeping the generated comparison in Git costs about 3 MiB but avoids a separate service or changed Pages source. A byte check prevents divergence from the template.
- The site adapter and numerical functions are reusable. Juniper-specific wire semantics, seven-leg geometry, altitude, contacts, roles, temperatures, views and art are not a general site catalog. Before another site, add explicit identity and a separate data fixture. Old links must still mean Juniper.

See the [maintenance map](SUSTAINMENT.md) and [verification plan](VERIFICATION.md).
