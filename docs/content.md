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
| `card` | object | The history card: `title`, `date` (display text, e.g. `"c. 300 BCE"`) and `history` (a list of paragraphs, at least 1). |
| `questions` | list, at least 1 | The exercises. Ids unique within the geography. |

A question (multiple choice):

| Field | Type | Rule |
|---|---|---|
| `id` | string | Unique within the geography. Never change it once published: progress tracks questions by id. |
| `prompt` | string | The question. |
| `options` | list of strings, at least 2 | The choices, in display order. |
| `answerIndex` | integer | Index into `options` of the right answer, counting from 0. |
| `hint` | string, optional | Shown after the first wrong answer. |
| `explanation` | string, optional | Shown after the answer. |

Every string must be non-empty.

## A full example

```json
{
  "id": "placeholder",
  "order": 1,
  "title": "Placeholder level",
  "period": "Lorem ipsum",
  "map": "modern-world",
  "geographies": [
    {
      "id": "alexandria",
      "name": "Alexandria",
      "lat": 31.2001,
      "lon": 29.9187,
      "card": {
        "title": "Lorem ipsum",
        "date": "Dolor sit amet",
        "history": [
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
          "Ut enim ad minim veniam, quis nostrud exercitation."
        ]
      },
      "questions": [
        {
          "id": "strawberry-rs",
          "prompt": "How many Rs are there in strawberry?",
          "options": ["1", "2", "3", "I don't know"],
          "answerIndex": 2,
          "hint": "Spell it out letter by letter."
        }
      ]
    }
  ]
}
```

## Content-track rules

These apply to real content. The checker doesn't enforce the first two yet, so
placeholder levels with fewer questions still load.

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
| `modern-world` | Today's countries and borders. |

Both are drawn from [Natural Earth](https://www.naturalearthdata.com/) 1:110m
data (public domain), shipped by the `world-atlas` package (ISC licence). The
region names on `ancient-world` live in `src/content/maps/ancient-world.json`
as `{ "name", "lat", "lon" }` entries, placed like pins. Pins land in the same
place on every base map, so a level needs only its geographies' lat/long.

`npm test` fails when a level names a base map that doesn't exist. Adding a
new base map (`medieval-world`, `early-modern-world` from
[eras.md](content/eras.md)) is engine work in `src/engine/maps.ts`.

## Checking a file

Run `npm test`. Every file in `src/content/levels/` is checked, and a bad
one fails with the file and the field named, for example:

```text
Error: 02-ancient.json: geographies[0].lat must be a number from -90 to 90
```

Two levels with the same `id` or `order` fail too, naming both files.
