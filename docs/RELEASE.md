# Local release rehearsal

## Beta 7 package

Check the new conditions module, versioned scene modules, SVG day and moon views, diver-free log background and the portable file. Compare a warm Beta 6 visit after reload with a clean guest arrival. For rollback, restore the verified Beta 6.0 static tree in a new commit on the separate preview host and recheck the served files. Both versions read timed invitations. Reopen the original message to restore the outing. Existing downloads retain their embedded version.

## Beta 6 package

The separate beta uses only the verified site/ contents. Compare with a second build from the exact source commit. Exclude the pressure experiment, tests, development notes and personal data files. Check the published root, versioned scripts, styles, art, dynamic scene imports and standalone HTML. Check an existing tab and a fresh visit. A rollback to 5.3 will not read timed v2 links. Retain the original message and use direct guide contact if rollback is necessary. Production stays separate.

The Pages source can publish a merge to main. Keep that source unchanged during development. This recipe prepares local artifacts only. A package is neither a deployment nor an operational approval.

## Prepare two independent copies

Use a clean checkout of the exact proposed commit. Record the commit and tree IDs, dependency versions and licenses, and build tools. Use an unused path outside the project for each build.

```sh
work=$(mktemp -d)
python3 tools/stage.py "$work/review"
python3 tools/stage.py "$work/review" --check
python3 tools/portable.py "$work/Juniper.html"
node tests/domain.test.cjs
PORTABLE="$work/Juniper.html" node tests/qa-browser/outing.cjs
```

Follow the [browser instructions](../tests/qa-browser/README.md) for prerequisites, Firefox and captures. Repeat from a separate clean copy. Compare manifest and portable file bytes. Retain the exact previous approved package separately with its own manifest, usage rights and deployment record. Compare each package to its own reviewed sources. Regenerate in a new directory on any failure. The manifest detects differences. It cannot establish origin or approval.

- `site/` contains only the explicit application inventory and licenses. Recheck paths, versions and rights whenever sources change.
- `hold/` is a self-contained interruption notice. It reads no invitation, makes no claim about trip status and includes no third-party resources.
- `manifest.json` identifies both sets of bytes. Keep it with the review. Check all files, including additions, against the exact build with `--check`.

## Exercise and decide

V52 intercepts a fictional origin at the project subpath. Test a new arrival, link round trip, interruption notice, already-open tab, legacy parameters and cancellation on return. Separately rehearse the previous package in a fresh context. Test saved HTML without a connection. An open tab and a downloaded file can outlive a rollback.

Before any real change, compare the live Pages source and access settings with the intended inventory. The existing branch-root configuration can serve files outside `site/`. Staging here does **not** change that configuration. Resolve the publishing layout, cache and upgrade behavior and external exposure before approval. Complete the [release gates](VERIFICATION.md). Obtain a separate decision for the exact revision, publication method, verification window, fallback and person responsible.

After approval, verify the published path and actual delivered bytes from clean and returning browsers. Check dated invitations, old links, assets and offline download behavior. Stop distribution for stale or conflicting outings, exposed information, broken briefing controls, misleading limits or inaccessible core tasks.

## Recover

Use the approved change path to restore the previous verified package or the holding page when the previous application is unsuitable. Preserve history and incoming edits. Never assume the historical planner is a safe fallback. Recheck delivered content, old client caches and both fresh and already-open tabs. Communicate any affected outing directly through its organizer. Record timing, mismatches and resolution. Review the cause and repeat affected tests before restoring service.

## Beta 5 · Separate testing site

Use the standalone public test repository at the /diveplanner-beta/ project path. Publish only the checked site directory with its own history. Include the offline HTML and the empty .nojekyll marker in the verified inventory. The manifest and holding page stay separate. Rebuild and check before each deliberate update. Record the source revision, static commit, served hashes and the unchanged production URL. Development pushes do not update the beta site. To pause a trial after approval, publish the holding page in that same test repository and verify it on fresh visits. Existing downloads remain usable.


For a beta rollback, prepare a new commit using the last verified beta tree, preserving the beta history. Compare the entire package and its offline document to that tree. Check the live beta tip before publishing, then verify the hosted files. Recheck the original site independently. Leave the production repository and Pages settings alone.

Check the complete URL from a message on a fresh browser. Check the same outing in guest and Pro views, the cove map and the standalone guide. The package must include the atlas module and exclude handoff notes and test material.

### Returning browsers

For each changed file, update the request URL and any referring resource back to the entry page. Beta 5.3 uses a version query for the stylesheet, greeting, diver sheet, UI, story and pose scripts and offline download. The portable builder consumes the suffix when embedding local files. A future change to a different resource needs its own cache check.

Visit the previous beta before publishing. Keep the tab and its cache. After publishing, reload normally and confirm the new label, changed response hashes, usable map and downloaded edition. Compare the download with the staged file and open it offline. Repeat from a fresh tab. If the old entry page persists, record that result before trying a hard reload. Verify the original production page separately.
