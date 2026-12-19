# Archived through Beta 10.4

Historical record only. Use the [current release procedure](../RELEASE.md) and [current verification plan](../VERIFICATION.md). Earlier destinations, commands, results and pending actions apply to their named builds.

# Local release rehearsal

## Beta 10.4 · Parallel trial

Use a clean staging directory and compare its manifest with the exact reviewed build. Only the site subtree belongs under beta10/ in the preview repository. Verify the other preview paths and original site separately. Check both a fresh visit and a direct invitation under the new prefix. Review the [trial](../../tests/qa-browser/history/beta104/QA_PLAN.md).

For a rollback, verify the preview tip and any later work first. After approval, revert only the beta10/ addition or restore the last accepted package there. Verify the root and beta9/ again. Preserve source history and keep production separate.

## Beta 9.16 · From the logbook to the briefing

Build from the exact checked feature revision. Compare the manifest, including estimates.js and calculators.js, with the staged trial. Keep tools, source notes and private inputs out of the site. Run the [closeout checks](../../tests/qa-browser/history/beta916/QA_PLAN.md). Publish only beta9/ on the separate preview. Check the 9.15 reload, the untouched 8.2 root and working older links. To roll back after approval, check intervening edits and restore just beta9/ from preview 1520046 in a new commit. Recheck the build and both URLs.

## Beta 9.15 · One proposal from the V and back

Stage only the reviewed allowlist. Run the [trial](../../tests/qa-browser/history/beta915/QA_PLAN.md) and check the fresh build against the tested manifest. Preserve 8.2 at the root. For a rollback of this series, review and restore only beta9/ from preview c8ea01f after checking for intervening changes and confirming approval.

## Beta 9.14 · Review the edited swim

Stage only the reviewed allowlist. Run the [trial](../../tests/qa-browser/history/beta914/QA_PLAN.md) and check the fresh build against the tested manifest. Preserve 8.2 at the root. For a rollback of this series, review and restore only beta9/ from preview c8ea01f after checking for intervening changes and confirming approval.

## Beta 9.13 · Edit the swim

Stage only the reviewed allowlist. Run the [trial](../../tests/qa-browser/history/beta913/QA_PLAN.md) and check the fresh build against the tested manifest. Preserve 8.2 at the root. For a rollback of this series, review and restore only beta9/ from preview c8ea01f after checking for intervening changes and confirming approval.

## Beta 9.12 · Team gas scenarios

Stage only the reviewed allowlist. Run the [trial](../../tests/qa-browser/history/beta912/QA_PLAN.md) and check the fresh build against the tested manifest. Preserve 8.2 at the root. For a rollback of this series, review and restore only beta9/ from preview c8ea01f after checking for intervening changes and confirming approval.

## Beta 9.11 · Matched examples

Run the [comparison trial](../../tests/qa-browser/history/beta911/QA_PLAN.md), rebuild from the source commit and compare manifests. Publish only the reviewed static changes under beta9/ on the separate test site. Check a warm 9.10 reload, a fresh Pro launch, synthetic invitation and the unchanged 8.2 root and production site. No engine tools, archives or logs belong in the package. If verification fails, pause and review. Roll back only beta9/ from the separate preview revision 47228ac17e60774ba336bbfa8ef67e7b1b8fe1ba after checking for intervening changes and confirming authorization.

## Beta 9.10 · Difference summaries

Run the [grouping trial](../../tests/qa-browser/history/beta910/QA_PLAN.md) and compare the stage to a clean source rebuild. Publish only the reviewed static delta under beta9/ on the separate preview site. Recheck the previous root 8.2 against df53f80, warm 9.9 reload, guest links and versioned assets. For an authorized rollback reconcile later changes and restore only beta9/ from df53f80 in a forward change. Repeat both edition checks.

## Beta 9.9 · Ascent comparison

Run the [ascent trial](../../tests/qa-browser/history/beta99/QA_PLAN.md) from the verified package and compare the clean rebuild. Publish only the static delta under beta9/ on the separate preview. Check root 8.2 against 8facef6, warm 9.8 reload, both links, the versioned comparison and excluded local paths. For an authorized rollback reconcile later work, restore only beta9/ from 8facef6 in a forward commit and recheck both paths.

## Beta 9.8 · Comparing depth inputs

Run the [depth trial](../../tests/qa-browser/history/beta98/QA_PLAN.md) on the checked synthetic package. Verify smoothing.cjs as a generator input only. Compare manifests with a clean rebuild from committed source. Ship only the reviewed static delta under beta9/ on the separate test site. Verify the entire root against 5517c0b, a warm 9.7 reload, the comparison and all versioned assets. For an authorized rollback reconcile subsequent changes, restore only beta9/ from 5517c0b and repeat both edition checks.

## Beta 9.7 · Synthetic display timing

Follow the [timing trial](../../tests/qa-browser/history/beta97/QA_PLAN.md). Check the clock helper as a generator input only. Rebuild and compare manifests from the verified commit, publish only reviewed changes under beta9/ on the separate test site, and compare every root file against 2001777. Check a warm 9.6 reload, the new Pro display and the original root version. For an authorized rollback reconcile intervening changes, restore only beta9/ from 2001777 and recheck both editions.

