# A guest’s first dive into the cove

## Explore 5 · The guest’s point of view

Bubbles stays part of the welcome and the guide. Use the [approved greeting](engineering/VOICE.md). Lake water in Free swim has its own visibility setting. The guide example, Explore water selection and Adventure keep their separate controls.

The guest is the third diver. A guide’s greeting belongs to the invitation, while Bubbles and Wink tell the story. The black glove belongs to the guest. Keep the speaking buddy visible when a gesture could confuse their roles. Free swim gives the guest a separate simulated computer. Check the [guest flow](GUIDE.md), [voice](engineering/VOICE.md) and [requirements](engineering/REQUIREMENTS.md) before changing a shot.

## A pause on the way up

Wink and Bubbles settle opposite one another on the return. The guest sees the depth, the three-minute interval and the time jump before the last OK exchange. Removing characters keeps the stop in the plain tour. Free swim stays under the guest’s control.

[JB-067](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/tests/qa-browser/history/beta81/QA_PLAN.md) uses the [DAN example of a recreational safety stop](https://dan.org/alert-diver/article/boat-collision-and-propeller-safety/). This is a story choice. It cannot set an outing’s ascent plan or determine decompression obligations.

## Entry points

Adventure in the header resumes the story. Exit and Explore show the full map. Open the Cove guide from there. The underwater surface uses the same light and ripple treatment during Adventure and Free swim. Free swim lets you steer alongside the pair. The measurement line belongs to the modeled bed. The night scene follows the meeting time when available. Temperature uses the month supplied in the invitation, falling back to the local browser month. The moon is part of the illustration. Pro actions are under Settings. Plan shows a guest reference with the two MySSI choices when a buddy is supplied. Adventure pacing and sound have separate checks under JB-149 and JB-150. Free swim uses JB-155 through JB-157 and JB-162 through JB-170. The [current checks](../tests/qa-browser/explore/QA_PLAN.md) cover the guest computer and the three exits. See [earlier test names](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/docs/VERIFICATION.md#reading-earlier-tests).

## Historical layouts and test names

The following records describe prior iterations. Today a valid copy can omit the host, meeting or proposal. The professional communicates changes directly. Use the [current register](engineering/REQUIREMENTS.md) for acceptance.

A dive professional shares one link. A guest opening it on a phone should recognize who invited them, what changed and where to meet. Someone arriving without a link should be able to meet both guides and discover the truck just as easily. This is a preview for human testing. Operational planning remains a separate review.

| Need | Acceptance evidence |
| --- | --- |
| JB-G1 Get started | See the next action beside the map without scrolling on a small phone. Get a usable text path if graphics fail. A canceled trip takes priority. |
| JB-G2 Stay oriented | Distinguish the V, cliff and submerged wall. See which feature a guide means. Open the parking destination independently from a shared meeting point. |
| JB-G3 Enjoy the dive | Meet both guides. Spend most of the adventure underwater. Notice movement, pause, inspect a landmark and resume. See a complete circuit of the pickup and recognize returning terrain. |
| JB-G4 Share deliberately | Create a link without exchanging files. Preserve previous invitations. Preview optional identity fields and verify the QR payloads independently. Require a separate MySSI scan before relying on them. |
| JB-G5 Keep boundaries | Separate the simulation, private draft and team rehearsal. Leave logging to external apps. Preserve private drafts, historical notices and failed-copy recovery. |
| JB-G6 Try it safely | Serve one isolated candidate. JB-L5 retired the offline copy. JB-123 replaces parallel previews with redirects. Verify the published bytes against the reviewed build. |

The adventure owns a scene bookmark in memory. Map inspection changes no script position. The free swim and rehearsal cameras have independent positions. An invitation owns only deliberately shared fields. The worksheet owns private entries. External directions receive only a parking destination.

For a first-visit test, give a guest the link without a walkthrough. Ask them to show a buddy what caught their eye underwater and how they would find the parking lot. Observe the first tap, hesitations, whether they notice Wink, how they return to the map and what they think the swim means. Test a change and a cancellation separately with fictional information. Never infer comprehension from a passing timer assertion.

## Beta 3 guest visit

An instructor can share the site, the adventure or one public view. A guest chooses between the buddies and the map on their first visit. They can read without sound, leave at any moment, go swimming or go directly to a landmark. They can discuss a proposed outing separately. Opening another invitation interrupts the story.

| Need | Acceptance evidence |
|---|---|
| JB-G7 A returning guest can bypass the story and inspect a location. | Open a public link, move the viewpoint, return to the cove and check both entry choices at phone widths. |
| JB-G8 Public view sharing cannot include private or outing details. | Reject extra fields and mixed fragments. Hold an invitation copy pending during public sharing, then finish it with success and failure separately. Keep the invitation and private notes intact after a missing script or graphics loss. |
| JB-G9 Guests decide when to advance and whether to listen. | Confirm a silent first visit. Listen to the two themes, submersion and return. Interrupt sound with mute, a cancellation, backgrounding and exit. Confirm a visible gesture, moving fins and a circuit of the pickup. Repeat with reduced motion and no graphics. |
| JB-G10 Guests can follow the action without chasing a moving camera. | Hold the opening composition through the conversation. Check surface reflections, continuous boat travel, the beam from descent to ascent, animal reveals and new finds on the return. Inspect each shot in portrait, landscape and reduced motion. |
| JB-G11 Guests can tell which way they are looking, how deep they are and how cold the simulated water is during the swim. | Check all sixteen headings against geographic north, compare depth and temperature at the surface and underwater, turn toward and away from landmarks, and verify entry, exit and replay in both modes. |

### Ownership and limits

- The page routes exact public fragments before invitation decoding. #adventure and #place-0 through #place-5 contain no user data. #view contains six camera and target coordinates in feet, lake elevation, water mode and lighting. An optional @0 through @5 preserves landmark focus so the overview route stays out of close-ups. An orbit can look different on another screen. A manual selection avoids a competing app clipboard write.
- Each shot supplies the current phase, even when the shorter tour skips a conversation. A guest sees Descent as the light comes on and Ascent as daylight returns. Name the truck only after the discovery line. The story selects named shots and optional audio cues. The lens receives local coordinates, the pool elevation and motion preference. It returns a bookmark and a map focus. An elevation change recomputes the shot. The renderer is lent to one dialog at a time. Exit restores clear inspection. The field book, rehearsal cursor and drafts never receive a story depth.
- Travel between shots is cinematic. Close-ups, visibility, wildlife, equipment and positions are illustrative. The opening holds on the parking lot. A wide view introduces the V before a cut to visitors waving from the point. [Colorado park rules](https://cpw.state.co.us/sites/default/files/dam/vi2pyt8gw3/ch_p1_as-approved-sept-2026.pdf#page=6) prohibit cliff jumping at Lake Pueblo.
- The free camera stays inside a bounded underwater part of the model and above sampled terrain. It avoids a conservative box around the wreck. Small props and individual rocks have no collision model. Check clearance visually. Free movement is independent of the illustrative route and of the visitor’s real position.
- At submersion the guest sees both buddies ahead and a flashlight in their own black glove. The beam follows the glove down, along the wall, into twilight and over to the wheel. The camera projects its lens into the scene, then the wreck, bottom and suspended particles use the same aim. Depth-tested slices draw the shaft. The light sits just outside the frame during signals and the other close-ups. Free swim has its own switch. Brightness and falloff are artistic choices. They do not predict visibility or torch range.
- The habitat uses local feet and two clocks in seconds. Water and boats keep moving across taps. Shot time controls the crayfish raising its claws and the catfish turning away. Reduced motion holds a representative pose. The wall close-up and the return finds are story props. They disappear on exit and never change the surveyed bed or add map locations.
- Audio is synthesized locally. Shore music and waves fade at submersion. Underwater, individual cues play once and leave quiet between them. The loops resume at the surface. Only consent and gain preferences persist in local storage. Source cues may be skipped. Device output volume remains under the visitor’s control.

### Buddy signals

Bubbles tells the guest how Wink got him hooked on Pueblo. At the surface Bubbles signals down and Wink answers OK. Wink asks the guest on descent and Bubbles asks on the way back. Both remain in the shot. The speaker comes forward and gives the OK sign while the other buddy waits with hands low. Choosing **I’m OK** brings the guest’s black glove into view. At the rocks Wink holds an open palm. The camera stays put until **Look closer**. The next shot gives the shadow whiskers. On the ascent, both buddies signal up above the guest’s OK reply. The rest of the story uses the same stops and bookmarks.

The check-ins use cached poses assembled from the original greeting, signal and ascent frames at native scale. The return portrait uses the same Bubbles OK pose as the scene. Test any change to the sheet against the wrist and mask boundaries before changing the crops.

The foreground and dialogue portraits share the lossless 1024 × 944 sheet in `assets/divers.webp`. The rectangles in `src/pixels.js` use source pixels. Scale each frame uniformly. Leave open water between Wink’s fins and the guest’s fingertips on short screens.

| Pose | First pixel (x, y) | Frame size | Layout |
| --- | --- | --- | --- |
| Greeting | 0, 0 | 128 × 172 | Four frames each for Bubbles and Wink, one row each |
| Descent at the surface | 512, 0 | 136 × 172 | Bubbles signals down. Wink’s raised arm uses his OK glove in place of the wave. |
| Ascent | 648, 0 and 768, 344 | 256 × 152 | Bubbles on the left and Wink on the right, both signaling up |
| Wink in profile | 512, 172 | 256 × 152 | OK, Stop |
| Guest’s right glove | 0, 344 | 256 × 256 | OK, pointing, torch |
| Following the buddies | 0, 600 | 128 × 172 | Eight frames each for Bubbles and Wink, one row each |

JB-058 overlays the level pose’s original pocket tiles on the four intermediate kicks before scaling. Keep the tanks and hoses fixed through the kick. Lift each knee and tilt the attached blade independently. Mirroring a finished leg reverses the markings on Wink’s fins. The first greeting row also supplies `assets/bubbles.webp` for the welcome and Explore screens. The map uses its own swimming illustration. Text descriptions carry the action if the image is unavailable. The hidden-guide option keeps the guest’s light and pointing hand.

### Reading the water

The gold index follows the view, including the camera’s turn around the pickup. It appears when the group floats in the V and leaves as the view lifts out of the water. Depth follows the camera and can jump across a cinematic cut. The outing month takes priority over the local month captured at page load. Explore and Free swim share a temporary preview that resets on a new arrival. Adventure keeps the outing month.

The [seasonal examples](../src/conditions.js) interpolate °F at 5, 15, …, 65 ft, hold the ends and round after unit conversion. They draw on local observations in April, July, August, October and November. Values between seasons or beyond sampled depths are illustrative. December through February use 59°F throughout the water column under [JB-C8](engineering/CONSTRAINTS.md). The winter scene keeps its own color and visibility. Summer shows an estimated 25–35 ft transition. A depth range summarizes the steepest part of that example. It cannot distinguish separate layers in any one dive. Late fall illustrates nearly uniform water. Haze is an independent artistic choice. The guide receives no live measurements.

A light crosses the guest’s beam and circles twice. The visible caption stays in place when the motion finishes or the guest returns. Turning reveals both guides beside a loose tire on the slope. The mounted wheel and the loose tire are separate objects. The light movement recalls a particular encounter. It teaches no signal. All three divers start with a light underwater. Free swim lets the guest switch their own light off.

The map's north arrow alone cannot show where a landmark lies in a tilted view. [Compass](../src/compass.js) uses the [lens](../src/lens.js) after the lens updates its camera matrix. It subtracts the map's north rotation from the eye direction, interpolates temperature at the unrounded depth and draws on a transparent surface. A quiet accessible description follows the view. No readings enter the map bookmark, worksheets or invitations.

The flag marks the V, the peaked outline marks the cliff and the steps mark the East wall. Boulders mark the rock garden. The pickup appears only from its reveal or during Free Swim. These are bearings to five cove landmarks. Water and terrain can hide a landmark. Each anchor must project inside the offset camera frame, clear the dialogue and fit on the heading scale. At a steep pitch the scale can exclude a point almost directly below. Where symbols would overlap, the pickup takes priority, then the V, rocks, wall and cliff.

The surface camera starts inside the V. Follow the line from the current head of the inlet toward the bend in quarter-foot steps until the bed is five feet below the selected waterline. The eye is above the surface, so depth reads zero. The first underwater shot continues in that direction. The return looks back into the V. At the reference level the outward view is southeast and the return northwest. These are camera angles in the illustration.

### Glove artwork · Beta 5.2

Draw at high resolution to check finger proportions and wrist angle. Review again on the native pixel grid. Reduction alone thinned the outline, especially on Bubbles’ gloves. Match the sleeve edge while keeping the OK opening clear. Bubbles uses the stronger edge on all three signals. Wink uses it on OK and Stop. His raised thumb and the guest’s two gestures keep their finer edges. Preserve both OK greeting frames in the separate 512 × 172 strip. The torch, pockets, faces, equipment and animation timing stay fixed.

The JB-G9 and V44 file digests protect reviewed artwork. Before changing either digest, compare the decoded pixels outside the intended edits and review the actual scenes at phone size. A matching digest by itself says nothing about signal recognition.
