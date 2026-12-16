# Juniper Breaks · Lake Pueblo

An illustrated site guide for people joining a guided dive at Juniper Breaks in Colorado. Explore the cove, prepare a personal draft or rehearse a team briefing. This development build does not evaluate a dive, establish navigation or verify conditions.

**Beta 5 · Guest and guide preview.** Test with invented details. Send one link by email or message. A guest taps it to see the outing. If plans change, send a new link. Earlier links still open with their original details. See [verification](docs/VERIFICATION.md) for limits.

## Try it

Open `index.html` locally with its assets alongside. Everything used in the 3D scene is in this checkout. For local invitation links, serve this directory on loopback with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8000/). A localhost link works only on that computer while the server is running.

Choose **Explore with Bubbles** or open [the adventure](https://xasmodeanx.github.io/diveplanner-beta/#adventure) to meet Wink. Advance at your own pace. Back revisits the previous scene. Exit opens the clear map near the current scene. Resume returns to the story on this page. Sound starts off and you can adjust music and effects in Settings. Reduced motion uses still views.

- **Explore on my own** opens the independent map. Tap Picnic Road for directions. Overview returns to the whole cove. Free swim starts in clear water. Drag to look and hold Swim, Up or Down to move. On a keyboard use the arrows to look, W/S to swim and Q/E to descend or rise. Rise to the surface or open **Cove map** to see which way you’re looking, swim with the buddies, jump to a surprise or return to the V. Choose Explore to leave the water. The profile belongs to the separate sample swim.
- **More to discover** includes a shoreline comparison at different lake elevations, field stories, the optional wreck hunt, the original sample swim and the buddies’ recollections. **Settings → Share a view** gives you a selectable link for the adventure, a landmark or the current orbit. Copy it with your device. A view carries no invitation or notes.
- **Plan** keeps a private draft. Compare pressures in either unit. The differences are arithmetic only. The swim supplies no planning figures. A private draft download includes unfinished entries, the checklist, rehearsal and notes. Keep it private. Walk through the places tied to your objective or show the group’s example during rehearsal. The lake level stays on this device.
- **Briefing** uses the selected invitation unless you choose a personal rehearsal. Show guide cards to rehearse without putting notes, welcome text or proposals on screen. Stop screen sharing before returning to the private view. Only the latest incoming link waits for review.
- **Settings → Pro → Prepare a group dive** brings together the personal draft, invitation, group briefing and codes. Review open questions before showing the guide cards. An organizer can preview and copy one dated invitation link. Optional contact details, proposals and buddy codes start off. Anyone with the link can read, modify or forward it. To change an outing, open its link and choose **Settings → Pro → Manage outing link → Update this outing**. Preview, copy and send the new link. Confirm changes with your group. Guests can return to the details at the top of the page.
- **Settings → MySSI codes** shows the site. Open a buddy’s details privately to see the shared ID, email and QR. The QR images use the original guide’s payload format. Recognition and association in MySSI still need physical testing. Log dives in your own app.

Open the link while connected. Keep the tab open if reception drops. A reload or a closed tab can lose the outing. For a standalone offline site preview, run `python3 tools/portable.py /tmp/Juniper.html` with an unused destination outside the checkout. It contains no group data. External resources need connectivity.

## Engineering

- [Concept of operations, requirements and architecture](docs/DESIGN.md)
- [Verification evidence, protections and release gates](docs/VERIFICATION.md)
- [Writing and copy review](docs/VOICE.md)
- [Browser replay](tests/qa-browser/README.md)
- [Local release and rollback rehearsal](docs/RELEASE.md)
- [Full capability roadmap](ROADMAP.md)

The hosted page loads optional graphics with native JavaScript imports. A classic script path keeps local files usable without a server or a build step. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The QR encoder is [qrcode-generator 1.4.4](vendor/qrcode-LICENSE.txt) with line endings and trailing whitespace normalized. The lake artwork is an original illustration. See [project license](LICENSE).

Changes to main can publish GitHub Pages. Keep development on a separate branch until review, explicit release approval and a tested rollback.
