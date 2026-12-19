# RC1 · One testing address

RC1 label and URL expectations apply to that edition. For a successor, follow the [build identity procedure](../../../../docs/RELEASE.md#identify-the-build-under-test). Retain the redirect and recovery checks. See [current acceptance](../../../../docs/VERIFICATION.md#reading-earlier-tests).

Run the [verification commands](../../../../docs/VERIFICATION.md) from the repository root. Use a fresh preview stage and a private capture directory. Run rc1.cjs only against a stage built with --preview. No real invitations, logs, QR credentials or calls.

1. Open the root in a fresh browser at 320 × 568. Confirm the welcome, Site info and comparison agree on RC1. Keep a tab open during a staged version change. Reopen the original link in a second tab and reload the first. Do not promise automatic replacement of an already open tab.
2. Repeat from beta9/ and beta10/ with and without index.html. Use a synthetic dated shop invitation, an undated original fragment and an old cancellation. Check the intended arrival, correct parking label, no parking action on cancellation, root URL after processing and a fresh example after reload. Back should not re-enter a redirect loop.
3. Try an invalid fragment, a recognized legacy query with a valid invitation, and a harmless version query. Only the last should open the invitation. Check that the next request and its referrer exclude query details. Never paste private URLs into logs.
4. Open the historical offline address, Adventure, a landmark and an orbit. Open each old comparison link. Expect the current root experience or the synthetic comparison at 1:30. Try a missing script. Confirm the manual route remains visible with JavaScript disabled.
5. Create a new link from Pro, open it in another browser and check the copied address excludes old folders. Use the [10.4 exercises](../beta104/QA_PLAN.md) for the ruler, buddy gauge, briefing and emergency panel.
6. In an isolated copy replace the generated comparison with an old synthetic result. Staging must fail. Rebuild, verify both packages and compare served bytes. Rehearse a holding page and recovery without changing either live host.

Record the build, entry kind, actual observations, limitations and first unprompted response separately. Follow the [release procedure](../../../../docs/RELEASE.md) before changing live contents.
