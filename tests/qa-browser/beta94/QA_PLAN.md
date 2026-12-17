# Beta 9.4 · Compare readings

Open Settings → Pro → Compare readings in the staged beta. A new tab shows a synthetic dive. Both sides use the same research equations. Nothing here clears a dive or reads a plan.

1. **JB-084** · At 1:30 the default model gives 63 minutes and the reference gives 62. Go back one second. Depth is interpolated and the reference is blank. At 1:28 the pair matches. Check the separate one-sided cap at 1:14.
2. **JB-085** · At 2:00 select 0.85 bar, 10 m/min, GF high 85. Both sides show 31 minutes. Switch only GF high to 75. The model shows 23. The current and instant surface gradients and tissue bars stay unchanged. Compare 1.01325 bar with the reference pressure. Change depth units without moving time. Try both jump buttons, the slider and the keyboard at 320 px and large text.
3. **JB-086** · Confirm both main trial paths, including a draft and an invitation. Open the comparison. No outgoing link data, recorded readings or draft values should appear. Close it and return to the same draft. Repeat with the comparison unavailable. Check the whole release manifest and previous root, including any newly added path.

From the project root with Node, Python, Playwright and Chrome available run

```sh
node --test tests/beta94.test.cjs
trial=$(mktemp -d)
python3 tools/stage.py "$trial/preview"
python3 tools/stage.py "$trial/preview" --check
STAGE="$trial/preview/site" node tests/qa-browser/compare.cjs
```

Optional CHROME_PATH selects Chrome. CAPTURES points to an existing screenshot directory. Ask a guide what the two readings represent, what changed and when they could first compare them. Keep field validation separate.
