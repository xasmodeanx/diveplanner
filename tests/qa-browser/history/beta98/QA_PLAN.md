# Beta 9.8 · Depth averaging

Use `node --test tests/beta98.test.cjs` and the [staged Chrome procedure](../beta94/QA_PLAN.md) with Node 24, Python 3 and Playwright. Keep the [timing trial](../beta97/QA_PLAN.md) open for comparison.

1. **JB-095** · From Settings → Pro → Compare readings, open What if we average the depth? Under default assumptions the Descent, Level and Ascent buttons move the cursor to 1:30, 2:10 and 10:10. The three model estimates in minutes should read 63/70/68, 31/31/31 and 27/25/26. Changing between ft and m preserves the estimates.
2. **JB-096** · At 1:30 the four-second display holds 66 minutes from 1:28. Averaging produces 70 minutes using the state at 1:30. Change interval, pressure and high factor one at a time. Only the latter two can change the depth trial. At 10:10 and GF high 75 the simple mean predicts 17. Try the same second at sea level and check for 31. The deep example remains independent.
3. **JB-097** · At 1:31 the averaging rows clear. Return one second and verify recovery. Try the missing observation at 4:01, both surface endpoints, before 0:10 and the cap at 1:14 with Match reference. Check keyboard and touch at 320 px with 150% text. Switch to Current GF, then back. Check a synthetic recorded-mode page, no storage, failure recovery and both hosted editions.

A first reader should be able to explain why depth averaging changes the direction of the gap. Ask what stayed fixed. Verify the new generator helper cannot be substituted via a symbolic link. Keep private builds and real logs out of the staged package.
