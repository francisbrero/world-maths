## Supporting evidence

Latest result at 867d383 (HEAD e005468 adds only state-folder records).

### Checks
- `npm run check` -> pass: `gate-pass: passed in 0s, recorded for tree bb523cb5 at 867d383f: npm run check`
- `npm test` -> pass, `Tests 43 passed (43)`: `gate-pass: passed in 1s, recorded for tree bb523cb5 at 867d383f: npm test`
- `npm run verify` (pre-PR gate) -> pass: `gate-pass: passed in 1s, recorded for tree bb523cb5 at 867d383f: npm run verify`
- Pre-PR gate: Not skipped: the gate ran on every push of this branch.

### Tests per criterion
- Story 1 / passes npm test -> `src/content/levels/levels.test.ts › level files › ./02-ancient.json is a valid level` (existing) and `› ancient level content › <location> follows the content-track rules` x6 (new). Seen failing on a deliberate break: Babylon cut to 9 questions, the Thebes `scribe` hint removed and a Syracuse prompt duplicated gave `Tests 3 failed | 11 passed (14)`, including "scribe: expected undefined to be truthy" and "expected 9 to be 10". Restored afterwards: 14 passed.
- Facts and answers -> manual and agent checks (described below), because tests can't judge history.
- No engine changes -> `git diff --stat origin/main...HEAD -- src/engine` printed nothing.

### Content checks
- Roster: eras.md Era 1 vs the level: 6 of 6 names in order, with lat/lon exact.
- Blind re-solve (Sonnet, answer keys hidden): 60 of 60 agree with the keyed answers, and none has a second correct option.
- MacTutor fact check (Sonnet, the 9 pages cited in eras.md): 0 wrong facts, 22 imprecise or uncited points. Fixes: Plimpton 322's smallest triple is 45, 60, 75; 2/3 is described as "allowed"; Goldbach now reads "above 2"; Kusumapura's site is uncertain; the rule gives "approximately" the circumference; numbers were written with consonants plus vowels; sines are half-chords; Zu's 22/7 is his "approximate" value and 355/113 his "precise" one.

### Review record
- Plan review: r1 external (codex hg), 5 findings fixed; r2 external (codex hg), 2 findings fixed.
- Code review: r1 external (codex hg), 4 findings fixed: an ambiguous Babylon distractor, reversed Sui-history chronology, questions resting on claims absent from the cited pages (base-60 time, seked, Book I angle sum, hexagon doublings, the 900-year record), and no failing run recorded for the new test. r2 external (codex hg), 1 finding fixed: a leftover base-60 clock claim. r3 external (codex hg), clean. Converged at 1a76587.
- Accepted as-is: none. Unresolved or deferred: none.

### Answers, worked out
**Babylon**
- `babylon/base`: **60**. They used base 60 (sexagesimal), building on older Sumerian counting.
- `babylon/place-value`: **60**. Each place is worth 60 times the place to its right: ones, then sixties, then 3,600s. So a 1 in the second place means 60.
- `babylon/one-thirty`: **90**. 1 × 60 + 30 = 90.
- `babylon/one-or-sixty`: **1 and 60**. 1 is one unit sign in the ones place; 60 is the same unit sign in the sixties place. With nothing to mark the empty ones place, the two look alike.
- `babylon/tablets`: **Clay tablets**. They wrote on clay tablets. Tablets such as YBC 7289 and Plimpton 322 have survived to this day.
- `babylon/two-signs`: **2**. One sign meant 1 and another meant 10. Repeating them gave every digit from 1 to 59, and place value did the rest.
- `babylon/diagonal`: **√2**. diagonal² = 1² + 1² = 2, so the diagonal is √2. The tablet gives it as 1;24,51,10 in base 60, about 1.414213.
- `babylon/no-zero`: **A sign for zero**. They had signs for 1 and 10 and a place-value system, but no zero, so an empty place had to be guessed. Later Babylonians invented a sign for an empty place.
- `babylon/triple`: **3, 4, 5**. 3² + 4² = 9 + 16 = 25 = 5². The others fail: 4 + 9 = 13, not 16.
- `babylon/divisors`: **7**. 60 ÷ 3 = 20, 60 ÷ 4 = 15, 60 ÷ 5 = 12, but 60 ÷ 7 leaves a remainder of 4.

