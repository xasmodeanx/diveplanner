# Beta 9.5 · Inspect tissue snapshots

Use the [staged comparison tests](../beta94/QA_PLAN.md) and run `node --test tests/beta95.test.cjs`. Staging builds synthetic data only. Keep personal traces and private builds out of the project.

1. **JB-087** · Check a synthetic six-record snapshot. Confirm pressure values, byte order and timestamps. Reject incomplete or misordered records, unsafe gas assumptions and absent clock offsets. The public app never opens a log.
2. **JB-088** · From Settings → Pro → Compare readings select Tissue snapshots. At 4:01, the synthetic T1 snapshot and five-minute experiment agree by construction. The four-minute replay is 0.0999 bar higher. Both histories use the same air and surface pressure. Compare all 16. The starting snapshot is initialization only. A new observation must never overwrite subsequent replay.
3. **JB-089** · Check 4:01, 4:02 and 4:01 again. At 4:01 depth is interpolated, the snapshot is available and no reference NDL is present. At 4:02 there is no snapshot. Change pressure and GF, inspect the selected instant and return to the trace. Test T16 with keyboard and touch at 320 px and 150% text. Confirm the existing comparison still opens on 1:30 and the previous edition remains usable.

Ask a new reader which values they would compare and what is still unknown. A shared model cannot demonstrate device equivalence. Record human feedback separately.
