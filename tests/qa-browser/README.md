# Browser regression plans

Run from the repository root. Current checks and historical containment answer different questions. Use only synthetic data. Store captures and temporary browser profiles outside the project.

## Active suite

Node 24 runs the domain tests without packages. For the browser replay use locally available Playwright and Chromium or Chrome. Set `NODE_PATH` if Playwright lives outside the usual lookup path. Set `CHROME_PATH` for a specific executable. Firefox smoke checks use Python 3 and geckodriver. Set `GECKODRIVER` and `FIREFOX` if needed. Set `CAPTURES` to an existing external directory for screenshots.

```sh
node tests/domain.test.cjs
work=$(mktemp -d)
python3 tools/portable.py "$work/Juniper.html"
PORTABLE="$work/Juniper.html" node tests/qa-browser/outing.cjs
python3 tests/qa-browser/firefox.py
```

Chrome loads local files intercepted at an invented origin. The optional portable test uses an offline context. Firefox opens a local file and reports whether it exercised 3D or the text fallback. For a graphics run require the visible diver, overview, return, night and lake verification message. A zero exit alone can mean the browser used the text fallback.

The active scene tests disable ambient motion, measure central image changes, test reset and verify the sample cursor and personal quantities. The Chromium suite checks selected dark-mode text contrast and control positions. Manually inspect the saved captures in both palettes. Real zoom, assistive technology and physical phones need separate review. The default Chromium context forces manual copy fallback. V27 injects delayed synthetic writes and compares the resolved destination, feedback and manual selection. No system clipboard is used. See the [evidence and V27 replay criteria](../../docs/VERIFICATION.md).

- Send a partial invitation, a changed proposal and a cancellation. Check optional fields, exact preview, forwarding, clipboard fallback, offline copy and independent edits. Reject an update while the welcome is still open. Reject a bad fragment inside an active dialog.
- Rehearse with and without a sweep. Read the returned, shortened and canceled cases aloud. Verify no assumed sightings, scores, equipment readiness, dive approval or invented participant details. Test actual missing input paths, including conflicting pressures and a zero elevation.
- Follow the site tour by phone and keyboard. Jump to the wreck, pause and return from the overview. Check light, water and camera changes against the original draft. Compare profile cursor and scene. Exercise reduced motion and enlarged text.
- Break the scene independently at each dependency, on delayed startup and after a context loss. Check the guide and notes. With scripts disabled, use the native dismissal and three empty text areas. No invitation is imported in that state.
- Rehearse weak reception using saved copies and a newer message in the original channel. Ask guests to distinguish an old saved copy from the latest message. A previously opened tab does not prove a cold offline visit.
- Complete physical phone, bright-sun, field and human review before sign-off. See [verification](../../docs/VERIFICATION.md).

## Outing integrity checks

For a focused replay with Playwright available, run the following.

```sh
node --test-name-pattern="V0[12]|V27|V28|V29|V11–14|interrupted core|scripts off" tests/qa-browser/outing.cjs
```

- V27 admits a delayed automatic copy, then switches to cancellation, another outing or an incoming edition. Confirm the next click cannot issue a write while busy. Resolve or reject the first one. Compare the selected URL after manual fallback, the retry destination and guest download against the complete target. Also settle while editing and while another dialog is open.
- V28 exercises invalid input, narrow layouts, deliberate backup, reload, rejected and accepted replacement, unit re-entry and late script arrival. Confirm the private file restores its notes, checklist and team without ever supplying a group code. The no-script fallback offers temporary notes only.
- V29 switches between a changed proposal and the owner's private alternative. Check that re-enabling a stale welcome cannot bypass review. Compare the actual dated copy, the opening words and the downloaded briefing. Confirm a canceled rehearsal stays canceled until the person chooses an independent rehearsal or a different edition.

Before real distribution, try two physical devices with invented details in an isolated channel. Test permission denial, backgrounding, app switching, older messages and independent tabs. The one-document guard cannot retract an external action. Check what the recipient actually sees.

## Geographic checks

Compare the angled overview and compass reset against the [terrain sources](../../docs/TERRAIN.md). The pullout should be northwest of the waterline marker. Check the parking bays themselves as well as the label. Recheck on the phone and short landscape captures. Changing the lake level moves the inlet, while the road and wreck stay fixed. A simulated control point or a matching camera cannot validate an actual entry.

## Environmental checks

Inspect the pullout, inlet, east wall and rock garden in the local file and portable preview. Look for discolored or missing vegetation, blocked paths, vegetation in the water and interference between the rock strata and continuous contours. Check the catfish and whiskers with wildlife both visible and hidden. Compare the same paused camera in clear, lake, cutaway and night views. At both ends of the lake slider, orbit above the surface and look for stray particles. The V33 automated test checks the effect gates separately.

On a phone with reduced motion, compare still frames, explicitly opt into motion, then switch it off again. Require visible changes in the scene and an exact return to the previous still. Verify the wheels, folded rails, profile and progress are readable with the controls visible. Keep device performance and field acceptance open until checked by people on physical phones.

## Discovery and guide cards

- V36 compares the pickup with playback paused at the inlet and wreck. Compare the decoded central image in the standalone file and verify the change to the rock garden and return. Check all seven captions and five reveals. Repeat without the optional script and without the art. Preserve the worksheet’s turn pressure, depth and sample cursor.
- V37 uses a controlled browser clock and keyboard with 3D unavailable. Check the six stories, pause on scrolling over the control, tab changes, manual advance and replay. Check real-time pacing, visibility changes and assistive technology separately.
- V38 opens cards from a synthetic received edition. Check no sweep, private note exclusion, missing details, malformed and rejected links, changed meeting and cancellation. Cover the page before reviewing an incoming link and after finishing. Compare each personal card with its written rehearsal. Firefox also visits a sketch and the personal prompts.
- On two physical devices, include a second incoming link before returning to private review. Verify which one is offered. Stop screen sharing before returning to the briefing. Review every spoken branch with a guide and guest.

## Historical suite

The [containment replay](containment/QA_PLAN.md) explicitly reads the HTML from checkpoint `141ddd5` via Git. It requires that commit locally. The two static checks or all eleven historical checks describe that build alone. Do not run them as a substitute for the active tests.
