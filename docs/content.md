# Writing level content

Each level (an era) is one JSON file in `src/content/levels/`. The game finds
every `*.json` file in that folder on its own, checks it, and orders the
levels by `order`. To add a level, add a file. No code changes.

## The file format

A level:

| Field | Type | Rule |
|---|---|---|
| `id` | string | Unique across all levels. Never change it once published. |
| `order` | integer, 0 or more | Unique across all levels. Levels are played in this order. |
| `title` | string | The era's name. |
| `period` | string | Display text for the era, e.g. `"c. 3000 to 500 BCE"`. |
| `map` | string | Id of the base map (see [Base maps](#base-maps)). |
| `geographies` | list, at least 1 | The places in the level. Ids unique within the level. |

A geography (a place on the map):

| Field | Type | Rule |
|---|---|---|
| `id` | string | Unique within the level. |
| `name` | string | Shown on the map and card. |
| `lat` | number | Latitude, from -90 to 90. |
| `lon` | number | Longitude, from -180 to 180. |
| `card` | object | The history card: `title`, `date` (display text, e.g. `"c. 300 BCE"`), `beats` (2 to 4, see below) and an optional `keyFact`. |
| `explorable` | object, optional | The hands-on widget of the card's Try it step (see below). |
| `questions` | list, at least 1 | The exercises. Ids unique within the geography. |

The card plays in three steps, with tabs at the top: **Story**, **Try it**
(only when the place has an `explorable`) and **Challenge**. What each step
shows, the visual kinds and the widget catalogue are the game cards contract,
[docs/game-cards.md](game-cards.md).

A story beat is one screen of the story: a drawn visual above a short text.

| Field | Type | Rule |
|---|---|---|
| `text` | string | At most 50 words. |
| `visual` | object | What to draw, with a `kind` (`artifact`, `figure`, `portrait`, `formula`, `quote` or `map-inset`) and that kind's fields, within the text limits in [docs/game-cards.md](game-cards.md) (Visuals). |
| `alt` | string | Describes the visual for screen readers. |

The older card format, `history` (a list of paragraphs, at least 1) instead of
`beats`, still loads: each paragraph shows as a beat with no visual. A card
needs one or the other; when it has both, `beats` wins.

A card's `keyFact` is one striking fact from the card, at most 160 characters,
shown as a pull quote on the story's last beat. Leave it out when no fact
stands out.

An explorable:

| Field | Type | Rule |
|---|---|---|
| `kind` | string | A widget from the catalogue in [docs/game-cards.md](game-cards.md), e.g. `polygon-squeeze`. |
| `params` | object | The widget's settings, as the catalogue lists them. The widget checks them. |
| `title` | string | A short title. |
| `prompt` | string | One sentence: what to try. |
| `takeaway` | string | One sentence tying back to the breakthrough, shown once the player has played with the widget or tapped "Show me". |

A question (multiple choice):

| Field | Type | Rule |
|---|---|---|
| `id` | string | Unique within the geography. Never change it once published: progress tracks questions by id. |
| `prompt` | string | The question. |
| `options` | list of strings, at least 2 | The choices, in display order. |
| `answerIndex` | integer | Index into `options` of the right answer, counting from 0. |
| `hint` | string, optional | Shown after the first wrong answer. |
| `explanation` | string, optional | Shown after the answer. |

A multiple-choice question may also say `"type": "choice"`. The other question types (`order`, `estimate`, `fill` and `tap`) share `id`, `prompt`, `hint` and `explanation`; their own fields and rules are in [game-cards.md](./game-cards.md).

Every string must be non-empty.

## File names and orders

Name a level file after its order and era: `01-ancient.json` is order 1.
Era N of [eras.md](content/eras.md) is order N, so the Ancient level is order
1 and the later eras take orders 2 to 5.

## Pins on the map

The map frames each level on its own: it zooms in on the level's locations,
with room around them, up to 8 times the whole-world view. Pins too close for
their dots to stay apart on the screen (Göttingen and Halle on a phone, say) are
nudged apart just enough, along the line between them; each still covers its
true place. Each pin's name goes beside its dot (right, left, above, below, a
diagonal, or above or below slid along), wherever it covers no other name or
dot and reads as its own pin's. Nothing to set in the level file.

The base map's region names follow the same frame. A name that the edge of the
map would cut is moved inside it. A name whose place is off the map, that would
overlap a name shown before it in the map file, or that a pin or its name would
cover or crowd, moves to its next place in the map file (`alternatives`, see
Base maps), and is hidden when it has none left. So a level shows only the
names around its locations. Region names are drawn at one size, 10 CSS px
(`--map-region-size` in `src/index.css`), on a phone as on a laptop, so they
stay readable; a phone shows fewer of them, only those with room clear of the
pins.

`npm test` checks every level on a laptop (1280x800), a phone (390x844) and a
small phone (360x780): no two dots touch, even with one highlighted, every name
sits clearly nearer its own dot than any other, and no name overlaps another
name or dot. It sums each pin name's width from a table of the font's letter
widths (`src/content/levels/textWidth.ts`) and estimates region names at 0.8em
a letter. When a level fails, shorten a long `name` or move a pin to the city
that best fits the card. It also checks that every level shows at least two
whole region names on every screen; when one doesn't, give a name near the
level's locations another place where the pins leave room, or add a name to its
base map. A name placed by hand beside a pin is
listed in `mustShow` in `levels.test.ts`, so the test fails if a pin or its
name hides it on a laptop.

## An example

A shortened Ancient level: one location with two beats, an explorable and one
question. A real location has 2 to 4 beats, an explorable and 10 questions (see
the rules below and [docs/game-cards.md](game-cards.md)).

```json
{
  "id": "ancient",
  "order": 1,
  "title": "Ancient",
  "period": "c. 3000 BCE to 500 CE",
  "map": "ancient-world",
  "geographies": [
    {
      "id": "alexandria",
      "name": "Alexandria",
      "lat": 31.2,
      "lon": 29.92,
      "card": {
        "title": "Alexandria: Euclid's Elements",
        "date": "c. 300 BCE",
        "beats": [
          {
            "text": "Around 300 BCE Euclid taught mathematics in Alexandria, the Greek city on the coast of Egypt. His Elements, in 13 books, starts from a short list of definitions and axioms and proves its results from them, step by step.",
            "visual": { "kind": "artifact", "style": "scroll", "title": "Elements, Book I", "lines": ["A point is that", "which has no part."] },
            "alt": "A scroll of the Elements open at its first definition"
          },
          {
            "text": "Book IX proves that there are infinitely many primes: multiply any finite list of primes together and add 1, and the result has a prime factor that is not on the list.",
            "visual": { "kind": "formula", "text": "2 × 3 × 5 + 1 = 31", "caption": "31 is a prime not on the list" },
            "alt": "The sum 2 × 3 × 5 + 1 = 31"
          }
        ]
      },
      "explorable": {
        "kind": "constructible-polygons",
        "params": { "maxN": 20, "highlight": [3, 4, 5, 6] },
        "title": "Ruler and compass",
        "prompt": "Pick a number of sides and see whether that regular polygon can be built with ruler and compass.",
        "takeaway": "The Elements builds the triangle, square, pentagon and hexagon; the 17-gon had to wait for Gauss in 1796."
      },
      "questions": [
        {
          "id": "books",
          "prompt": "How many books make up Euclid's Elements?",
          "options": ["5", "10", "13", "100"],
          "answerIndex": 2,
          "hint": "A little more than ten.",
          "explanation": "The Elements has 13 books, from plane geometry to solid geometry."
        }
      ]
    }
  ]
}
```

## Content-track rules

These apply to every level. `npm test` checks the first one, the hints,
2 to 4 beats per card (or 2 or 3 paragraphs in the older history format), and
each explorable's params.

- **10 questions per location.** After two wrong tries the card rotates to one
  of the other 9 at random, never one already failed (storyline.md, V2). A
  reopened card shows the question the player moved to; otherwise a card opens
  on the first question the player hasn't failed, so put the best opener first.
- **A hint on every question.**
- **Stable question ids.** Rename the text freely; keep the id.
- **Answerable in under 2 minutes without a calculator** (storyline.md, decision 8).
- **Facts must be right.** Dates, people, places and attributions are checked
  in review. When unsure, say so in the PR.

## Base maps

A level's `map` names one of these (storyline.md, decision 4):

| Id | What it shows |
|---|---|
| `ancient-world` | A parchment map of the land with no modern borders, a graticule and region names of the era (Egypt, Mesopotamia, Persia…). |
| `medieval-world` | Vellum land in brown ink with no borders or graticule, and region names of c. 500 to 1450 in red (Abbasid Caliphate, Song China, Kerala…). |
| `early-modern-world` | An engraved sea chart: pale blue sea, cream land, a graticule and region names of c. 1450 to 1700 (Ottoman Empire, France, Dutch Republic…). |
| `modern-world` | Today's countries and borders, and the names of some of today's countries (United States, France, India…). |

All four are drawn from [Natural Earth](https://www.naturalearthdata.com/) 1:110m
data (public domain), shipped by the `world-atlas` package (ISC licence). The
region names of each base map live in `src/content/maps/<id>.json` as
`{ "name", "lat", "lon" }` entries, placed like pins. They mark the region
roughly, on its land and away from the pins of [eras.md](content/eras.md). An
entry can add `"alternatives": [{ "lat", "lon" }, …]`: other places in the same
region, tried in order when a level's pins leave no room at the first, which is
how a phone finds room for a name. `npm test` fails when a name's place, or
any of its alternatives, is in the sea. List the
names that matter most first: when two would overlap at a level's zoom, the
later one is hidden. Pins land in the same place on every base map, so a level
needs only its geographies' lat/long.

`npm test` fails when a level names a base map that doesn't exist. Adding a
new base map is engine work in `src/engine/maps.ts`.

## Checking a file

Run `npm test`. Every file in `src/content/levels/` is checked, and a bad
one fails with the file and the field named, for example:

```text
Error: 01-ancient.json: geographies[0].lat must be a number from -90 to 90
```

An explorable's params are checked by its widget, and the error names the
place and the widget kind too:

```text
Error: 01-ancient.json: geographies[3].explorable.params are wrong for polygon-squeeze at "syracuse": …
```

Two levels with the same `id` or `order` fail too, naming both files.
