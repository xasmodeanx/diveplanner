# Juniper Breaks · Lake Pueblo

An illustrated site guide for people joining a guided dive at Juniper Breaks in Colorado. Explore the cove, prepare a personal draft or rehearse a team briefing. This development build does not evaluate a dive, establish navigation or verify conditions.

**Beta 8.0 · Pro workspace in development.** The separate preview remains on Beta 7.3. A guest taps one link in a message. The guide handles any changes or cancellations directly. Each link continues to show what was sent. See [verification](docs/VERIFICATION.md) for limits.

## Try it

Open `index.html` locally with its assets alongside. Everything used in the 3D scene is in this checkout. For local invitation links, serve this directory on loopback with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8000/). A localhost link works only on that computer while the server is running.

Choose **Explore with Bubbles** or open [the adventure](https://xasmodeanx.github.io/diveplanner-beta/#adventure) to meet Wink. Advance at your own pace. Back revisits the previous scene. Exit opens the clear map near the current scene. Resume returns to the story on this page. Sound starts off and you can adjust music and effects in Settings. Reduced motion uses still views.

- **Season** under View options → Water or the season selector on the Free swim map previews a different time of year. Try summer and late fall in Lake water. Look for the temperature change as you descend. Auto uses the outing date or the month when you opened the guide. The winter scene is imagined.
- **Plan** opens the meeting and your guide’s message. Jump to **Gear & park** for the rental shop, directions and pass information or **Dive** for the route, proposal, landmarks and team checks. The unit button changes only your view.
- **Explore on my own** opens the independent map. Tap Picnic Road for parking directions or choose **Show restroom** to see the west bend. You can also open [Restroom](https://xasmodeanx.github.io/diveplanner-beta/#place-6) from **Guide → All map locations**. Overview returns to the whole cove. Free swim starts in clear water. Drag to look and hold Swim, Up or Down to move. On a keyboard use the arrows to look, W/S to swim and Q/E to descend or rise. Rise to the surface or open **Cove map** to see which way you’re looking, swim with the buddies, jump to a surprise or return to the V. Choose Explore to leave the water. Follow joins the buddy pair. Measure selects two points on the modeled terrain. Tap twice, or use arrows and Enter on the measurement button. Start over clears the marks. Escape exits. The separate sample swim supplies the depth profile. Settings changes the scene units. A timed outing can start after dark.
- **Guide → Discover** includes a shoreline comparison at different lake elevations, field stories, the optional wreck hunt, the original sample swim and the buddies’ recollections. **Explore → Guide → Share a view** gives you a selectable link for the adventure, a landmark or the current orbit. Copy it with your device. A view carries no invitation or notes.
- **Plan** shows the shared outing or the undated example. Check the pickup address, access, objective, proposal and buddy details. **Settings → Pro → Edit dive plan** starts a separate private draft with the original values. The dashed edges show separate depth and duration limits. Compare pressures in either unit. The differences are arithmetic only. The swim supplies no planning figures. Drafts, checklists, rehearsal and private notes stay in the current tab. Reloading or closing clears them. Walk through the places tied to your objective or show the group’s example during rehearsal. The lake level stays on this device.
- **My prep** keeps a cylinder label and a surface rate for each diver in this tab. Choose units before entering a rate. Clear the rate to change units or attach it to another cylinder. These notes stay out of links and guide cards. **Rehearse my draft** follows personal edits. **Rehearse this outing** follows the selected group copy.
- **Settings → Pro → DM briefing** uses the selected invitation unless you choose a personal rehearsal. Guide cards are private and include proposed values. Tap Show group on a map card to display only the map and route. End group view covers the screen before returning. Stop screen sharing before returning to the private view. Only the latest incoming link waits for review.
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
