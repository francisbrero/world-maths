# Review guide

## Review bar

A demo web game played in the browser by people learning the history of
mathematics. Speed of build matters more than polish. A broken play loop,
wrong maths, wrong history, and engine code that hard-codes content count.
Performance tuning, edge-case browsers and code style beyond the linter do
not.

## What failure looks like here

1. Engine code that names a specific era, geography, person or question
   instead of reading it from the content data files. (source: storyline.md, Priorities)
2. A change that breaks the end-to-end loop: map shown, geography clicked,
   card opened, answer submitted, result shown. (source: storyline.md, First milestone)
3. An exercise whose stated correct answer is wrong, or that accepts a wrong
   answer or rejects a right one (number formatting, whitespace, case). (source: storyline.md, The concept: the exercise is the core mechanic)
4. A history card with a factual error: wrong date, person, place or
   attribution of a discovery. (source: storyline.md, The concept: the card teaches the history)
5. The two-tries rule not enforced, or progress lost on page reload. (source: storyline.md, The concept)
6. A content file that doesn't match the content schema and fails only at
   runtime instead of in npm run check or npm test. (source: storyline.md, Priorities)
7. Work outside the issue's scope, or later-milestone features (extra
   levels, hints, rotation) built before the walking skeleton works. (source: AGENTS.md, Rules)

## Skip

node_modules/, dist/, package-lock.json, anything oxlint enforces, wording
preferences in docs.

## Nit cap

3
