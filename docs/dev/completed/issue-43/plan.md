# Plan: issue #43, fact check of Eras 4 and 5

## Summary
PRs #37 and #36 listed claims that are true but not on the MacTutor pages eras.md cited. For each one, find a source (MacTutor topic pages first) and add it to eras.md, or reword the claim and any question that rests on it.

## Scope check
- Content only: docs/content/eras.md and the Era 5 level file. No engine change (REVIEW.md failure 1).
- Every location keeps 10 questions with a hint and an explanation; question ids unchanged (REVIEW.md failures 3, 4, 6).

## Steps
1. Look up each claim: MacTutor topic and biography pages, then Wikipedia, the IMU.
2. Sourced claims: add the source to the location's Sources line in eras.md, with a bracketed note of what it backs.
3. Claims the sources contradict or don't support: reword the card, question and eras.md entry.
4. npm run verify.

## Decisions
- Fermat's marginal note: MacTutor says around 1630, most sources around 1637. Reword the years-open question to "in the 1630s" with "About 360 years" options.
- Shimura "refining" the conjecture: MacTutor's Fermat's last theorem page credits "further work by Weil and Shimura". Reword to Shimura and Weil.
- Fermat's n = 4 proof: MacTutor says his surviving proof (the area of a right triangle is not a square) easily gives n = 4. Reword the prompt to "a proof Fermat left settles the case n = 4".
