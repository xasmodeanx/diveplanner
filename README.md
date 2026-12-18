# Juniper Breaks · Lake Pueblo

**Beta 10.4 · Phone trial.** [Walkthrough and regression checks](tests/qa-browser/beta104/QA_PLAN.md). Start in Explore. Tap a boat, compare two legs or follow the team. Plan has emergency contacts. Settings → Pro holds draft changes and private guide cards. Older shared plans open without a date.

The sample computer follows a separate 30½-minute underwater example. Tap its display for the gas, pressure and tissue assumptions. The bed is a model, and marked distances are straight spans. The preview still needs qualified review before operational use.

**Beta 9.16 · From the logbook to the briefing.** Open Settings → Pro → SAC & weights for freshwater gas use and an AL80 weight check. Closing the window clears the entries. For the shared swim, use Edit dive plan → Edit a timed swim. Guests can change units at the top of the proposed values. [Try the phone walkthrough](tests/qa-browser/beta916/QA_PLAN.md).

**Beta 9.15 · One proposal from the V and back.** Settings → Pro → Replay a dive. [Walkthrough](tests/qa-browser/beta915/QA_PLAN.md). A guide can apply an edited swim to a private proposal, rehearse it and send the same timing in one link. Guests can read it in either unit system.

**Beta 9.14 · Review the edited swim.** Settings → Pro → Replay a dive. [Walkthrough](tests/qa-browser/beta914/QA_PLAN.md). A guide can compare an edited profile and an optional identical earlier exposure with explicit depth, oxygen and no-stop margins.

**Beta 9.13 · Edit the swim.** Settings → Pro → Replay a dive. [Walkthrough](tests/qa-browser/beta913/QA_PLAN.md). A guide can change seven leg durations and the wall, truck and stop depths while following one elapsed swim on the map, trace and gauges.

**Beta 9.12 · Team gas scenarios.** Settings → Pro → Replay a dive. [Walkthrough](tests/qa-browser/beta912/QA_PLAN.md). A guide can compare each cylinder against a chosen reserve during a delay, faster breathing or a shared supply.

**Beta 9.11** · Open Settings → Pro → Compare readings → Compare two engines. Try Mountain lake, then Sea level. The nine synthetic examples are separate from the replay. [How to reproduce them](docs/VERIFICATION.md).

