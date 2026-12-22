## Summary

Closes #93. The Era 3 and Era 4 game card sessions flagged seven claims they couldn't find on the pages listed in `docs/content/eras.md`. Each one now has a source in eras.md. Two card strings change and one gets a date. No question rests on a changed claim, so every place keeps its 10 questions and their ids. There's no engine change.

| Claim | Source | Outcome |
|---|---|---|
| Paris (Era 3): Leibniz found his π series in Paris | Richard T. W. Arthur's review of the Akademie edition of Leibniz's Paris papers (1672–1676): he found the series "in the Fall of 1673" | Sourced. Beat 2 now says "in 1673". |
| Bologna: the cubic formula reduces the cubic to a quadratic | MacTutor, *Quadratic, cubic and quartic equations*: in Cardano's solution of x³ + mx = n, x = a − b with 3ab = m and a³ − b³ = n gives "a quadratic equation in a³" | Takeaway reworded to credit Cardano's method. Del Ferro's own method is lost. |
| Toulouse: the correspondence "ran to five letters" | MacTutor, *Blaise Pascal*: "This correspondence consisted of five letters and occurred in the summer of 1654" | Sourced. |
| Göttingen: the Latin of Gauss's first diary entry | David E. Rowe, *EMS Newsletter*, September 2016 (after Klein 1903 and Gray 1984) | Sourced. The card's Latin matches. |
| London: the title page of the 1843 translation | Project Gutenberg #75107, a transcription of the 1843 offprint: "… By L. F. Menabrea, of Turin, Officer of the Military Engineers. With notes by the Translator." | **Changed.** The card read "with notes upon the Memoir by the Translator", which isn't on the title page. It now reads "with notes by the Translator". |
| Halle: the diagonal argument dates from 1891 | MacTutor, *The beginnings of set theory* (the 1874 proof used nested intervals; today's argument is "due to Cantor in a later paper of 1891"); Wikipedia, *Cantor's diagonal argument* (Jahresbericht der DMV, vol. 1) | Sourced. |
| Göttingen: Euclid builds the triangle, square and hexagon | Euclid's *Elements*, ed. D. E. Joyce: Book IV, Propositions 2, 6, 11 and 15, and Book I, Proposition 1 | Sourced. MacTutor's Euclid page doesn't list Book IV's constructions. |

**What changes on screen**

- **London, beat 2:** the artifact has three lines, ending "with notes by the Translator". The alt text matches.
- **Bologna, Try it takeaway:** "Completing the square solves any quadratic, and the cubic formula rests on it too: Cardano's method turns x³ + mx = n into a quadratic, solves that, then takes cube roots."
- **Paris, beat 2:** "One of them, in 1673: π = 4 − 4/3 + …" (48 words, within the limit of 50).

## Decisions I made (change any)

1. **Sources other than MacTutor where MacTutor says nothing.** MacTutor has no place or date for Leibniz's series (its *Pi* page credits Gregory first), no Latin from the diary, no 1843 title page and no list of Book IV's constructions. For those I used a scholarly review, the EMS Newsletter, Joyce's edition of the Elements, a transcription of the primary source and Wikipedia.
2. **The London artifact follows the printed title page.** It drops "Esq." and "Officer of the Military Engineers" to stay within the 32-character line limit, as before.
3. **The Bologna takeaway credits Cardano, not "del Ferro and Cardano".** Cardano published the method and credited del Ferro, but how del Ferro found it is unknown.
4. **Gauss's Latin keeps "divisibilitas".** One copy (the Göttingen library's Gauß-CD page) prints "divisibilitatis", which doesn't agree with "geometrica". Rowe, quoting Klein and Gray, has "divisibilitas".

## Evidence

Headless Chrome (playwright-core) against `npm run dev`, with progress set so each era is open. These are the changed screens: London beat 2, the Bologna Try it takeaway, and Paris (Try it takeaway on a laptop, beat 2 on a phone). There were no console errors.

<img src="https://github.com/francisbrero/world-maths/blob/d660d41adf65602df2464953439a9bb6f2579bc9/docs/dev/completed/issue-93/evidence/laptop.png?raw=true" width="720">

<img src="https://github.com/francisbrero/world-maths/blob/d660d41adf65602df2464953439a9bb6f2579bc9/docs/dev/completed/issue-93/evidence/phone.png?raw=true" width="720">

- **`npm run verify`:** passes with 65 test files and 887 tests, after rebasing on origin/main at f22e3d8 (with #97 and #98).
- **Engine:** `git diff --stat origin/main...HEAD -- src/engine` is empty.

Size: S. Two level files change by two lines each, eras.md by six source lines, plus the state folder.

## Review

`hg:code-reviewer` (Codex), one round, MATERIAL_FINDINGS false. It re-checked all seven sources against the live pages and PDFs, and re-derived the quadratic in a³. Fixed:
- The Bologna takeaway said the cubic formula "needs" completing the square. The quadratic step needs a quadratic solved, not that one method, so it now says the formula "rests on it too".

## Follow-ups (not blocking)

- **Where Gauss found the 17-gon.** Several secondary accounts say Gauss's 1819 letter to Gerling places the idea on the morning of 29 March 1796, during a holiday in Brunswick, the day before the diary entry. I couldn't check the letter itself here. The card doesn't say where he found it, but its title is "Göttingen: Gauss builds the 17-gon". A note in eras.md, like Königsberg's "the pin marks…", may be worth adding after a check.

## Rollback

Revert the merge commit. No question ids change.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
