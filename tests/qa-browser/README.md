# Browser regression plans

**[Shore 1 · From land and water](shore/QA_PLAN.md)** · Run [the staged browser checks](shore.cjs) and [terrain tests](../shore.test.cjs). Inspect all five viewpoints, turn the phone, measure, change the water level, interrupt graphics loading and check the recovery from an older page or invitation reader.

For Shore 1 run the [browser filter and current commands](../../docs/engineering/VERIFICATION.md#browser-replay). Use the Plan 4a exercise for current Pro behavior. Previous partial invitations, speaker handoffs, question notes and scenario selectors belong to historical checks. Use the current staged workshop and standalone comparison scripts.

**[Plan 4a · One visit](explore/QA_PLAN.md)** · The current phone sequence covers packing, park entry, emergency contacts, guest arrival, the cove, Free swim and one Pro plan. Run [delivery](delivery.cjs) against the staged root. Use `413fa58` for the prior draft, old URLs and earlier test selectors.

Run [the focused checks](critical.cjs) in a disposable browser with Playwright available to Node. The test intercepts requests locally and substitutes a shared destination. Check the [expected observations and recovery](../../docs/engineering/VERIFICATION.md#correction-replay). The older suite names keep their original Plan 4 filter for repeatability.

For retired workflows use the [original test index](../../docs/HISTORY.md#browser-exercises) with the corresponding source revision. The unfiltered outing file includes retired selectors.
