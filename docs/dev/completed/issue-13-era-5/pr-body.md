## Summary

Part of #13. This PR is **complete for Era 5 (20th century)**. Eras 2 to 4 come in their own PRs, so #13 stays open.

**What changes:** a new `src/content/levels/05-20th-century.json` (order 5, `modern-world` map, as eras.md assigns) covering the six Era 5 locations from `docs/content/eras.md`: Madras (Chennai), Vienna, Moscow, Cambridge, Tokyo and Princeton. Each location has a card (title, date, 3 paragraphs that keep every caveat Note from eras.md) and 10 multiple-choice questions on its breakthrough: Ramanujan's letter to Hardy, Gödel's incompleteness theorems, Kolmogorov's axioms for probability, Turing's machines, the Taniyama–Shimura conjecture and Wiles's proof of Fermat's Last Theorem. Every question has a hint and an explanation that works out the answer, with no calculator needed. No engine or test code changes: the content-track checks already in `levels.test.ts` cover the new level.

## Decisions I made

- Level `id: "20th-century"`, `title: "20th century"`, `period: "1900 to 2000"`, following the Ancient level's style.
- The state folder is `docs/dev/completed/issue-13-era-5/`, because `docs/dev/completed/issue-13/` already holds Era 1's record and the other eras are being written in parallel.
- The Tokyo card says Taniyama died in 1958, aged 31, without the circumstances.
- The famous 1729 "taxicab" story about Ramanujan is left out: the cited MacTutor page doesn't tell it.

## Evidence

- **The level loads and passes npm test:** `./05-20th-century.json is a valid level`, `level 20th-century names a known base map (modern-world)` and 6 content-track tests (2 or 3 paragraphs, exactly 10 questions, no repeated prompts, a hint and an explanation on every question, distinct options) pass. `npm run verify` passes on the branch rebased on origin/main.
- **Roster:** the six locations match eras.md exactly (names, order, lat/lon), checked by an independent agent. Card dates match eras.md. The Notes are kept: Tokyo names the 1955 symposium in Tokyo and Nikko; Princeton has the 1993 Cambridge announcement, the gap, the 1994 fix with Taylor and 1995 publication; Cambridge keeps "in print 1936–37".
- **Facts:** an independent agent checked every card and question claim against the 7 cited MacTutor pages and found no wrong facts. Three wording tweaks it suggested were applied (Carr's book had short proofs, not none; the 1994 step completed the proof; Fermat's statement had a second true option).
- **Answers:** an independent agent re-solved all 60 questions without the answer key. It matched 59; on the 60th (Tokyo `point-on-curve`) it made an arithmetic slip, taking (1, 2) to lie on y² = x³ + 1. It doesn't: 1³ + 1 = 2, not 2² = 4. The keyed (2, 3) is the only point on the curve (8 + 1 = 9 = 3²). Every answer is worked out below.
- **Code review** (hg:code-reviewer, external): 2 findings, both fixed. The Gödel prompts now name the "listed mechanically" condition, and the rational-number hint says integers. Prompts that leaned on another question now stand on their own, since the card shows one question at a time.
- **No engine changes:** `git diff --stat origin/main...HEAD -- src/engine` is empty.

Things to double-check: these claims are true by standard history but are not on the cited MacTutor pages: Ramanujan's "every fifth value of p(n) from p(4) is a multiple of 5"; Fermat's claim dated around 1637; Fermat's own proof for n = 4; the Fields Medal age limit of 40; Kolmogorov's three axioms spelled out; Gödel's prime-power coding; the halting-problem retelling of Turing's result; Shimura "refining" the conjecture (eras.md says so; the MacTutor pages only say it began at the 1955 symposium).

Size: L, 591 lines of JSON content in 1 file, no code.

<details><summary>Every answer, worked out</summary>

**Madras (Chennai)**

