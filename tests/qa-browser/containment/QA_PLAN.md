# Historical containment at 141ddd5

This suite loads the original checkpoint document from Git. Its prohibitions apply only to that temporary build. Use [the active browser suite](../README.md) for the working tree and [the protection map](../../../docs/VERIFICATION.md) before changing any enduring behavior.

## Why this exists

Previously the HTML contained a populated example and startup waited for graphics before reading a shared profile. A missing 3D library left the example visible as if it were the visitor’s plan. A depth comparison could also produce a general safety verdict and the briefing asserted a decompression margin without evaluating it. Link and contact features copied identifying defaults.

The temporary page has no operational profile. Check the delivered HTML as well as runtime behavior. A script that clears values after startup cannot protect a browser that never starts. Keep this suite until separately reviewed replacement requirements cover the same risks.

## Automated replay

Run from the repository root with Node.js 24. Static checks require no packages.

```sh
node tests/qa-browser/containment/containment.test.cjs
```

For browser coverage use a local Playwright installation resolvable by Node (tested with 1.62.1) and a compatible Chrome or Playwright Chromium. No server or production write access is needed.

```sh
BROWSER_TESTS=1 node tests/qa-browser/containment/containment.test.cjs
```

- Set `CHROME_PATH` for an installed Chrome executable. Without it Playwright uses its Chromium.
- Set `SCENE_ASSETS` to an external directory containing the exact `three.min.js` and `OrbitControls.js` files referenced in index.html for isolated replay. Otherwise the browser requests those two public scripts. The page checks their integrity in either case.
- Set `CAPTURES` to an existing private directory for screenshots. Run against a disposable copy when testing deliberate failures.

## Acceptance checks

1. Start with a new browser context. Verify one opening dialog with map sources, scope and note handling. Dismiss with Enter, tap or click. The notice must stay closed across mode switches, landmark selection, night view and link changes. Reloading the page must show it again. Check Escape dismissal and keyboard focus. Check desktop and a 390 × 844 touch viewport. Explore and Plan must both be reachable. Check all five landmark labels and all seven view controls fit on the phone. Open Wreck and return to Overview. The illustration must not offer navigation, simulated instruments, a dive profile, generated script, scoring, QR or sharing.
2. Open with `#depth=65&gas=32&time=35&pro=1&first=TestMarker`. Confirm an explicit rejection inside the opening notice, no imported values or example and three blank notes. Repeat with each scene dependency unavailable, with WebGL unavailable and with scripting off. Without scripting, try both clean and shared URLs. The dismissible window should explain that links cannot populate notes. The address stays unchanged.
3. Delay the scene while entering a synthetic question. Fail the request. Verify the question remains. Separately simulate a lost rendering context with an open draft. No stale scene or safety output should appear.
4. In Plan enter a synthetic question. Change views and the same tab’s fragment. The draft should survive, with a dismissible status that the link was ignored. Close it and verify there is no repeat of the opening notice or persistent disclaimer. In a new document no saved or imported answers should appear. Check requests and browser storage for unexpected persistence.
5. Keyboard alternative for someone unable to drag or tap the map — Tab to the mode control, use the right arrow to select Plan, then Tab to the first field. Type and verify the resulting text, including with JavaScript off. Inspect focus and scroll to the last field.
6. For a release candidate repeat on physical phones and in Firefox, checking that the text stays legible and operation remains possible when 3D fails. This suite does not establish offline reopening, map accuracy or validation for real diving.
