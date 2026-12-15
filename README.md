# Juniper Breaks · Lake Pueblo

An illustrated site guide for people joining a guided dive at Juniper Breaks in Colorado. Explore the cove, prepare a personal draft or rehearse a team briefing. This development build does not evaluate a dive, establish navigation or verify conditions.

**Local review only.** Use synthetic invitations and notes. A late copy can replace a cancellation with an older invitation. Incomplete drafts can lose details on export. See the [open issues](docs/VERIFICATION.md) before testing.

## Try it

Open `index.html` locally with its assets alongside. Everything used in the 3D scene is in this checkout. For local invitation links, serve this directory on loopback with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local site](http://127.0.0.1:8000/). A localhost link works only on that computer while the server is running.

1. Choose **The wreck** and **See this part of the swim**. Move between the diver and site views. Change clarity or lighting. Drag to orbit in the site view. Tap the compass at lower left to see the road and cove together with north up. The graph shows relative depth and progress on the sample swim. In **View options**, move **Lake elevation** or hide **Wreck reconstruction** to reveal the underlying survey. The header sun switches page palettes. The moon on the map changes the lighting in the scene.
2. Open **Plan** and pick an objective. Values are optional. Pressures are checked for order only. The sample swim is independent of the personal worksheet.
3. Use **Briefing** to rehearse changed circumstances or a cancellation. Save a private text worksheet before leaving. Changes are held in memory only.
4. Choose **Invite** and pick a date. Preview a dated group edition. Optional identity, welcome and proposed figures start off. Never include private information. Anyone with the link can read, modify or forward a copy. There is no authentication, revocation or live update.
5. Reopen a received invitation using its original link. An organizer can prepare a replacement with the same outing code. Confirm changes in the group's original channel. A canceled edition cannot change older copies.

A local file offers text exports instead of web links. For a self-contained offline preview, run `python3 tools/portable.py /tmp/Juniper.html` with an unused destination outside the checkout. Carry the resulting file and the dated invitation text separately. External resource links require connectivity. No service worker or account is needed.

## Engineering

- [Concept of operations, requirements and architecture](docs/DESIGN.md)
- [Verification evidence, protections and release gates](docs/VERIFICATION.md)
- [Browser replay](tests/qa-browser/README.md)
- [Full capability roadmap](ROADMAP.md)

The hosted page loads optional graphics with native JavaScript imports. A classic script path keeps local files usable without a server or a build step. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The lake artwork is an original illustration. See [project license](LICENSE).

Changes to main can publish GitHub Pages. Keep development on a separate branch until review, explicit release approval and a tested rollback.