- `letter`: **G. H. Hardy**. In January 1913 Ramanujan wrote to G. H. Hardy at Cambridge, after reading Hardy's book Orders of infinity. Hardy replied on 8 February, and Ramanujan came to Cambridge in 1914.
- `job`: **Clerk at the Madras Port Trust**. From March 1912 he was a clerk in the accounts section of the Madras Port Trust. He had failed his First Arts examination, so he could not enter the University of Madras.
- `carr`: **Carr's Synopsis of elementary results in pure mathematics**. G. S. Carr's Synopsis (1886) listed theorems and formulae with only short proofs. It became his only model of written mathematics, which is one reason his letter to Hardy gave theorems without proofs. He read Hardy's book only later, just before writing to him.
- `partitions-five`: **7**. The partitions of 5 are 5, 4 + 1, 3 + 2, 3 + 1 + 1, 2 + 2 + 1, 2 + 1 + 1 + 1 and 1 + 1 + 1 + 1 + 1: seven in all.
- `partitions-pattern`: **They are all multiples of 5**. 5 = 5 × 1, 30 = 5 × 6 and 135 = 5 × 27. 5 and 135 are odd, none is a square, and only 5 is prime. Ramanujan found patterns like this in tables of p(n): every fifth value from p(4) on is a multiple of 5.
- `bernoulli`: **Bernoulli numbers**. His 1911 paper on Bernoulli numbers appeared in the Journal of the Indian Mathematical Society. He had begun studying these numbers on his own as a teenager.
- `age`: **32**. 1920 − 1887 = 33, but in April 1920 his December birthday had not yet come, so he was 32.
- `sum-to-100`: **5,050**. Each pair 1 + 100, 2 + 99, …, 50 + 51 adds up to 101, and there are 50 pairs: 50 × 101 = 5,050.
- `continued-fraction`: **5/3**. 1 + 1/2 = 3/2. Then 1/(3/2) = 2/3. Finally 1 + 2/3 = 5/3.
- `royal-society`: **Fellowship of the Royal Society**. He was elected a Fellow of the Royal Society in May 1918, and a Fellow of Trinity College, Cambridge, that October. The Fields Medal was first awarded in 1936, and there is no Nobel Prize for mathematics.

**Vienna**

- `claim`: **It contains statements it can neither prove nor disprove**. Any such system (one whose axioms can be listed mechanically) has statements it can neither prove nor disprove. A consistent system has no contradiction, so that option is ruled out, and it can describe addition by assumption.
- `year`: **1931**. The paper appeared in 1931, while Gödel worked at the University of Vienna.
- `own-consistency`: **That it is consistent**. A consistent system strong enough for arithmetic cannot prove its own consistency. The other three are ordinary facts of arithmetic that such a system can prove.
- `this-statement`: **The statement is true but cannot be proved**. If the system proved it, it would have proved a false statement, which we ruled out. So it cannot be proved, which is exactly what it says, so it is true: a true statement the system cannot prove.
- `consistent`: **It never proves both a statement and its opposite**. A consistent system never proves both a statement and its negation. Proving every true statement is completeness, which is what Gödel showed such systems lack.
- `hilbert`: **David Hilbert**. David Hilbert wanted to show that mathematics, built on axioms, was complete and consistent. Gödel showed that no such system strong enough for arithmetic can prove its own consistency. Euler, Euclid and Newton lived long before.
- `birthplace`: **Brünn (Brno)**. He was born in Brünn in 1906, now Brno in Czechia, and moved to Vienna in 1923 to study at the university.
- `princeton`: **The Institute for Advanced Study, Princeton**. He left Vienna in 1940, travelling through Russia and Japan, and worked at the Institute for Advanced Study in Princeton for the rest of his life.
- `einstein`: **Albert Einstein**. Albert Einstein and Gödel were close friends at Princeton. Gödel also contributed to the theory of relativity himself.
- `godel-number`: **600**. 2³ × 3 × 5² = 8 × 3 × 25 = 24 × 25 = 600. Because whole numbers factor into primes in only one way, the list can be read back from the number.

