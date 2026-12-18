# Juniper Breaks release notes

## Unreleased

- Outing details identify a shore walk, an undecided visit, an original plan and a cancellation. An undated plan no longer promises a meeting.
- Guides can keep their place when a new link arrives during a rehearsal. Opening the link ends the rehearsal.
- The [requirements register](docs/REQUIREMENTS.md) pairs each item with an explanation and its purpose. [Verification](docs/VERIFICATION.md) records the checks and the original walkthrough failures.

## RC1 · Candidate for phone and guide testing

[Open the candidate](https://xasmodeanx.github.io/diveplanner-beta/) · [How to test](tests/qa-browser/rc1/QA_PLAN.md)

The guided Adventure, free exploration, guest Plan, private rehearsal and example calculators come together in one test build. The existing production site stays available during review.

### Changes since 10.4

- One test address replaces the side-by-side builds. Earlier preview links lead to the current guide or comparison. New links use the current host and directory.
- The parking link identifies the lake parking area even while an invitation loads. Check your guide’s message for the actual meeting.
- The checked-in comparison contains the same synthetic data as the staged page. A stale page blocks packaging.
- The reference swim has an end-pressure regression check. The numerical model and dive route are unchanged.

### For people with older messages

Reopen the message to reload its details. Original-format plans have no meeting date. Historical cancellation notices still open as cancellations. The guide sends changes directly. File transfer, online trip management and logging remain outside the app.

Read the [acceptance gates](ROADMAP.md) before promotion. Earlier engineering decisions remain in the [design record](docs/DESIGN.md).