## Beta 9.6 · Prediction comparison

Use the [9.6 trial](../../tests/qa-browser/history/beta96/QA_PLAN.md). Build twice from identical inputs, including the matrix helper, and compare the complete manifests. Check the synthetic page through Pro on a fresh load and a warm 9.5 reload. Keep tools, recorded pages and all private inputs out. Deploy only changed static files under beta9/ on the separate trial site. Verify root 8.2 against c13aa2f and the nested edition against the release inventory. To roll back with authorization, reconcile subsequent changes, restore only beta9/ from c13aa2f and repeat both edition checks.

## Beta 9.5 · Tissue snapshots

Use the [9.5 trial](../../tests/qa-browser/history/beta95/QA_PLAN.md) and the 9.4 build procedure below. Verify the generator and its snapshot helper, reproducible compare.html, and absence of the local PNF adapter, log inputs and private HTML from the package. Publish the static delta only under beta9/. Compare all root file hashes against 42fb922 and the nested package against the clean rebuild. Check Pro snapshots on a fresh page and after updating. For an authorized rollback, reconcile later changes and restore only beta9/ from 42fb922, then rerun both edition checks.

## Beta 9.4 · Separate beta9/ comparison

Follow the [stage and test procedure](../../tests/qa-browser/history/beta94/QA_PLAN.md). Use Node 24 and Python 3. Compare the generated compare.html against a second build from committed source. Publish only reviewed beta9/ files to diveplanner-beta. Never copy a generated personal comparison, private inputs or tools. Check every root byte against 6efef65 and verify the nested inventory, link, versioned assets and clean reload on Pages. For an authorized rollback, reconcile subsequent changes, restore only beta9/ from 6efef65 including removal of the new page, then repeat both checks. No production changes.

## Beta 9.3 · Source and local preview only

Build the lab with [these commands](../../tests/qa-browser/history/beta93/QA_PLAN.md). Compare the entire static manifest against 7647a03 (9.2) and verify the previous root alongside it. Neither hosted edition changes. Keep generated files outside the repository. To return to the 9.2 comparison, close the lab and use the existing guide. If a source reversal is needed, review a revert of the research change on the feature branch. No Pages rollback is needed.

## Beta 9.2 timed cove

Stage only the reviewed static package under beta9/ in diveplanner-beta. Check the complete inventory including the new cove module. Compare every other path with ba79159bf34390f55448cb5b1232faa1f49e4182. Keep a root tab open across publication. Verify invitation and reload paths in both editions and the [timed swim](../../tests/qa-browser/history/beta92/QA_PLAN.md). On authorized rollback first reconcile newer changes, then restore only the prior beta9/ tree with a forward commit. Remove the added cove module as part of that restore. Verify both editions and production again.

## Beta 9.1 team preview

Update only beta9/ in diveplanner-beta. Compare the staged inventory and every root file with the prior preview at 4dfc128cfbc7a2a4d584d4e02fa807cde8b9253c. Keep a root client open through publication. Verify both editions, working invitation paths and production isolation. On authorized rollback restore only the prior beta9/ tree, including removal of the new team module, in a forward commit after checking for newer work. Repeat both inventories and the [team trial](../../tests/qa-browser/history/beta91/QA_PLAN.md).

## Beta 9.0 parallel preview

Publish the verified static site only under beta9/ in diveplanner-beta. Preserve every original path and hash at the preview root, previously 63a0b9c091bcf4c2c4a662b147573bc2b8ef6c49. Compare the two complete inventories. No production change. Keep personal and research files outside both sites. See the [two-tab check](../../tests/qa-browser/history/beta9/QA_PLAN.md).

For an authorized rollback first reconcile the current tip. Restore only the beta9/ subtree to its prior state with a forward commit. Preserve any parallel edits. Reverify the full root and production. Newly issued beta9 links would stop resolving if that folder were removed. Existing 8.2 links retain their path.

## Beta 8.2 package

The separate preview advances from 7.3 and includes the 8.0 planner and 8.1 presenter and illustrated stop. Check [all three together](../../tests/qa-browser/history/beta82/QA_PLAN.md). Stage the two example modules. Exclude research tools and personal files. Verify fresh and returning clients against the exact staged hashes, then recheck the original site.

For a separately authorized rollback, restore the prior preview tree at `7cb8c53f241143155c636b866ccb3341823246c1` with a new commit on diveplanner-beta main. Include deletions of new modules. Verify the prior inventory and versioned resources, warm reload, old invitation and original site again. Open tabs may retain newer code. No production branch changes.

## Beta 7.3 package

Use the [guest and cove checks](../../tests/qa-browser/history/beta73/QA_PLAN.md) on the exact candidate. Include the versioned atlas and lazy field guide. Verify a normal reload from 7.2, an old invitation, the guest shortcuts and return from Discover. Compare the preview files to the staged inventory. The prior preview tree is `dc775179cf2e9056a8a335e42dd3bbacddcf286d`. If rollback is needed, restore that tree with an authorized forward commit on the separate preview and repeat the hosted checks. Keep the original Pages source unchanged.