**Moscow**

- `year`: **1933**. His Foundations of the Theory of Probability appeared in 1933. In 1654 Fermat and Pascal had only begun the subject.
- `certain`: **1**. One axiom sets the probability of the certain event to 1. Percentages write this as 100%, but as a probability it is 1.
- `complement`: **0.7**. The two events cannot happen together, so their probabilities add up to the probability of the certain event, 1. So P(no rain) = 1 − 0.3 = 0.7.
- `die-one-or-two`: **1/3**. Each has probability 1/6, and they cannot happen together, so the axiom of addition gives 1/6 + 1/6 = 2/6 = 1/3.
- `overlap`: **2/3**. Even: 2, 4, 6. Greater than 4: 5, 6. Together: 2, 4, 5, 6, which is 4 of 6, so 2/3. Adding 3/6 + 2/6 = 5/6 is wrong because 6 is in both: the addition rule is only for events that cannot happen together.
- `two-coins`: **1/4**. There are 4 equally likely outcomes and only HH is both heads, so the probability is 1/4 (or 1/2 × 1/2).
- `impossible-value`: **−0.2**. Probabilities are never negative, so −0.2 is impossible. 0 is the probability of an impossible event and 1 that of the certain event; 0.5 lies between them.
- `hilbert-sixth`: **Physics, probability included, built on axioms**. Hilbert's sixth problem asked for the physical sciences to be treated by axioms. Kolmogorov's book did this for the probability part.
- `undergraduate`: **8**. He published eight papers in 1925, all as an undergraduate, among them his first on probability, with Khinchin. By 1929 he had 18.
- `school`: **A school for gifted children**. He ran a special school for gifted children: he wrote syllabuses and textbooks, taught, and led hikes. As a young man he had worked as a railway conductor, but he never ran a railway.

**Cambridge**

- `machine`: **An abstract machine, now called the Turing machine**. The Turing machine is an imaginary device that reads and writes symbols on a tape following fixed rules. It made 'computable' precise. Enigma was a German cipher machine he later helped break.
- `undecidable`: **No algorithm can ever decide them**. He showed that some problems cannot be decided by any algorithm at all, however fast the machine or however long it runs. So the answer to the Entscheidungsproblem is no.
- `halting`: **No: no such program can exist**. No such program can exist. Running a program for an hour does not help: it might stop one second later. More memory or a different alphabet does not change the answer.
- `universal`: **Do the work of any other Turing machine, given its instructions**. Given the description of another machine on its tape, the universal machine does what that machine would do: the idea behind the stored-program computer. It cannot solve undecidable problems, which no machine can.
- `binary-add`: **1100**. From the right: 1 + 1 = 10, write 0 and carry 1; 1 + 1 = 10, write 0 and carry 1; 0 + 1 = 1; the leading 1 stays. Result 1100 = 8 + 4 = 12. (1012 is not binary.)
- `countable`: **There are only countably many machines, but uncountably many real numbers**. Machines can be listed, so there are only countably many computable numbers. Cantor showed the real numbers cannot be listed, so most of them are not computable.
- `year`: **1936**. He finished it in 1936 and it was in print in 1936–37. 1912 is his birth, 1954 his death.
- `enigma`: **Enigma**. Turing's ideas, and the Bombe he developed with Gordon Welchman from earlier Polish work, broke Enigma messages. Caesar and Vigenère are much older ciphers, and RSA dates from 1977.
- `turing-test`: **The Turing Test**. He proposed it in 'Computing machinery and intelligence' (1950), and it is now called the Turing Test.
- `church`: **Alonzo Church**. Alonzo Church supervised him at Princeton. Church had published his own result on unsolvable problems in 1936, and Turing's revised paper referred to it.

**Tokyo**

