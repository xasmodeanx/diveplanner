# Juniper Breaks · Lake Pueblo

An illustrated site guide for people joining a guided dive at Juniper Breaks in Colorado. Explore the cove, prepare a personal draft or rehearse a team briefing. This development build does not evaluate a dive, establish navigation or verify conditions.

**Beta 1 · Human testing only.** Use fictional invitations and notes. Open Site info for a private feedback download. Share it yourself with the person who invited you to test. The delayed-copy checks use a simulated clipboard in one tab. A dated copy cannot revoke an earlier one. See the [open issues](docs/VERIFICATION.md) before testing.

## Try it

Open `index.html` locally with its assets alongside. Everything used in the 3D scene is in this checkout. For local invitation links, serve this directory on loopback with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8000/). A localhost link works only on that computer while the server is running.

Choose **Explore with Bubbles** to hear the pixel diver’s side of the story in six short passages. Open **Meet my buddy** for the October wetsuit story. Watch Wink make his offer, then choose **What I found out later** for Bubbles’ reaction. Close and reopen the punchline to play it again. With reduced motion, the picture holds the wink. The buoy story has its own entry below it. **Hide Bubbles** switches to plain directions for this visit. A group invitation opens with the host’s details. Your dive professional leads the outing.

In **Explore**, choose **From the cars to the cove** for ten short scenes. Look for the catfish, then try spotting wheels in three views. Skip the search, ask for a reveal or head back without finding the truck. Sound is optional. Exit to return to your paused swim.

For a closer look, choose **Swim with Bubbles & Wink**. The two pixel divers swim inside the 3D cove. Press Play to swim with them or drag the profile to see their fin kicks. Try **Wreck** and switch **Clear water** to **Lake water**. Daylight fades with the underwater camera’s depth. Cycle through **Cutaway** to get the clear view back at the same point. The moon still gives you the separate night view.

Open **Meet my buddy → A night dive in broad daylight** for a memory from a murky day. Try the slider at 45 and 60 feet. It changes only the little illustration. The sample swim follows its own route.

In **Explore**, open **Spotter’s guide** for seven sketches. Look for five questions that open into clues. **Cove stories** follows six short readings. Turn the pages yourself or choose **Play** for 20 seconds per story. Interacting with the map pauses the stories. On a phone, expand the view for the sample swim controls.

1. Choose **The wreck** and **See this part of the swim**. Move between the diver and site views. Change clarity or lighting. Drag to orbit in the site view. Tap the compass at lower left to see the road and cove together with north up. The graph shows relative depth and progress on the sample swim. In **View options**, move **Lake elevation** or hide **Wreck reconstruction** to reveal the underlying survey. The header sun switches page palettes. The moon on the map changes the lighting in the scene.
2. Open **Plan** and pick an objective. Values are optional. Open **Compare my pressures** to see the differences between start, turn and reserve in the selected unit. This checks the order of the entries and shows arithmetic only. Gas requirements and dive limits remain unevaluated. The sample swim is independent of the personal worksheet. Under **Save or reopen a draft**, download a private JSON file to keep unfinished entries, your personal rehearsal, checklist and notes. Reopen it here after reloading. Keep that readable file private.
3. Use **Briefing** to rehearse changed circumstances or a cancellation. The selected group copy drives the rehearsal until you choose a separate personal dive. **Show guide cards** presents the opening words and guide prompts without notes, welcome text or proposed values. Stop screen sharing before returning to the private briefing. If a link arrives during rehearsal, only the latest one waits for review. A private text export includes your notes. Use **Write a dive log** for an independent, dated account. Save it separately.
4. Choose **Invite** and pick a date. Preview a dated group edition. This selects it for the group briefing. Editing the invitation form leaves that copy intact until you preview again. Optional identity, welcome and proposed figures start off. Never include private information. Anyone with the link can read, modify or forward a copy. There is no authentication, revocation or live update.
5. Reopen a received invitation using its original link. An organizer can prepare a replacement with the same outing code. Wait for any pending copy to finish, then copy the edition you want. Check the pasted details before sending. Confirm changes in the group's original channel. A canceled edition cannot change older copies.

A local file offers text exports instead of web links. For a self-contained offline preview, run `python3 tools/portable.py /tmp/Juniper.html` with an unused destination outside the checkout. Use **Save readable text** for a quick reference. For a working offline invitation, choose **Take this invitation offline → Save invitation file**. Carry that file separately from the standalone HTML. In the saved guide select **Invite → Open an invitation file**, then choose the juniper-invite text file and review it. Any recipient can read, change or forward it. Confirm the details with the sender. External resource links require connectivity. No service worker or account is needed.

## Engineering

- [Concept of operations, requirements and architecture](docs/DESIGN.md)
- [Verification evidence, protections and release gates](docs/VERIFICATION.md)
- [Writing and copy review](docs/VOICE.md)
- [Browser replay](tests/qa-browser/README.md)
- [Local release and rollback rehearsal](docs/RELEASE.md)
- [Full capability roadmap](ROADMAP.md)

The hosted page loads optional graphics with native JavaScript imports. A classic script path keeps local files usable without a server or a build step. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The lake artwork is an original illustration. See [project license](LICENSE).

Changes to main can publish GitHub Pages. Keep development on a separate branch until review, explicit release approval and a tested rollback.