## Beta 7.2 package

Include the basin alongside the detailed grid. Check the versioned stop list and scene modules after a warm reload from 7.1. Verify #place-6 and the return to parking using the [map checks](../../tests/qa-browser/history/beta72/QA_PLAN.md). Confirm the two retired files stay absent. Roll back the separate preview as a unit to its verified 7.1 inventory if required. That version lacks the west bend and its named link. Keep production separate.

## Beta 7.1 package

Stage only the current site. Remove offline.html and src/worksheet.js from the previous preview tree. Confirm both are absent at the host after deployment, including a fresh cache key. Test the original message link, in-tab notes, Home, a warm upgrade from 7.0 and a clean browser using the [release checks](../../tests/qa-browser/history/beta71/QA_PLAN.md). A rollback to 7.0 restores its file features. Existing downloads and open tabs can keep earlier behavior.

Exclude the pressure experiment, tests, development notes and personal data files. Production stays separate.

The Pages source can publish a merge to main. Keep that source unchanged during development. This recipe prepares local artifacts only. A package is neither a deployment nor an operational approval.

## Prepare two independent copies

Use a clean checkout of the exact proposed commit. Record the commit and tree IDs, dependency versions and licenses, and build tools. Use an unused path outside the project for each build.

```sh
work=$(mktemp -d)
python3 tools/stage.py "$work/review"
python3 tools/stage.py "$work/review" --check
node --test --test-isolation=none tests/domain.test.cjs tests/beta6.test.cjs
node --test-name-pattern='^JB-L5 |^V28 |^V47 |^V49 |^V52 |^V53 |^JB-B6-|^JB-G14 ' tests/qa-browser/outing.cjs
```

Follow the [browser instructions](../../tests/qa-browser/README.md) for prerequisites, Firefox and captures. Repeat from a separate clean copy. Compare manifests and site bytes. Retain the exact previous approved package separately with its own manifest, usage rights and deployment record. Compare each package to its own reviewed sources. Regenerate in a new directory on any failure. The manifest detects differences. It cannot establish origin or approval.

- `site/` contains only the explicit application inventory and licenses. Recheck paths, versions and rights whenever sources change.
- `hold/` is a self-contained interruption notice. It reads no invitation, makes no claim about trip status and includes no third-party resources.
- `manifest.json` identifies both sets of bytes. Keep it with the review. Check all files, including additions, against the exact build with `--check`.

## Exercise and decide

V52 intercepts a fictional origin at the project subpath. Test a new arrival, link round trip, interruption notice, already-open tab, legacy parameters and cancellation on return. Separately rehearse the previous package in a fresh context. Cut connectivity after a guest opens the link. An open tab and a downloaded file can outlive a rollback.

Before any real change, compare the live Pages source and access settings with the intended inventory. The existing branch-root configuration can serve files outside `site/`. Staging here does **not** change that configuration. Resolve the publishing layout, cache and upgrade behavior and external exposure before approval. Complete the [release gates](../VERIFICATION.md). Obtain a separate decision for the exact revision, publication method, verification window, fallback and person responsible.

After approval, verify the published path and actual delivered bytes from clean and returning browsers. Check dated invitations, old links, assets and retained in-tab work. Stop distribution for stale or conflicting outings, exposed information, broken briefing controls, misleading limits or inaccessible core tasks.

## Recover

Use the approved change path to restore the previous verified package or the holding page when the previous application is unsuitable. Preserve history and incoming edits. Never assume the historical planner is a safe fallback. Recheck delivered content, old client caches and both fresh and already-open tabs. Communicate any affected outing directly through its organizer. Record timing, mismatches and resolution. Review the cause and repeat affected tests before restoring service.

## Separate testing site

Use the standalone public test repository at the /diveplanner-beta/ project path. Publish only the checked site directory with its own history. Include the empty .nojekyll marker in the verified inventory. The manifest and holding page stay separate. Rebuild and check before each deliberate update. Record the source revision, static commit, served hashes and the unchanged production URL. Development pushes do not update the beta site. To pause a trial after approval, publish the holding page in that same test repository and verify it on fresh visits. Existing downloads remain usable.


For a beta rollback, prepare a new commit using the last verified beta tree, preserving the beta history. Compare the entire package to that tree. Check the live beta tip before publishing, then verify the hosted files. Recheck the original site independently. Leave the production repository and Pages settings alone.

Check the complete URL from a message on a fresh browser. Check the same outing in guest and Pro views, the cove map and the briefing. The package must include the atlas module and exclude handoff notes and test material.

### Returning browsers

For each changed file, update the request URL and any referring resource back to the entry page. Check the loaded scripts and graphics as well as the version label.

Visit the previous beta and keep the tab. After publishing, reload normally. Verify the new label, changed response hashes, usable map and absence of file controls. Repeat in a fresh tab. Record stale results before forcing reload. Check production separately.
