# RC1 verification strategy

Start with [the scenarios](CONOPS.md) and [requirement index](REQUIREMENTS.md). For each change record the revision, package digest, test name, platform, expected observation, actual result and remaining gaps. Match an isolated candidate to the final diff before carrying evidence forward. A package match establishes delivery only.

## Reproduce

Use Node.js 24 and Python 3. The browser harness was exercised with Playwright 1.62.1 and Chrome 159 on Linux. Use an isolated local installation of Playwright matching the browser. Set NODE_PATH when the module lives outside the checkout and CHROME_PATH to the browser executable. Use synthetic inputs and a disposable copy. Run from the repository root.

```sh
set -eu
out=$(mktemp -d)
mkdir "$out/links" "$out/workshop" "$out/comparison" "$out/research" "$out/outing"
node --test tests/*.test.cjs
python3 tools/stage.py "$out/trial" --preview
python3 tools/stage.py "$out/trial" --preview --check
export STAGE="$out/trial/site"
CAPTURES="$out/links" node tests/qa-browser/rc1.cjs
CAPTURES="$out/workshop" node tests/qa-browser/workshop.cjs
CAPTURES="$out/comparison" node tests/qa-browser/compare.cjs
CAPTURES="$out/research" node tests/qa-browser/research.cjs
CAPTURES="$out/outing" node --test tests/qa-browser/outing.cjs
```

The last command selects the full outing suite. For a bounded change record the selected cases explicitly. The [10.4 selection](../tests/qa-browser/beta104/QA_PLAN.md) plus the RC1 checks cover the original test-root migration. If resources run short, partition by test name and confirm that the union of completed cases matches the selection. Keep interrupted and failed runs. A retry cannot explain a failure by itself.

## Evidence boundaries

| Check | What to observe | What remains separate |
| --- | --- | --- |
| Domain and numerical tests | Retained quantities, invalid input, synthetic histories, clipping and caps, landmark transforms, hand signals and artwork digests | Real instrument behavior, field accuracy and equipment choices |
| V52, V53, JB-123, JB-124 | Root, legacy deep links, no leaked query in second request, valid host, cancellation, unexpanded or stale comparison rejected | Production Pages build, external caches and actual messaging clients |
| Pro and Follow | Scrub across the stop, switch units, inspect gauges and retry through a reload. A shore link omits stale proposals. | Human comprehension, real gas use and operational limits |
| Guide and emergency | Visible line and focus after interruption, screen covered on return, correct tel destinations on a loaded disconnected page | Real reception, physical access and response arrangements |
| Guest acceptance | Use the [shore exercise](shore.html) before hints. Record first interpretation and next action. | Accessibility and outdoor testing on actual supported devices |

For JB-118 the independent reference at the example pool is 1,821.35 psi remaining at 1,830 seconds. The 180-second hold consumes 94.71 psi. The tests allow 0.01 psi for each. At travel fraction 0.36 the example reports 77 additional whole minutes under its own assumptions. Recheck the calculation independently before changing these anchors. Agreement with one example does not resolve differences from a dive computer.

## Protect the outcome

Keep invitation privacy and history, separation of example and proposal, unit fidelity, sensor and model boundaries, navigation orientation, reduced motion, speaker identity, clipboard ordering, briefing privacy and recovery as permanent regression concerns. Preserve the populated shore draft, missing graphics and interrupted handoff cases. Reopen dependent tests when a shared contract changes.

The old containment suite reads revision `141ddd5`. Restrictions on retired interfaces, earlier artwork and old preview labels apply to those builds. Keep the evidence. Replace a current assertion only after a successor rejects the same fault and accepts the intended behavior. Retain protection against accidental file import, unreviewed operational judgments and unsupported claims.

See the [browser index](../tests/qa-browser/README.md), [earlier verification results](history/VERIFICATION.md) and [promotion checklist](RELEASE.md). Human and qualified review remain open for RC1.
