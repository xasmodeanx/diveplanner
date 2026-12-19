# Browser regression plans

Use the Plan 4 exercise for current Pro behavior. Previous partial invitations, speaker handoffs, question notes and scenario selectors below belong to historical checks. Use the current staged workshop and standalone comparison scripts.

**[Plan 4 · One visit](explore/QA_PLAN.md)** · The current phone sequence covers packing, park entry, emergency contacts, guest arrival, the cove, Free swim and one Pro plan. Run [delivery](delivery.cjs) against the staged root. Use `413fa58` for the prior draft, old URLs and earlier test selectors.

## Historical plans

**[After RC1 · Outing details and interrupted rehearsals](history/rc1-review/QA_PLAN.md)** · Historical branch replay. Start current acceptance with the [field sequence](../../docs/VERIFICATION.md#field-sequence) and [current checks behind older names](../../docs/VERIFICATION.md#reading-earlier-tests). Record obsolete assertions and real failures separately. Keep earlier RC1 observations separate from current results.

**[RC1 · One testing address](history/rc1/QA_PLAN.md)** · JB-123 and JB-124. Start with the [current verification commands](../../docs/VERIFICATION.md). Earlier plans retain their original build labels and setup for reproduction. Use the testing root for current work.

## Feature coverage by introduction

[10.4 · From the pullout to the return](history/beta104/QA_PLAN.md) · JB-116–122

[9.16 · From the logbook to the briefing](history/beta916/QA_PLAN.md) · JB-107, JB-111–115

[9.15 · One proposal from the V and back](history/beta915/QA_PLAN.md) · JB-110

[9.14 · Review the edited swim](history/beta914/QA_PLAN.md) · JB-109

[9.13 · Edit the swim](history/beta913/QA_PLAN.md) · JB-108

[9.12 · Team gas scenarios](history/beta912/QA_PLAN.md) · JB-107

Use the [9.11 engine trial](history/beta911/QA_PLAN.md) for the nine fixed comparisons, boundary labels and replay isolation.

Use the [9.10 comparison trial](history/beta910/QA_PLAN.md) for phase and tissue counts, exclusions and keyboard focus after jumping to a pair.

Use the [9.9 ascent trial](history/beta99/QA_PLAN.md) for travel times, NDL comparisons, unit changes and isolation.

Use the [9.8 depth trial](history/beta98/QA_PLAN.md) to check the depth comparison alongside the slower display.

Run the [9.7 timing trial](history/beta97/QA_PLAN.md) for the Pro display experiment.

Use the [9.6 prediction trial](history/beta96/QA_PLAN.md) to compare the effects of T1, ascent and display rounding.

Use the [9.5 tissue trial](history/beta95/QA_PLAN.md) for the snapshot comparison.

Start with the [Beta 9.4 comparison trial](history/beta94/QA_PLAN.md) for the synthetic Pro workbench.

Use the [Beta 9.3 research trial](history/beta93/QA_PLAN.md) for the local nitrogen comparison. The hosted trial remains separate.

Start with the [Beta 9.2 cove trial](history/beta92/QA_PLAN.md). Select Wall explicitly when revisiting the earlier timed replay and team pressure fixtures.

Use the [Beta 9.1 team trial](history/beta91/QA_PLAN.md) to check individual fills and rates, privacy and interruption.

Use the [Beta 9.0 two-version trial](history/beta9/QA_PLAN.md) for elapsed profiles, interruption and coexistence with 8.2.

See the [Beta 8.2 review](history/beta82/QA_PLAN.md) for the combined planner, briefing, stop and cylinder trial.

Use the [Beta 7 seasonal and companion replay](history/beta7/QA_PLAN.md) for the water, current artwork and night scenes.

Use the [Beta 6 guest, Pro and Explore replay](history/beta6/QA_PLAN.md) for the earlier interface. Preserve the historical fixture suite when updating selectors.

Run from the repository root. Current checks and historical containment answer different questions. Use only synthetic data. Store captures and temporary browser profiles outside the project.

## Active suite

Start with the [Beta 8.1 presenter and swim checks](history/beta81/QA_PLAN.md), [Beta 8 Pro checks](history/beta8/QA_PLAN.md), [Beta 7.3 guest and cove replay](history/beta73/QA_PLAN.md), [Beta 7.2 map checks](history/beta72/QA_PLAN.md) and [Beta 7.1 release checks](history/beta71/QA_PLAN.md). Older plans describe their own releases. File transfer checks retired in 7.1.

See [Beta 5.1 invitation and animation acceptance](one-link/QA_PLAN.md) for JB-054–058.

Node 24 runs the domain tests without packages. For the browser replay use locally available Playwright and Chromium or Chrome. Set `NODE_PATH` if Playwright lives outside the usual lookup path. Set `CHROME_PATH` for a specific executable. Firefox smoke checks use Python 3 and geckodriver. Set `GECKODRIVER` and `FIREFOX` if needed. Set `CAPTURES` to an existing external directory for screenshots.

```sh
node tests/domain.test.cjs
work=$(mktemp -d)
node tests/qa-browser/outing.cjs
python3 tests/qa-browser/firefox.py
```

Chrome loads local files intercepted at an invented origin. Firefox opens a local file and reports whether it exercised 3D or the text fallback. For a graphics run require the visible diver, overview, return, night and lake verification message. A zero exit alone can mean the browser used the text fallback.

The active scene tests disable ambient motion, measure central image changes, test reset and verify the sample cursor and personal quantities. The Chromium suite checks selected dark-mode text contrast and control positions. Manually inspect the saved captures in both palettes. Real zoom, assistive technology and physical phones need separate review. The default Chromium context forces manual copy fallback. V27 injects delayed synthetic writes and compares the resolved destination, feedback and manual selection. No system clipboard is used. See the [evidence and V27 replay criteria](../../docs/VERIFICATION.md).

- Send a partial invitation and a new meeting in separate messages. Compare selection, preview, original link and private draft. Check a damaged invitation and a historical cancellation.
- Rehearse with and without a sweep. Read the returned, shortened and canceled cases aloud. Verify no assumed sightings, scores, equipment readiness, dive approval or invented participant details. Test actual missing input paths, including conflicting pressures and a zero elevation.
- Follow the site tour by phone and keyboard. Jump to the wreck, pause and return from the overview. Check light, water and camera changes against the original draft. Compare profile cursor and scene. Exercise reduced motion and enlarged text.
- Break the scene independently at each dependency, on delayed startup and after a context loss. Check the guide and notes. With scripts disabled, use the native dismissal and three empty text areas. No invitation is imported in that state.
- Rehearse weak reception using a previously opened link and a newer message in the original channel. Ask guests to distinguish an earlier link from the latest message. A previously opened tab does not prove a cold offline visit.
- Complete physical phone, bright-sun, field and human review before sign-off. See [verification](../../docs/VERIFICATION.md).

## Outing integrity checks

For a focused replay with Playwright available, run the following.

```sh
node --test-name-pattern="V0[12]|V27|V28|V29|V11–14|interrupted core|scripts off" tests/qa-browser/outing.cjs
```

- V27 holds a delayed automatic copy while switching previews and roles. Verify exclusion, selected URL, retry and destination after success or failure. Keep old manual selection out of guest views.
- V28 exercises invalid input, unit re-entry, delayed startup, notes, checklist and team state in an open tab. Check that the link excludes private work.
- V29 switches between a changed proposal and the owner's private alternative. Check that re-enabling a stale welcome cannot bypass review. Compare the actual dated copy, the opening words and the spoken briefing. Confirm a canceled rehearsal stays canceled until the person chooses an independent rehearsal or a different edition.

Before real distribution, try two physical devices with invented details in an isolated channel. Test permission denial, backgrounding, app switching, older messages and independent tabs. The one-document guard cannot retract an external action. Check what the recipient actually sees.

## Geographic checks

Compare the angled overview and compass reset against the [terrain sources](../../docs/TERRAIN.md). The pullout should be northwest of the waterline marker. Check the parking bays themselves as well as the label. Recheck on the phone and short landscape captures. Changing the lake level moves the inlet, while the road and wreck stay fixed. A simulated control point or a matching camera cannot validate an actual entry.

## Environmental checks

Inspect the pullout, inlet, east wall and rock garden in the local folder and hosted preview. Look for discolored or missing vegetation, blocked paths, vegetation in the water and interference between the rock strata and continuous contours. Check the catfish and whiskers with wildlife both visible and hidden. Compare the same paused camera in clear, lake, cutaway and night views. At both ends of the lake slider, orbit above the surface and look for stray particles. The V33 automated test checks the effect gates separately.

On a phone with reduced motion, compare still frames, explicitly opt into motion, then switch it off again. Require visible changes in the scene and an exact return to the previous still. Verify the wheels, folded rails, profile and progress are readable with the controls visible. Keep device performance and field acceptance open until checked by people on physical phones.

## Discovery and guide cards

- V36 compares the pickup with playback paused at the inlet and wreck. Compare the decoded central image in the standalone file and verify the change to the rock garden and return. Check all seven captions and five reveals. Repeat without the optional script and without the art. Preserve the worksheet’s turn pressure, depth and sample cursor.
- V37 uses a controlled browser clock and keyboard with 3D unavailable. Check the six stories, pause on scrolling over the control, tab changes, manual advance and replay. Check real-time pacing, visibility changes and assistive technology separately.
- V38 opens cards from a synthetic received edition. Check no sweep, private note exclusion, missing details, malformed and rejected links, changed meeting and cancellation. Cover the page before reviewing an incoming link and after finishing. Compare each personal card with its written rehearsal. Firefox also visits a sketch and the personal prompts.
- On two physical devices, include a second incoming link before returning to private review. Verify which one is offered. Stop screen sharing before returning to the briefing. Review every spoken branch with a guide and guest.

## Guest storyteller

- V39 opens the hosted guide. Compare the pixels in the greeting poses, disable motion, walk through the opening chapters and switch voices in place. Check both palettes, keyboard access, missing art and a narrow phone. Inspect the Next control, water controls and expanded answer relative to the actual viewport. On phones, close an expanded clue to see the sketch again.
- V40 delays the core script before a host invitation and checks that the guest first sees the host. Open a cancellation directly and accept one while reading the log and during the tour. Verify the banner, plain voice, closed log, professional script and retained display choice after changing editions. Drop the stylesheet separately.
- V41 opens the log on the hosted page. Check the title and both faces against the sticky header, open the reveal, hide and reopen the log, and check the private notes. Repeat on a keyboard with the illustration missing.
- V42 checks the expanded welcome and a cancellation in outing details. Open an early invitation and check for a single proposal, an unconfirmed meeting and one reminder. Follow the [copy review](../../docs/VOICE.md) for the human reading.
- V43 compares rendered eye regions before, during and after the two expressions. Look for one eye closing on Wink and then a separate response from Bubbles. Check the unchanged eye and background. Test reduced motion mid-reaction, a collapsed ending, keyboard replay, cancellation, missing art or styles and a short phone with enlarged story text. Frame sampling establishes visible changes. A first-time guest must assess pacing.
- V44 follows the pair, interrupts playback and returns from the paired camera. Check the keyboard, zoomed map, layer restoration, missing module and cancellation. Compare both divers at the inlet and wreck. Examine a paused frame to distinguish camera movement from fin movement.
- V45 compares the separate illustration at the surface, 45 and 60 feet with 3D unavailable. Check the link and cursor. The combined swim tests also compare actual screen brightness in Lake water across water levels, lamp use and the return to clear. Use a browser screenshot because the canvas filter is applied after WebGL drawing.
- Real guest check. Ask who is leading the dive and whether a marker will be there today. Check touch, readable text at enlarged sizes, motion settings, and the distinction between the story and personal notes.

### Smaller browser runs

On a memory-constrained host, the Chrome scenarios can run in fresh sessions. Use the same source revision and compare the reported test names with the full inventory after adding or renaming tests. A name filter can silently omit new cases.

```sh
for group in '^V(01|02|06|11|13|17|18)' '^V(09|20|30)' '^V(27|28|29|37|38)' '^V(32|36|39|40)' '^V(41|42|43)' '^V(44|45|46)' '^V(47|48|49|50|51|52|53)' '^JB'
do
  node --test-name-pattern="$group" tests/qa-browser/outing.cjs || exit 1
done
```

## Guided visit

Use the JB group to check the first-screen action at 360 × 700, deliberate playback, detours, the two wall views, the truck reveal, replay and the pro-to-guest flow with fictional contact data. Inspect the captures and scan both QR images with an independent decoder. Test the same journey on a physical phone with someone who has never tried it. Keep private notes out of shared examples.

## Historical suite

The [containment replay](containment/QA_PLAN.md) explicitly reads the HTML from checkpoint `141ddd5` via Git. It requires that commit locally. The two static checks or all eleven historical checks describe that build alone. Do not run them as a substitute for the active tests.

- V46 opens **From the cars to the cove** on a phone. Recognize the bend and inlet, compare the surface to the paired view and look for a catfish. Exercise each wheel view, a miss, a return without revealing, a direct reveal and a successful find. Confirm the exact paused frame on return. Test reduced motion and an actual intermediate glide frame. Interrupt sound startup with a cancellation. Exercise Escape, context loss, a missing journey, large text and landscape access. Check the portrait and large-screen images and listen on physical devices before release.

- V47 compares private pressure differences on a phone without WebGL and in a received proposal. Use different original units, an unfinished entry, a reversed pair and a tiny positive difference. Check recalculation on reset and on proposal replacement, then inspect the actual proposed fields and briefing for derived values.

For V48–51 use an open tab. Chrome can print [the shore exercise](../../docs/shore.html) to two letter pages. Follow the [field sequence](../../docs/VERIFICATION.md#field-sequence). Offer the detached first sheet only after recording the unaided visit. Use fictional copies throughout.

V52 needs Python 3 on PATH and a temporary directory. The intercepted project origin serves only the verified inventory. Clipboard access is disabled. Nothing is uploaded. See [local release rehearsal](../../docs/RELEASE.md).

For Beta 3 run the JB-G checks. Verify desktop and phone views of both routes. Observe actual animation with motion enabled and exact return in reduced motion. With a guest phone, check the opening, orientation on leaving the adventure, real audio levels and progress without instructions. The feedback download was removed. Keep cancellation and forwarded practice copy checks in V53.

For Beta 3, advance quickly through the shore scenes. Inspect both captured catfish frames for a moving fish in the same close-up and both orbit frames for a changed wreck angle. Check the first glimpse before the whiskers, the hand signals and the quiet view around the truck. Read the text alternative at 320 × 568. Send the current wreck view to a fresh browser and confirm the route does not cover it. A matching camera URL alone cannot establish that.

### JB-G9 character checks

This historical test prefix also covers art. Keep the character and motion checks under JB-L3, JB-153 and JB-G3. Check advancement under JB-149 and sound under JB-150.

At 320 × 568 and 568 × 320, follow Adventure with reduced motion. Compare the unchanged greeting, Bubbles’ OK, the simultaneous down and OK at entry, each buddy leading one check-in, Wink’s Stop, the guest’s OK and pointing hand, then both raised thumbs. Check the dialogue portraits, cuff outline, open OK rings and thumb direction. Compare the separate Explore greeting to the first four frames of the adventure sheet. Check V17, V44 and V52 alongside JB-G9.

At “All good?” check for Wink’s red OK glove and Bubbles waiting on the left. At “All good back there?” look for Bubbles’ green OK and Wink waiting on the right. Confirm the portrait and description follow the speaker. Advance, then step back to repeat the exchange. Keep both divers in view, with no guest hand until the reply. Repeat without WebGL and with guides hidden.

Run the JB-G9 cases. Compare the phone and short landscape captures. At the surface, check the entire thumb clears the waterline. Underwater, confirm the fins alternate while the cylinders stay fixed. Read Wink’s palm against the lake and check the guest’s glove never covers his hand. Step backward from the whiskers and verify the same palm. Repeat with reduced motion and with the image held back, then blocked. Hide the guides and confirm the rock scene names neither buddy. Check the remaining lamp and pointing hand at the wreck.

Compare V39’s welcome and Explore poses with Bubbles in the opening scene. Check the neon gloves, silver regulator and hood. At 320 × 568 and 568 × 320, look for open water between the guest’s fingers and Wink’s fins. The thumb and index finger form a clear ring. The sleeve reaches the dialogue panel. Check that the computer stays on the same wrist when the guest holds a light and points to the tire.

Follow both divers for a full kick. Check that the markings on both red blades rise to the right throughout, the tanks stay still and both heel pockets stay attached. Inspect the down signal above the water, then compare the OK and Stop hands on the smallest landscape screen.

With sound enabled, wait through two former breathing cycles (nine seconds) at the wall. Expect quiet there, short cues at entry, OK and the light, then music and waves at the surface. Check Back, mute, re-enable and Exit. A muted browser alone cannot confirm this change.

Check the light in portrait and landscape. At the first glint, follow the beam from the glove to the wheel. In free swim, switch the light on and off without moving. The dark view should return. The phone test samples the shaft between the glove and wreck independently of the illustrated hand.

### Adventure continuity

Visit the adventure at phone width with motion enabled and again with reduced motion. Compare the initial frame with the held view at each line. Watch the car bays through the opening, the boats across a tap and the waterline under both buddies. Follow the light from the first descent through the last submerged reply. Check for open water between Wink’s fins and the torch on descent, along the wall and in twilight. Make sure its beam meets the rim and the black sleeve meets the dialogue. Check that the fish leaves, the wheel appears before the whole truck, and the return shows the discarded gear before the crayfish. On the last underwater check-in, tap **I’m OK**. Look for two raised thumbs above the guest’s black OK ring. Check the fin tips against the sound button and the space above the glove as it rises. Repeat in short landscape. Exit from the wall and the return and check the free swim for leftover scenery. Ask a guest what they saw before naming the objects.

Check the phase beside each speaker in both phone orientations, text mode and the shorter tour. At the first underwater shot and before surfacing, ask a new guest where the buddies are going and how they can tell. Verify that the label waits for the truck reveal, stays visible through the quiet turn, follows Back and resume, and disappears in free swim.

### JB-G11 · In-water orientation

Open the adventure with sound off. On a 320 × 568 phone check that the gold pointer lines up with the center of the view, that the labels clear Sound and that the simulated temperature has a unit. The strip starts at the V at about 0 ft. Compare the red-fins shot, the wall, twilight and ascent. Rotate to 568 × 320 and inspect fins, signals, flashlight and dialogue. Back from the first full view of the pickup must hide its symbol. During the last joke, watch the strip until the camera leaves the buddies. Repeat with reduced motion, guides hidden, graphics unavailable and an open tab.

In Free Swim drag across the scale and turn through north. Look toward and away from the rock garden and the pickup. A marker crosses the index as its bearing passes ahead. Look far above and below it. Check the displayed depth with Up and Down, then change light and clarity without moving. Exit to the map and resume the story. Inspect the accessible name on demand without continuous announcements. Repeat after graphics context loss. No simulated reading should persist in the map or change a draft.

Check the entry and first descent against the north-up shoreline. At the default level look for open water SE, then the banks and V flag NW on return. Try the minimum and maximum pool as well. Check the device calendar around local midnight at a season boundary. A new visit uses the new season. Both swims in one visit keep the same temperatures.

JB-G12 checks Pro, group and personal questions, and conflicting historical proposals. JB-056 covers delayed writes.


## Beta 5 · On two phones

- JB-G13. Compare low, reference and high water. Look for visible shoreline movement and reset. Select Wildlife privately with a truck group. Check the rehearsal starts at the correct place. Interrupt cards twice and verify only the newest link waits for private review.
- JB-G14. Tap each URL from a message on a fresh phone. Reopen the first message. Check that no invitation file or Pro action appears. Hold a clipboard write, reopen the same outing as a guest, then release or reject it. Manual sharing stays hidden.
- JB-G15. Open Free Swim at 320 × 568. Compare the arrow and compass before and after turning. Resume with both buddies, toggle light, surface, descend and try four surprises. Return to the V and exit in landscape. Check visible changes, hidden-guide preference, reduced motion and map controls without the atlas.