**[Beta 9.10 · Where does NDL differ most?](https://xasmodeanx.github.io/diveplanner-beta/beta9/compare.html?v=9.10)** · Open the question under the two readings. Choose a dive phase or model tissue and tap its largest gap to see both times. [Replay the comparison](tests/qa-browser/beta910/QA_PLAN.md).

**[Beta 9.9 · How much does the ascent change NDL?](https://xasmodeanx.github.io/diveplanner-beta/beta9/compare.html?v=9.9)** · Open the ascent comparison under the slider. Try Level to see why two different travel times can give the same whole minutes at depth. [Replay the checks](tests/qa-browser/beta99/QA_PLAN.md).

**[Beta 9.8 · What if we average the depth?](https://xasmodeanx.github.io/diveplanner-beta/beta9/compare.html?v=9.8)** · Below the slider, compare the three estimates on descent. Try Level and Ascent to see when they agree and when the gap reverses. [Run the synthetic trial](tests/qa-browser/beta98/QA_PLAN.md).

**[Beta 9.7 · Try a slower NDL display](https://xasmodeanx.github.io/diveplanner-beta/beta9/compare.html?v=9.7)** · Open the timing panel below the time slider. Start at 1:30 and step forward twice to watch the display catch up. [Try the synthetic example](tests/qa-browser/beta97/QA_PLAN.md).

**[Beta 9.6 · Compare NDL predictions](https://xasmodeanx.github.io/diveplanner-beta/beta9/compare.html?v=9.6)** · Select Match reference, then Compare NDL predictions → Deep example. Try rounding the display and watch where the model first crosses its limit. [Run the synthetic trial](tests/qa-browser/beta96/QA_PLAN.md). The comparison stays separate from dive plans.

**[Beta 9.5 · Compare readings](https://xasmodeanx.github.io/diveplanner-beta/beta9/compare.html?v=9.5)** · Settings → Pro → Compare readings → Tissue snapshots. Compare a stored example with the replay at 4:01. Hold the depth profile steady and change pressure, ascent speed or GF high. Both traces are synthetic. [Try the comparison](tests/qa-browser/beta95/QA_PLAN.md). The staged page needs Node at build time. No calculations enter an outing.

**Beta 9.3 · Local nitrogen lab.** [Compare two dives](tests/qa-browser/beta93/QA_PLAN.md) with the same clock and different surface intervals. Use the linked instructions to generate and open the preview locally. These synthetic calculations have no operational approval. This earlier lab stays local.

**[Replay the cove](https://xasmodeanx.github.io/diveplanner-beta/beta9/)** · Settings → Pro → Replay a dive. Follow the amber dot around the truck, then watch both gauges during the stop. Total time runs from descent to surfacing. Choose Wall for the earlier 23-minute swim. See the [phone trial](tests/qa-browser/beta92/QA_PLAN.md).

To compare your team, open Settings → Pro → Edit dive plan → My prep → Cylinders & surface rates. Replay complete rows together. Choose Draft under Total time to try just the duration from your proposal. The profile, lake level and mix are examples. The cove supports 20–45 minutes with whole-second resolution. Other draft durations remain editable.

An illustrated site guide for people joining a guided dive at Juniper Breaks in Colorado. Explore the cove, prepare a personal draft or rehearse a team briefing. This development build does not evaluate a dive, establish navigation or verify conditions.

**[Beta 8.2 preview](https://xasmodeanx.github.io/diveplanner-beta/) · Compare cylinders.** Under Settings → Pro, compare two gauges on the same example dive. Change depth, gas, surface pressure or units, then expand the five legs. Examples stay separate from private planning and the briefing. See the [phone review](tests/qa-browser/beta82/QA_PLAN.md). A guest taps one link in a message. The guide handles any changes or cancellations directly. Each link continues to show what was sent. See [verification](docs/VERIFICATION.md) for limits.

## Try it

Open `index.html` locally with its assets alongside. Everything used in the 3D scene is in this checkout. For local invitation links, serve this directory on loopback with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8000/). A localhost link works only on that computer while the server is running.

Choose **Explore with Bubbles** or open [the adventure](https://xasmodeanx.github.io/diveplanner-beta/#adventure) to meet Wink. Advance at your own pace. Back revisits the previous scene. Exit opens the clear map near the current scene. Resume returns to the story on this page. On the return, stay with Wink and Bubbles for the safety stop. Advance three minutes with one tap. In Follow the same stop plays at 30×. Sound starts off and you can adjust music and effects in Settings. Reduced motion uses still views.

- **Season** under View options → Water or the season selector on the Free swim map previews a different time of year. Try summer and late fall in Lake water. Look for the temperature change as you descend. Auto uses the outing date or the month when you opened the guide. The winter scene is imagined.
- **Plan** opens the meeting and your guide’s message. Jump to **Gear & park** for the rental shop, directions and pass information or **Dive** for the route, proposal, landmarks and team checks. The unit button changes only your view.
- **Explore on my own** opens the independent map. Tap Picnic Road for parking directions or choose **Show restroom** to see the west bend. You can also open [Restroom](https://xasmodeanx.github.io/diveplanner-beta/#place-6) from **Guide → All map locations**. Overview returns to the whole cove. Free swim starts in clear water. Drag to look and hold Swim, Up or Down to move. On a keyboard use the arrows to look, W/S to swim and Q/E to descend or rise. Rise to the surface or open **Cove map** to see which way you’re looking, swim with the buddies, jump to a surprise or return to the V. Choose Explore to leave the water. Follow joins the buddy pair. Measure selects two points on the modeled terrain. Tap twice, or use arrows and Enter on the measurement button. Start over clears the marks. Escape exits. The separate sample swim supplies the depth profile. Settings changes the scene units. A timed outing can start after dark.
- **Guide → Discover** includes a shoreline comparison at different lake elevations, field stories, the optional wreck hunt, the original sample swim and the buddies’ recollections. **Explore → Guide → Share a view** gives you a selectable link for the adventure, a landmark or the current orbit. Copy it with your device. A view carries no invitation or notes.
- **Plan** shows the shared outing or the undated example. Check the pickup address, access, objective, proposal and buddy details. **Settings → Pro → Edit dive plan** starts a separate private draft with the original values. The dashed edges show separate depth and duration limits. Compare pressures in either unit. The differences are arithmetic only. The swim supplies no planning figures. Drafts, checklists, rehearsal and private notes stay in the current tab. Reloading or closing clears them. Walk through the places tied to your objective or show the group’s example during rehearsal. The lake level stays on this device.
- **My prep** keeps equipment, starting pressure and a surface rate for each diver in this tab. Choose units before entering a value. Pressure SAC requires the original cylinder and absolute reference pressure. Volume RMV uses litres or cubic feet per minute. Clear the rate to change units or attach it to another cylinder. These notes stay out of links and guide cards. **Rehearse my draft** follows personal edits. **Rehearse this outing** follows the selected group copy.
- **Settings → Pro → DM briefing** uses the selected invitation unless you choose a personal rehearsal. Guide cards are private and include proposed values. Read green lines aloud. Blue cues are actions, gold holds the numbers and pink offers an optional line. More scrolls the current card. Pause & close keeps your place for this rehearsal in this tab. A different invitation or script starts fresh. Tap Show group on a map card to display only the map and route. End group view covers the screen before returning. Stop screen sharing before returning to the private view. Only the latest incoming link waits for review.
- **Settings → Pro → Create an outing link** opens a date and meeting form with optional Mountain time. Check Include to see the proposal that will travel with the link. Preview selects that snapshot for group rehearsal. Choose whether to include a welcome, a proposal from the Pro editor and a MySSI buddy. Preview, then copy the link into a message. Anyone with the link can read, modify and forward it. Another guide’s invitation never fills this form. To send different details, edit the form and copy a new link. **Prepare a group dive** opens the same form alongside planning, briefing and codes.
- **Plan → MySSI codes** shows the site and any included buddy. On an ordinary visit, Plan and Briefing show Jason and Rick’s original example and the codes panel offers the original public guide’s QR. A damaged link opens this example with a notice. A valid invitation without a buddy shows the site code alone. Recognition in MySSI needs physical testing. Log dives in your own app.

Open the link while connected. Keep the tab open if reception drops. Tap the brand to return to the welcome screen on a clean guest visit. After a browser reload, reopen the original message. Share a link. No file exchange is needed. Older draft files cannot be reopened in this version. External resources need connectivity.

## Engineering

- [Concept of operations, requirements and architecture](docs/DESIGN.md)
- [Verification evidence, protections and release gates](docs/VERIFICATION.md)
- [Writing and copy review](docs/VOICE.md)
- [Browser replay](tests/qa-browser/README.md)
- [Local release and rollback rehearsal](docs/RELEASE.md)
- [Full capability roadmap](ROADMAP.md)

The hosted page loads optional graphics with native JavaScript imports. A classic script path keeps local files usable without a server or a build step. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The QR encoder is [qrcode-generator 1.4.4](vendor/qrcode-LICENSE.txt) with line endings and trailing whitespace normalized. The lake artwork is an original illustration. See [project license](LICENSE).

Changes to main can publish GitHub Pages. Keep development on a separate branch until review, explicit release approval and a tested rollback.
