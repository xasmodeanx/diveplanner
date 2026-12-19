# Beta 9.7 · Refresh timing

Run `node --test tests/beta97.test.cjs` and the [staged Chrome procedure](../beta94/QA_PLAN.md). Include the [prediction](../beta96/QA_PLAN.md) and [snapshot](../beta95/QA_PLAN.md) checks.

1. **JB-093** · Settings → Pro → Compare readings → Try a slower NDL display. At 1:30 with a four-second interval, the model shows 63 minutes and T5. The display still has 66 and T6 from 1:28. The difference is three minutes. The separate reference shows 62. Step forward one second. Expect no reference, a 61-minute estimate and the same 66-minute display. At 1:32 both read 59. Step back to 1:31 and try five seconds. Expect 63 from 1:30.
2. **JB-094** · Change only the refresh interval. Verify the selected second and reference never move. Test a missing reference at 4:01, caps at 1:14, start and end surface, and identical numbers with different times at 2:01. Switch GF high and pressure. The current GF view and locally generated recorded pages hide the timing panel. Confirm the keyboard can operate the panel and that both timestamps and values remain legible at 320 px with 150% text.
3. Try switching examples, opening both prior panels, a missing comparison page and a warm reload. Verify updated assets and the exact versioned URL, the earlier root edition, no draft changes and no personal data in the public build.

Ask a guide to explain the two clocks and what they expect after advancing a second. A synthetic pause cannot establish when a dive computer updates.