**Thebes**
- `thebes/scribe`: **Ahmes**. The scribe Ahmes (Ahmose) copied it around 1650 BCE. Henry Rhind only bought it, in 1858.
- `thebes/problems`: **87**. It holds 87 problems with solutions, on fractions, areas, volumes and pyramid slopes.
- `thebes/unit-fraction`: **1/5**. A unit fraction is 1 divided by a whole number, like 1/5. 2/3 was allowed too, but it is not a unit fraction.
- `thebes/three-quarters`: **1/2 + 1/4**. 1/2 + 1/4 = 2/4 + 1/4 = 3/4. 1/3 + 1/3 repeats a fraction, and 1/2 + 1/3 = 5/6.
- `thebes/circle-area`: **64**. 8/9 × 9 = 8, and 8 × 8 = 64. The true area is π × 4.5² ≈ 63.6, so the rule is very close.
- `thebes/pi-value`: **3.16**. Squaring 8/9 of the diameter works out to π ≈ 256/81 ≈ 3.16, within 1% of 3.14159.
- `thebes/loaves`: **10**. Problems 1 to 6 show how to divide various numbers of loaves between 10 men, with the shares written as unit fractions.
- `thebes/named-after`: **The Scottish collector who bought it in 1858**. A. Henry Rhind, a Scottish collector, bought it in Luxor (ancient Thebes) in 1858.
- `thebes/older-text`: **200 years**. 1850 − 1650 = 200, so the original was about 200 years older.
- `thebes/museum`: **The British Museum, London**. The papyrus is in the British Museum in London.

**Alexandria**
- `alexandria/books`: **13**. The Elements has 13 books, from plane geometry to solid geometry.
- `alexandria/primes`: **There are infinitely many**. Book IX shows that any finite list of primes misses one, so there are infinitely many. The last option is Goldbach's conjecture, still unproved.
- `alexandria/which-prime`: **13**. 9 = 3 × 3, 15 = 3 × 5, 21 = 3 × 7, but 13 has no divisors other than 1 and 13.
- `alexandria/product-plus-one`: **31**. 2 × 3 × 5 = 30, and 30 + 1 = 31.
- `alexandria/remainder`: **1**. 2 × 3 × 5 is a multiple of 2, 3 and 5, so adding 1 leaves remainder 1 each time. That is why the new number has a prime factor not on the list.
- `alexandria/axioms`: **A few definitions and axioms**. It begins with definitions and axioms (postulates and common notions) taken without proof, and proves its theorems from them.
- `alexandria/which-book`: **Book IX**. Book IX proves it. Book VII, also on whole numbers, gives Euclid's algorithm.
- `alexandria/gcd`: **6**. 18 − 12 = 6, and 6 divides 12, so the GCD is 6. 36 is a common multiple, not a divisor.
- `alexandria/parallel`: **Exactly one**. In Euclid's geometry there is exactly one parallel. Geometries that drop this postulate came in the 19th century.
- `alexandria/life`: **Almost nothing beyond his teaching in Alexandria**. Almost nothing is known of Euclid's life beyond his teaching in Alexandria around 300 BCE.

