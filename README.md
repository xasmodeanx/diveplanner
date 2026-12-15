# Juniper Breaks · Lake Pueblo

An illustrated site guide for people joining a guided dive at Juniper Breaks in Colorado. Explore the cove, prepare a personal draft or rehearse a team briefing. This development build does not evaluate a dive, establish navigation or verify conditions.

**Beta 2 · Human testing only.** Use fictional invitations and notes. Open Settings → Site info & feedback for a private feedback download. Share it yourself with the person who invited you to test. The delayed-copy checks use a simulated clipboard in one tab. A dated copy cannot revoke an earlier one. See the [open issues](docs/VERIFICATION.md) before testing.

## Try it

Open `index.html` locally with its assets alongside. Everything used in the 3D scene is in this checkout. For local invitation links, serve this directory on loopback with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8000/). A localhost link works only on that computer while the server is running.

Choose **Explore with Bubbles** to meet Wink, see the pullout and the V, then swim to the rock garden and the pickup. Advance when you’re ready. On devices with reduced motion, advance through still views or deliberately play a moving scene. Pause a swim, choose **Look around** and resume where you left off. Tap a map pin directly to skip the introduction.

- **Explore** keeps the depth profile folded until you open it underwater. Choose **Clear water** to cycle through Lake water and Cutaway. The moon changes the light. View options change the illustrated lake elevation and visible layers. The compass turns the map north up. Find the parking link by selecting Picnic Road.
- **More to discover** includes the spotter’s guide, cove stories, a three-view wreck hunt, alternative swim cameras and the buddies’ wetsuit story. Choose **Settings** for the theme and storyteller preferences.
- **Plan** keeps a private draft. Compare pressures in either unit. The differences are arithmetic only. The swim supplies no planning figures. A private draft download includes unfinished entries, the checklist, rehearsal and notes. Keep it private.
- **Briefing** uses the selected invitation unless you choose a personal rehearsal. Show guide cards to rehearse without putting notes, welcome text or proposals on screen. Stop screen sharing before returning to the private view. Only the latest incoming link waits for review.
- **Settings → Pro** lets an organizer preview and copy one dated invitation link. Optional contact details, proposals and buddy codes start off. Anyone with the link can read, modify or forward it. A replacement cannot recall previous links. Confirm changes directly with your group. A guest can revisit their received copy at the top of the page.
- **Settings → MySSI codes** shows the site and any explicitly included buddy. The QR images use the original guide’s payload format. Recognition and association in MySSI still need physical testing. Log dives in your own app.

A local file offers text exports instead of web links. For a self-contained offline preview, run `python3 tools/portable.py /tmp/Juniper.html` with an unused destination outside the checkout. Use **Save readable text** for a quick reference. For a working offline invitation, choose **Take this invitation offline → Save invitation file**. Carry that file separately from the standalone HTML. In the saved guide select **Settings → Open saved invitation**, then choose the juniper-invite text file and review it. Any recipient can read, change or forward it. Confirm the details with the sender. External resource links require connectivity. No service worker or account is needed.

## Engineering

- [Concept of operations, requirements and architecture](docs/DESIGN.md)
- [Verification evidence, protections and release gates](docs/VERIFICATION.md)
- [Writing and copy review](docs/VOICE.md)
- [Browser replay](tests/qa-browser/README.md)
- [Local release and rollback rehearsal](docs/RELEASE.md)
- [Full capability roadmap](ROADMAP.md)

The hosted page loads optional graphics with native JavaScript imports. A classic script path keeps local files usable without a server or a build step. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The QR encoder is [qrcode-generator 1.4.4](vendor/qrcode-LICENSE.txt) with line endings and trailing whitespace normalized. The lake artwork is an original illustration. See [project license](LICENSE).

Changes to main can publish GitHub Pages. Keep development on a separate branch until review, explicit release approval and a tested rollback.
