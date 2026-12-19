# Release and rollback

There is one [test site](https://xasmodeanx.github.io/diveplanner-beta/). The [production site](https://xasmodeanx.github.io/diveplanner/) changes when the source repository’s main branch publishes. Opening a pull request keeps production unchanged. Candidate review and authorization to promote are separate decisions.

| Repository | Pages source | Intended contents |
| --- | --- | --- |
| xasmodeanx/diveplanner-beta | main, root | Exact preview site subtree including .nojekyll and five compatibility pages |
| xasmodeanx/diveplanner | main, root | Tracked application including the generated comparison. The Pages build uses [_config.yml](../_config.yml) to exclude development files. |

## Build a candidate

1. Identify both live branch tips, Pages settings, open PRs and the intended candidate. Record the previous known-good revisions and homepage digests before any change. Confirm the production diff and preserve any independent work.
2. Use a clean checkout. Update the displayed edition, changed asset keys including lazy imports, comparison template, tests and release notes together. Keep each new label unique.
3. Generate the public comparison only from the fixed synthetic command below. Check the exit status before replacing the tracked file. Stage both packages into fresh directories outside the checkout.

```sh
set -eu
out=$(mktemp -d)
node tools/compare.cjs > "$out/compare.html"
cmp "$out/compare.html" compare.html
python3 tools/stage.py "$out/release"
python3 tools/stage.py "$out/release" --check
python3 tools/stage.py "$out/trial" --preview
python3 tools/stage.py "$out/trial" --preview --check
```

When intentionally regenerating after an edit, inspect the difference, copy the verified output into the root and rerun the checks. Reject an unexpanded template, symlink, private trace or additional file. The manifest maps paths to SHA-256 digests. Store it with the test record outside the served directory.

## Identify the build under test

The phone preview for this revision uses the label *Explore 2* and asset key *Explore2*. The preceding preview was Explore 1 from source `8adbcfd` on beta commit `0a27830`. Use the dedicated test site for phone review. Production remains on its existing version. The RC1 trial at `966b483` and the later branch are different inputs. The branch changed app, guide, outing and presenter scripts under the same RC1 asset keys. Never use the visible label alone to identify a test result. Record the source revision, package digest, host and observed label. A cache collision is a risk to check on a returning device.

For an exact RC1 replay keep its literal expectations. Before testing a successor for release, reconcile the chosen label and asset keys with `index.html`, the comparison generator, the generated page and the assertions in `tests/qa-browser/rc1.cjs`, `compare.cjs` and `outing.cjs` in that directory. Check the exact expected label and comparison URL on the staged site, including after a warm reload. A generic match for any edition would miss a stale page. Keep the redirect and privacy exercises for every candidate.

## Test and publish the preview

For every working branch commit, push the checked revision and publish its preview to beta for phone review. Verify the live build before calling it ready. If the site files are identical, verify the existing deployment against the new package and record the matching source revision. Keep production promotion separate.

Run the [current verification steps](VERIFICATION.md) and the [redirect and recovery trial](../tests/qa-browser/rc1/QA_PLAN.md) for the identified build. Inspect the exact staged tree, outgoing changes, licenses and private data exclusions. Refresh the preview checkout. Confirm the remote owner and expected parent again. Stop on divergence. Replace only the reviewed tracked site inventory with the contents of `trial/site`, including dotfiles. Exclude the manifest, holding page, test fixtures and tools. Review additions and deletions. Commit the verified tree with the source revision in its message. Push only the intended revision to the preview repository. Never rewrite shared history.

Wait for a successful Pages build for that exact commit. Compare the served home page, entry documents and every visible asset against the manifest. Recheck production independently. In a fresh browser and a returning tab verify the selected edition, the guest proposal, an old cancellation, Adventure, Free swim, Pro and the synthetic comparison. Retain the old live revision until these checks finish. When a push is interrupted, inspect the remote and build before retrying.

### Retired addresses

The original preview root now serves the candidate. Both `beta9/` and `beta10/` serve small redirect documents. Their `index.html` variants and the earlier `offline.html` lead to the root. The two nested comparison pages lead to the root comparison. These are client-side replacements. There is no permanent HTTP redirect or way to replace an already open, cached page remotely. JavaScript-disabled guests get a manual link. Reopen the original message with JavaScript to recover its invitation. A local file saved on a phone is outside the site’s control.

## Before promoting the source PR

- Verify the actual merge candidate against current main. Repeat full regression, resolve the [open gates](../ROADMAP.md) and obtain a separate production decision. A branch update changes the PR head and reopens affected evidence.
- Rehearse the production Pages build with compatible Jekyll and GitHub Pages settings. Confirm that application files match the release manifest apart from the packaging-only .nojekyll marker. Check the vendor directory, comparison, license and absence of tools, tests and engineering docs. A static preview cannot prove this build. Investigate unexpected generated pages. Confirm search indexing policy before changing the candidate’s noindex setting.
- After an approved merge verify the deployed commit, production path and invitation writer against the production URL. Reopen an actual original-format synthetic message there. Never redirect production visitors to the test host.

## Recover

If a guest sees another outing, sensitive data appears, the build mixes versions or the app fails to start, halt promotion. Keep the source and preview histories. Identify the affected host and intervening work. With deployment authorization restore the last verified tree through a new commit. Prefer the last good single-root package with the redirect files retained. The pre-RC preview commit `9df5926` restores three old versions if reverted wholesale. Use it only if explicitly reverting the consolidation. For production use a reviewed revert PR against the actual merge, with the pre-merge tree as the comparison point.

If serving the application would mislead guests, use the staged holding page after approval. Keep the redirect entry points and route comparison visits to the same notice. Check the notice consumes no invitation. Restoration cannot alter already open tabs. Verify build identity, hashes, warm reload, direct links and both hosts again. Record impact and prevention before resuming.

[Prior release notes](history/RELEASE.md) are historical evidence only.