**Syracuse**
- `syracuse/upper-fraction`: **22/7**. 3 1/7 = 21/7 + 1/7 = 22/7.
- `syracuse/sides`: **96**. He worked up to 96-sided polygons, one inside and one outside the circle.
- `syracuse/age`: **75**. 287 − 212 = 75, so he was about 75.
- `syracuse/inside`: **shorter than the circle**. A straight side is the shortest path between its ends, so each side is shorter than its arc. The inner polygon gives a lower bound for π, the outer one an upper bound.
- `syracuse/decimal`: **3.14**. 22/7 = 3 + 1/7 ≈ 3.143, closest to 3.14.
- `syracuse/bigger-smaller`: **Smaller**. π ≈ 3.14159 and 22/7 ≈ 3.14286, so π is a little smaller. That is why 22/7 is the upper bound.
- `syracuse/in-range`: **3.1416**. 3.1416 is between 3.1408 and 3.1429. 3.1 is too small; 3.15 and 3.2 are too big.
- `syracuse/gap`: **1/497**. 1/7 = 71/497 and 10/71 = 70/497, so the gap is 1/497, about 0.002.
- `syracuse/sicily`: **Sicily**. Syracuse is on the east coast of Sicily.
- `syracuse/tomb`: **A sphere inside a cylinder**. He asked for a sphere inside a cylinder, recalling his proof that the sphere has two thirds of the cylinder's volume.

**Kusumapura (Pataliputra)**
- `kusumapura/rule`: **62,832**. 100 + 4 = 104, 104 × 8 = 832, and 832 + 62,000 = 62,832.
- `kusumapura/pi`: **3.1416**. 62,832 ÷ 20,000 = 3.1416, correct to four decimal places.
- `kusumapura/year`: **499 CE**. He finished it in 499 CE.
- `kusumapura/age`: **23**. Born in 476, he was 23 when he wrote it in 499.
- `kusumapura/notation`: **With letters of the alphabet**. He gave the consonants of the alphabet number values and used vowels for higher places, so long numbers fit into short verses.
- `kusumapura/sine-30`: **1/2**. Cut an equilateral triangle of side 2 in half: the side opposite 30° is 1 and the hypotenuse is 2, so sine 30° = 1/2.
- `kusumapura/patna`: **Patna**. Pataliputra is modern Patna, in Bihar. Kusumapura's exact site is uncertain.
- `kusumapura/earth`: **The Earth spinning on its axis**. He taught that the sky appears to turn each day because the Earth spins on its axis.
- `kusumapura/closest`: **3.1416**. 3.1416 is off by less than 0.0001; 22/7 ≈ 3.1429 is off by about 0.0013; 3.16 and 3 are further.
- `kusumapura/verse`: **In verse**. It is a short book in verse, and his alphabetic notation let him pack numbers into its lines.

**Jiankang (Nanjing)**
- `jiankang/bounds`: **3.1415926 and 3.1415927**. He proved 3.1415926 < π < 3.1415927. π = 3.14159265…, so 3.1416 and 3.1417 are both too big.
- `jiankang/decimals`: **6**. 3.141592 9 against 3.141592 6: the first 6 decimal places match.
- `jiankang/memory`: **355/113**. 113355 splits into 113 and 355; with 355 on top that is 355/113.
- `jiankang/whole-part`: **16**. 3 × 113 = 339, and 355 − 339 = 16, so 355/113 = 3 + 16/113.
- `jiankang/rough`: **22/7**. 22/7 ≈ 3.1429 was Zu's "approximate" value, the same as Archimedes' upper bound.
- `jiankang/book`: **It was lost by the 12th century**. The Zhui Shu was lost by the 12th century; his results on π survive in the official history of the Sui dynasty.
- `jiankang/source`: **In the official history of the Sui dynasty**. The official history of the Sui dynasty, written in the 7th century, recorded his bounds. His own book was later lost, so that record is how we know them.
- `jiankang/nanjing`: **Nanjing**. Jiankang is modern Nanjing, on the Yangtze River.
- `jiankang/son`: **His son Zu Geng**. His son Zu Geng worked with him.
- `jiankang/calendar`: **A new calendar**. As an astronomer he drew up a new calendar.
