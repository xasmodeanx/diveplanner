# Juniper Breaks · Lake Pueblo

[**Open Juniper Breaks**](https://xasmodeanx.github.io/diveplanner/) · [Start the adventure](https://xasmodeanx.github.io/diveplanner/#adventure) · [Read the guide](docs/GUIDE.md)

For the [beta shoreline review](https://xasmodeanx.github.io/diveplanner-beta/), look for **Shore 1** on the welcome screen. Choose **Explore on my own → Cove guide → The wreck → Look ashore from the surface**. See [all five angles](docs/GUIDE.md#compare-the-shoreline), the [review limits](docs/engineering/ROADMAP.md) and [how to identify the build](docs/RELEASE.md#identify-the-build-under-test). The public class link above stays on **Plan 4a**.

Meet Bubbles and Wink at the pullout, follow those red and white fins into the cove, then take the controls and look around for yourself. Sharing the cove with an Open Water class? Send everyone the same site address. Plan shows an example. For a particular outing, open the link your guide sent to review the details they included.

| Where to go | What to try |
| --- | --- |
| Adventure | Join as the third diver. Exit to the whole map and resume at the same moment. |
| Explore | Start with the whole map. Open the Cove guide, measure a route or swim alongside Bubbles and Wink. In Free swim the computer follows you. |
| Plan | Pack for the dive, check park entry and parking, then review the meeting and dive. Open MySSI QR codes on return and Emergency Information at the end. |
| Settings → Enable Pro Mode | Create one complete dive in this tab, proofread the guest Plan and copy its link. Rehearse with Briefing and use Tools for calculations. |

Use the public address above for classes and outings. Reserve the [beta site](https://xasmodeanx.github.io/diveplanner-beta/) for testing. The model illustrates the site and sample dives. See [operating constraints](docs/engineering/CONSTRAINTS.md) for the scope of the calculations and field observations.

## Before you share

An invitation is a snapshot. Anyone who receives the link can read it, make a changed copy or forward it. Use invented names and contact details for tests. For changed arrangements, create a fresh link and send it directly. Tell the group about cancellations yourself. Opening an older message still shows its own copy. Keep the original message to reopen it. Reloading clears private work.

[Guest and guide instructions](docs/GUIDE.md) · [Release notes](CHANGELOG.md) · [Release decisions](docs/engineering/ROADMAP.md)

## Run a local copy

Use a clean checkout with Node.js 24 and Python 3. The site has no package install or runtime server dependency. From the repository root on Linux or macOS, run

```sh
set -eu
node --test tests/*.test.cjs
out=$(mktemp -d)
python3 tools/stage.py "$out/build"
python3 tools/stage.py "$out/build" --check
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out/build/site"
```

Open [the staged site](http://127.0.0.1:8000/). Keep the server bound to loopback. Serve the staged folder so the browser can load the scene without exposing your checkout. For beta use the [preview procedure](docs/RELEASE.md). Browser tests additionally require Playwright and Chrome.

## Engineering guide

[Start with the engineering index](docs/engineering/index.md) · [Follow the first scenario](docs/engineering/CONOPS.md#scenarios) · [Review open findings](docs/engineering/VERIFICATION.md#findings-and-gaps)

**Guide checks.** Plan 4a keeps the diver number beside each result and distinguishes close limits. Open a pasted invitation before sending. [Qualified and field review](docs/engineering/CONSTRAINTS.md#constraints) remains outstanding.

| Question | Start here |
| --- | --- |
| Who uses it, and where? | [Concept of operations](docs/engineering/CONOPS.md) · [Operating constraints](docs/engineering/CONSTRAINTS.md) · [Audience](docs/engineering/AUDIENCE.md) |
| What must keep working? | [Current requirements](docs/engineering/REQUIREMENTS.md) · [Individual checks](docs/engineering/VERIFICATION.md#verification-matrix) |
| Where does a change belong? | [Architecture and contracts](docs/engineering/ARCHITECTURE.md) · [Historical decisions](docs/DESIGN.md) · [Maintenance](docs/SUSTAINMENT.md) |
| What shapes the experience? | [Adventure](docs/ADVENTURE.md) · [Voice](docs/engineering/VOICE.md) · [Terrain and data sources](docs/TERRAIN.md) |
| What evidence is required? | [Verification](docs/engineering/VERIFICATION.md) · [Browser plans](tests/qa-browser/README.md) · [Field trial sequence](docs/engineering/VERIFICATION.md#participant-procedure) |
| How do we ship or recover? | [Release and rollback](docs/RELEASE.md) · [Contribution guide](AGENTS.md) |

The hosted page loads optional graphics with native JavaScript imports. A developer can open local project files using the classic scripts. Guests need a connection to open an invitation. The site provides no downloadable offline guide. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The QR encoder is [qrcode-generator 1.4.4](vendor/qrcode-LICENSE.txt) with line endings and trailing whitespace normalized. The local QR reader uses [jsQR 1.4.0](vendor/jsQR-LICENSE.txt). The lake artwork is an original illustration. See [project license](LICENSE).
