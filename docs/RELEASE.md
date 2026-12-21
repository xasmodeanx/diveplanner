# Release and rollback

There is one [test site](https://xasmodeanx.github.io/diveplanner-beta/). The [production site](https://xasmodeanx.github.io/diveplanner/) changes when the source repository’s main branch publishes. Opening a pull request keeps production unchanged. Candidate review and authorization to promote are separate decisions.

| Repository | Pages source | Intended contents |
| --- | --- | --- |
| xasmodeanx/diveplanner-beta | main, root | Exact preview site subtree including .nojekyll |
| xasmodeanx/diveplanner | main, root | Tracked application including the generated comparison. The Pages build uses [_config.yml](../_config.yml) to exclude development files and disable the default theme. Without `theme: null`, Pages adds an unused `assets/css/style.css` outside the manifest. |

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

**Shore 1** uses asset key **Shore1**. The owner [accepted it for operations](engineering/VERIFICATION.md#owner-acceptance) and authorized promotion through [PR #3](https://github.com/xasmodeanx/diveplanner/pull/3). The reviewed application came from [source 71d8de0](https://github.com/xasmodeanx/diveplanner/commit/71d8de008d4dc3ef79eb020ea469b97265a6a2c1) on `feature/juniper-shore`. The [beta build](https://github.com/xasmodeanx/diveplanner-beta/actions/runs/50724054675) published [beta commit d5f678d](https://github.com/xasmodeanx/diveplanner-beta/commit/d5f678d7e5e6d0ab46a32e15f90a62f182780ea0). Match both staged packages to manifest SHA-256 `2f39c410d9dbf209f962751ce12091eb244c4bfd6b1666a1ca2dcf87ccf40432`. The 68 served files include the license and vendor files. The package marker stays out of production.

For this promotion the rollback reference is Plan 4a, main `3615369c693ff86e1e0f6f9c809baed99450e48e`, homepage SHA-256 `8ff7fd86d702d453c93cd0b6736d619732746190303778d360be6f1b5eb73203`. The Shore 1 homepage SHA-256 is `e2e1c0f4996d8238e49a05b92b661e22036dc6815919a0bf684c29ca1c1e95dd`. Keep the existing indexing policy. Compare [the production deployment](https://github.com/xasmodeanx/diveplanner/deployments/github-pages) to the actual merge. Use the PR for the final deployment and invitation checks. Reconfirm live tips and authority before recovery.

For the preceding review, match the [beta deployment](https://github.com/xasmodeanx/diveplanner-beta/deployments/github-pages) to its [site commit](https://github.com/xasmodeanx/diveplanner-beta/commits/main/). The commit message records the source revision and package manifest. Check the [shore replay](engineering/VERIFICATION.md#shore-review) and the review PR for the verified host result. A welcome label alone cannot establish the exact revision.

The earlier maintenance build used **Plan 4a** and asset key **Plan4a**. Production publishes the main root automatically. That release left the beta alone. Its previous production source was `0d0a64ac2109ad5566da63f70adcd6a43be1460c` with homepage SHA-256 `b40ec48aefb5dda6645496eaa00648c2408fcd090e40b5484bb115bff984d1f3`. See the [correction replay](engineering/VERIFICATION.md#correction-replay). Confirm the live build and rollback authority before intervening.

The earlier approved release uses *Plan 4* and asset key *Plan4*. The owner authorized [PR #1](https://github.com/xasmodeanx/diveplanner/pull/1) on 19 December 2026. See [the reviewed source, preview and manifest](engineering/VERIFICATION.md#owner-acceptance). Preserve the existing indexing policy. For that promotion the rollback reference is main `9f97ccaa758f990cc02738069677ff44100d2b2a` with homepage SHA-256 `ef451d0d68b4b6ea4ba21522d71d71db3233d1432c2e5ae0d466ee830b461092`.

The historical [Plan 4 deployment](https://github.com/xasmodeanx/diveplanner/actions/runs/50543997387) completed at merge `0d0a64a`. The release check recorded 67 matching public files across 122 URLs, nine excluded paths absent and a guest proof match with aligned display settings. See [later findings](engineering/VERIFICATION.md#findings-and-gaps) before reusing the evidence.

For a future authorized promotion record the merge revision, Pages build status, observed public file hashes and invitation result together. The [production deployment history](https://github.com/xasmodeanx/diveplanner/deployments/github-pages) identifies the published revision. Check that the deployed tree matches the tested merge before closing the release.

For the original RC1 only, keep its historical expectations. Before testing a successor for release, reconcile the chosen label and asset keys with `index.html`, the comparison generator, the generated page and the assertions in `tests/qa-browser/delivery.cjs`, `compare.cjs` and `outing.cjs` in that directory. Check the exact expected label and standalone comparison URL on the staged site, including after a warm reload. A generic match for any edition would miss a stale page. Keep the current-link and privacy exercises for every candidate.

## Test and publish the preview

When working branch and beta publication are authorized, push every checked working branch commit and update beta for phone review. Verify the live build before calling it ready. If the site files are identical, verify the existing deployment against the new package and record the matching source revision. Keep production promotion separate.

Run the [current verification steps](engineering/VERIFICATION.md) and the [delivery check](../tests/qa-browser/delivery.cjs) for the identified build. Inspect the exact staged tree, outgoing changes, licenses and private data exclusions. Refresh the preview checkout. Confirm the remote owner and expected parent again. Stop on divergence. Replace only the reviewed tracked site inventory with the contents of `trial/site`, including dotfiles. Exclude the manifest, holding page, test fixtures and tools. Review additions and deletions. Commit the verified tree with the source revision in its message. Push only the intended revision to the preview repository. Never rewrite shared history.

Wait for a successful Pages build for that exact commit. Compare the served home page, entry documents and every visible asset against the manifest. Recheck production independently. In a fresh browser and a returning tab verify the selected edition, the guest proposal, a rejected fragment, Adventure, Free swim, Pro and the synthetic comparison. Retain the old live revision until these checks finish. When a push is interrupted, inspect the remote and build before retrying.

Include [partial updates](../tests/qa-browser/shore/QA_PLAN.md#interruptions-and-delivery). A cached page may ask for fresh files under an older asset key. The entry check can retry the same address once with the current edition query before opening an invitation. A browser's connection signal cannot guarantee a successful request or a fresh script. Verify the original link again with a working connection. Rehearse the previous package on isolated copies.

### Retired addresses

Older trial paths including `beta9/`, `beta10/` and `offline.html` are retired. Serve only the root package. Verify old paths are absent from the manifest and published tree. No forwarding or migration. The old procedure remains at `413fa58`.

## Before promoting the source PR

- Verify the actual merge candidate against current main. Repeat full regression, resolve the [release decisions](engineering/ROADMAP.md) and obtain a separate production decision. A branch update changes the PR head and reopens affected evidence.
- Rehearse the production Pages build with compatible Jekyll and GitHub Pages settings. Confirm that application files match the release manifest apart from the packaging-only .nojekyll marker. Check the vendor directory, comparison, license and absence of tools, tests and engineering docs. A static preview cannot prove this build. Investigate unexpected generated pages. Confirm search indexing policy before changing the candidate’s noindex setting.
- After an approved merge verify the deployed commit, production path and invitation writer against the production URL. Reopen a current synthetic invitation there. Never redirect production visitors to the test host.

## Recover

If a guest sees another outing, sensitive data appears, the build mixes versions or the app fails to start, halt promotion. Keep the source and preview histories. Identify the affected host and intervening work. With deployment authorization restore the last verified tree through a new commit. Use the last verified single-root inventory. Keep retired destinations out. For production use a reviewed revert PR against the actual merge, with the pre-merge tree as the comparison point.

If serving the application would mislead guests, use the staged holding page after approval. Route comparison visits to the same notice. Check the notice consumes no invitation. Restoration cannot alter already open tabs. Verify build identity, hashes, warm reload, direct links and both hosts again. Record impact and prevention before resuming.

[Prior release notes](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/docs/history/RELEASE.md) are historical evidence only.
