# Shore 1 review

In `xasmodeanx/diveplanner` on `feature/juniper-shore`, compare the modeled shore with the December observations. Keep Plan 4a on production.

Five [guide views](docs/GUIDE.md#compare-the-shoreline) show the pullout, V, point, wall and view north from the surface above the pickup. The split and the cliff point are distinct. The reported bearing supplies a direction only. The [illustrated shelves](docs/TERRAIN.md#december-shoreline) leave the surveyed bed and ruler independent of the new rock. The example level stays fixed.

Use Node 24 and Python 3 for [local checks](AGENTS.md#try-a-change-locally) and Chromium with Playwright for [shore checks](tests/qa-browser/shore/QA_PLAN.md). All 137 Node, 11 critical and five shore cases passed. Of 35 outing cases, 31 passed together and four timed out, then passed separately. The [verification record](docs/engineering/VERIFICATION.md#shore-review) covers the road and zoom fixes, cached upgrades, the existing proof units discrepancy and repeatability limits.

Check the review PR for deployment evidence. Next, compare the five views on the [single beta](https://xasmodeanx.github.io/diveplanner-beta/) on a phone with a local observer. Site recognition, accessibility on physical devices, actual submerged detail and field accuracy remain open. Follow the [release procedure](docs/RELEASE.md) before any promotion. Retire this note in the reviewed cleanup before merge.
