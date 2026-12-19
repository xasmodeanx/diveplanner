# After RC1 · Outing details and interrupted rehearsals

Historical branch replay. A selected message in the same tab is a technical scenario. Rehearse a real question and a deliberate message separately. Use frozen older examples for walk recognition. See [current acceptance](../../../../docs/VERIFICATION.md#reading-earlier-tests).

Use a disposable copy of this branch and the [browser setup](../../../../docs/VERIFICATION.md#reproduce). Use synthetic messages from [the outing tests](../../outing.cjs). Keep captures outside the checkout. The hosted RC1 preview predates these fixes.

## What to try

1. **Arrival · S1, JB-042, JB-122.** On a 320 × 568 screen open a shore walk. Reopen it from the banner and Plan. Read just the heading, then the details. Repeat with an undecided invitation missing host and meeting, a dive, an old cancellation and an undated original. The dialog name must agree with the outing. Check that an absent time is explicit and that 09:30 carries Mountain time. Only the early invitation should promise meeting details later.
2. **Return · S2, JB-008, JB-020.** Start at the welcome heading, Tab through parking to the entry button and press Enter. Change views and resume. On a phone go from Overview to Adventure with the visible tab. Follow the buddies back to the V and return to exploration. The guide handles post-dive questions separately under JB-049.
3. **Compare · S4, JB-048.** Open the V48 invitation. In Pro change the objective and draft values. Switch US to SI and back. Compare objective, elevation, depth, duration, oxygen and all three pressures in both columns against the fixture. The source numbers and original units must survive.
4. **Turn the phone · S5, JB-038, JB-065, JB-066.** Enter a distinctive private note, enlarge the cards, choose the last stop on the second card and scroll halfway down. Send a change into the same tab, then a damaged link. Repeat during the group map, behind its closed cover and on pause. The cover must hide both outings, the map and notes. Escape must keep it covered. Choose **Keep my place**, stop sharing, return privately and resume. Check the passage, stop, focus and note. A set-aside link is available only from its original message.
5. **Switch outings · S5/S6.** Send a change and then a cancellation. Stop sharing and choose **Open link**. Only the cancellation opens. The old bookmark must be gone. Open a damaged link during another rehearsal and expect a labeled example. Repeat after Finish and check there is no place to keep.

## Repeat the automated selection

From the repository root with Playwright and Chrome configured, run the following command.

```sh
CAPTURES="$(mktemp -d)" node --test --test-name-pattern='^V06 V08|^V38 |^V42 |^V48 |^V49 |^JB-G1 G2 G3 |^JB-G13 personal|^JB-G14 a single|^JB-B6-1 |^JB-060 missing|^JB-063 |^JB-065 |^JB-119 JB-120' tests/qa-browser/outing.cjs
```

For the compatibility check, use another disposable copy with only index.html restored from `966b483`. Run the same command with the pattern `^JB-065 keep|^JB-065 a finished`. Run the staged workshop and old-link checks in [verification](../../../../docs/VERIFICATION.md#reproduce) on the current branch files. Keep the [original failures](../../../../docs/VERIFICATION.md#walkthrough-results-on-rc1) separate from retests.

The browser exercises focus and accessible names. Listen on a real phone and repeat the handoff with a guide before accepting spoken output or group privacy in the field.
