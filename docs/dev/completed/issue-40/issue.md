# #40 Göttingen and Halle pins touch on a phone (Era 4)

Labels: engine

## Context

From #29 (PR #39). On a 390px-wide screen, the Göttingen and Halle dots (about 2 degrees apart) touch, so the Göttingen name reads as Halle's. The names themselves don't overlap.

## Goal

Keep every pair of dots visibly apart at phone width: for example a higher zoom cap for tight clusters, nudging overlapping dots apart with a leader line to the true spot, or a cluster dot that expands on tap. Pick the simplest that works for every era.

## Acceptance criteria

- [ ] On every level at 390x844 and 1280x800, no two dots touch and every name sits clearly by its own dot; screenshots in the PR.
- [ ] The content test from #39 also checks dot spacing.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: #48

Comments: none
