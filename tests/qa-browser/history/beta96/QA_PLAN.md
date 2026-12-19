# Beta 9.6 · Compare NDL predictions

Run `node --test tests/beta96.test.cjs` and the [staged Chrome procedure](../beta94/QA_PLAN.md). Use synthetic data only. Run the [snapshot trial](../beta95/QA_PLAN.md) with the new controls present.

1. **JB-090** · Settings → Pro → Compare readings → Compare NDL predictions. At 1:30 the two direct estimates should both show 63 whole minutes at 9 m/min, the two surface checks 60. Go back to the trace. Choose Match reference, reopen predictions and pick Deep example. At 0.85 bar with GF high 85 and a 10 m/min ascent, both direct estimates should show 11. The surface checks should show 10 and 9.
2. **JB-091** · In that deep example the first direct failure occurs at an additional 12 minutes in T2. The two surface checks first exceed the threshold at 11 in T2 and 10 in T1. Select Nearest minute. Both direct estimates show 12 and both surface checks 10. The failures stay put. Try the half-minute boundary tests and a wrong coefficient in an isolated copy.
3. **JB-092** · Return to the cursor, switch depth units, change GF high, then seek to 0:00 and 0:01. Confirm surface, then capped with interpolated depth and no reference. Check a keyboard return to the opener, 320 px at 150% text, touch, reload, missing page, no outgoing data, and the separate root edition. Confirm the earlier tissue panel still matches at 4:01 and clears at 4:02. Confirm a recorded page never offers the synthetic matrix.

Ask a reader what each time means and what the comparison can establish. Separate interpretation from physical-device and operational acceptance.