- `claim`: **Every elliptic curve over the rational numbers is modular**. It says every elliptic curve over the rational numbers is modular. The other options are Goldbach's conjecture, the twin prime conjecture and the four colour theorem.
- `symposium`: **At a 1955 symposium in Tokyo and Nikko**. He posed them at the 1955 symposium on algebraic number theory held in Tokyo and Nikko. Cambridge 1993 is where Wiles announced his proof; the margin is Fermat's.
- `fermat-bridge`: **It was the bridge used to prove Fermat's Last Theorem**. In the 1980s it was shown that the conjecture implies Fermat's Last Theorem. Wiles proved the part that was needed in 1994.
- `point-on-curve`: **(2, 3)**. For (2, 3): 2³ + 1 = 9 = 3². For (1, 1) and (1, 2): 1³ + 1 = 2, but y² is 1 or 4. For (3, 2): 3³ + 1 = 28, not 4.
- `zeros`: **(1, 0) and (−1, 0)**. y = 0 needs x³ − x = x(x − 1)(x + 1) = 0, so x = 0, 1 or −1. Check x = 2: 8 − 2 = 6, not 0.
- `shimura`: **He refined it into a precise conjecture**. Shimura later refined the idea into a precise statement. It was not proved until much later: the part needed for Fermat in 1994.
- `book`: **Modern Number Theory**. They wrote Modern Number Theory, in Japanese, in 1957. Disquisitiones Arithmeticae is by Gauss, Principia Mathematica by Russell and Whitehead, and the Elements by Euclid.
- `years-apart`: **39**. 1994 − 1955 = 39 (one less than 1995 − 1955 = 40).
- `rational`: **√2**. 3/4 is already a ratio of integers, −5 = −5/1 and 0.25 = 1/4. √2 cannot be written as a ratio of two integers, as the ancient Greeks proved.
- `contradiction`: **It would not be modular**. A solution aⁿ + bⁿ = cⁿ would give the curve y² = x(x − aⁿ)(x + bⁿ), which could not be modular. So once enough of the conjecture is proved, no such solution can exist.

**Princeton**

- `statement`: **n is greater than 2**. There are no solutions for any n greater than 2. For n = 2 there are many, such as 3² + 4² = 5². For n = 1 there are too (1 + 1 = 2), so "n is odd" is wrong as well.
- `pythagorean`: **(5, 12, 13)**. 5² + 12² = 25 + 144 = 169 = 13². The others fail: 4 + 9 = 13, not 16; 16 + 25 = 41, not 36; 36 + 49 = 85, not 64.
- `cubes`: **728, one short of 9³**. 216 + 512 = 728, and 9³ = 729. It misses a cube by just 1, as the theorem says it must miss.
- `bridge`: **The Taniyama–Shimura conjecture**. He proved that every semistable elliptic curve over the rational numbers is modular, the part of the Taniyama–Shimura conjecture that Frey and Ribet had shown implies Fermat.
- `gap`: **A gap was found, which he closed with Richard Taylor in 1994**. Writing it up revealed a gap. With Richard Taylor's help, Wiles closed it in September 1994, and the proof appeared in 1995.
- `years-open`: **357 years**. 1994 − 1637 = 357 years: 'more than 350 years'.
- `seven-years`: **7 years**. He worked on it for about seven years, from the mid-1980s to 1993, keeping it to himself.
- `n-eight`: **Because x⁸ = (x²)⁴, so a solution for 8 would give one for 4**. If a⁸ + b⁸ = c⁸, then (a²)⁴ + (b²)⁴ = (c²)⁴, a solution for n = 4, which cannot exist. '8 is even' is not enough: n = 2 is even and has solutions.
- `age`: **10**. He was ten when he found Eric Temple Bell's The Last Problem in his local library, and decided to solve it.
- `fields`: **He was over 40, the age limit for the Fields Medal**. Born in 1953, he was 45 in 1998, past the Fields Medal's age limit of 40, so the International Mathematical Union gave him a silver plaque.

</details>

## Rollback

Revert the merge commit. The level file is self-contained.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
