# Beta 9.3 · Can you see the second dive?

A guide wants to understand how an earlier swim changes the same instant on a later dive. Open a locally generated **synthetic** example. Keep its numbers out of plans and briefings.

```sh
preview=$(mktemp -d) && node tools/lab.cjs > "$preview/Nitrogen.html" && echo "$preview/Nitrogen.html"
node --test tests/beta93.test.cjs
node tests/qa-browser/research.cjs
```

Open the HTML in a browser. The last command requires Playwright and Chromium. CHROME_PATH selects an installed browser. CAPTURES optionally points to an existing screenshot directory. No server, real dives, link or account needed.

1. **JB-081** · Start at minute ten. Compare First dive, After 30 min and After 3 hours. Check the largest change against the same moment with no prior dive. Scrub backward and return. Change gas on the second dive. The first stays on air.
2. **JB-082** · Choose Deep test, First dive, altitude, air and GF 85. The model at minute ten gives four additional whole minutes. Switch to sea level and check for six. Back at altitude, check 14:00 (zero), 15:00 (outside), 00:30 (search ends at 99) and 00:00 (surface). The deep trace deliberately crosses the model limit. A replay is never an ascent schedule.
3. **JB-083** · Switch units and check the clock and bars. Run the timeline, pause, restart and change the example during playback. Check keyboard seeking, large text, a narrow screen and fresh reload. No network request or persistent record should result. Removal of the opening fixture should leave an unavailable message without old readings.
4. Ask a new reader to explain elapsed time, extra hold, the highlighted tissue and the difference between the two percentages before coaching. Record confusion separately from browser checks. Physical phone and assistive technology reviews remain open.

Compare the complete staged guide with the previous edition. Keep both paths in the [9.2 trial](../beta92/QA_PLAN.md) intact. See [verification](../../../../docs/VERIFICATION.md).
