# Issue #93 context

## Findings, claim by claim

| Claim | Source found | Outcome |
|---|---|---|
| Era 3 Paris: Leibniz found his π series in Paris | Richard T. W. Arthur's review of the Akademie edition of Leibniz's Paris papers (A VII.3, 1672–1676): "the series named after him which he discovered in the Fall of 1673". MacTutor's Leibniz page: Paris from autumn 1672, series studied on Huygens' advice. | Sourced. Beat 2 now says "in 1673". MacTutor has no date or place for the series (its Pi page credits Gregory first). |
| Era 3 Bologna: the cubic formula reduces the cubic to a quadratic | MacTutor, Quadratic, cubic and quartic equations: Cardan's solution of x³ + mx = n, with x = a − b, 3ab = m, a³ − b³ = n, "is a quadratic equation in a³". | Takeaway reworded: credits Cardano's method, not del Ferro, whose method is lost. |
| Era 3 Toulouse: the correspondence ran to five letters | MacTutor, Blaise Pascal: "This correspondence consisted of five letters and occurred in the summer of 1654." | Sourced (already a listed source; note added). |
| Era 4 Göttingen: the Latin of Gauss's first diary entry | David E. Rowe, EMS Newsletter, September 2016, citing Klein 1903 and Gray 1984: "Principia quibus innititur sectio circuli, ac divisibilitas eiusdem geometrica in septemdecim partes etc." | Sourced; the card's wording matches. One copy (SUB's Gauß-CD) prints "divisibilitatis", which doesn't agree with "geometrica"; kept "divisibilitas". |
| Era 4 London: the title page of the 1843 translation | Project Gutenberg #75107, a transcription of the 1843 offprint: "SKETCH OF THE ANALYTICAL ENGINE INVENTED BY CHARLES BABBAGE, ESQ. By L. F. MENABREA, of Turin, OFFICER OF THE MILITARY ENGINEERS. WITH NOTES BY THE TRANSLATOR." | Changed: the card said "with notes upon the Memoir by the Translator", which is not on the title page. Now "with notes by the Translator" (three lines). |
| Era 4 Halle: the diagonal argument dates from 1891 | MacTutor, The beginnings of set theory: the 1874 proof used nested intervals; the argument used today "is in fact due to Cantor in a later paper of 1891". Wikipedia, Cantor's diagonal argument: Jahresbericht der DMV, vol. 1, 1891, with symbols m and w. | Sourced. |
| Era 4 Göttingen: Euclid builds the triangle, square and hexagon | Euclid's Elements, ed. D. E. Joyce: Book IV, Propositions 2, 6, 11 and 15 (triangle, square, pentagon, hexagon in a circle); Book I, Proposition 1 (equilateral triangle). | Sourced. MacTutor's Euclid page doesn't list Book IV's constructions. |

## Decisions

- Branch fix/issue-93-fact-check from origin/main in the session's own worktree. decided by: user brief
- Sources added under each place in eras.md, in the file's style: a note in brackets naming the claims the source backs. decided by: default (eras.md, How to read this file)
- Non-MacTutor sources used where MacTutor is silent: a scholarly review (Arthur), the EMS Newsletter (Rowe), Joyce's Elements, a Project Gutenberg transcription of the primary source, and Wikipedia. decided by: default
- No question rests on a changed claim, so no question changes; every place keeps 10 questions and its ids. decided by: default

## Gates

- Plan review: skipped (background session, short plan)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

### Round 1 (hg:code-reviewer, external codex; MATERIAL_FINDINGS: false)
1. [major as passed through; a wording nit by the review bar] Bologna takeaway "the cubic formula needs it too" overstated: the quadratic step needs a quadratic solved, not completing the square as such → fixed: "rests on it too".

## Story Evidence

- npm run verify: 65 test files, 887 tests, build OK, after rebasing on origin/main at f22e3d8 (with #97 and #98)
- Browser (playwright-core, local Chrome, npm run dev): London beat 2, Bologna Try it takeaway, Paris beat 2 and Try it takeaway, at 1280x800 and 390x844. No console errors. evidence/laptop.png, evidence/phone.png.
