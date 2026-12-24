# Hexisle

A board setup generator for CATAN and its expansions. Pick a map, a player count and the scenarios you want to mix; it draws the board, says what to pull from the box and gives the victory target.

Unofficial fan project. CATAN is a trademark of CATAN GmbH. All artwork here is original.

## What it covers

- Base game, 3 to 6 players
- Seafarers, all scenarios, 3 to 6 players
- Traders & Barbarians: all five scenarios, alone, in the official pairs, and on Seafarers maps
- Cities & Knights
- Treasures, Dragons & Adventurers
- Legend of the Sea Robbers and Legend of the Conquerors
- Explorers & Pirates, 2 to 4 players
- Seven fan maps from Catan Collector, marked as fan-made

Each board says whether it follows an official sheet, has no official rule, or is a fan map or house shuffle.

## Not covered

- Explorers & Pirates for 5–6 players, or with Traders & Barbarians scenarios
- Seafarers with Traders & Barbarians for 5–6 players (no official sheets found)
- Volcano, jungle and iceberg hexes

## Sharing a board

The address holds the whole setup, so a link always opens the same board. Changing how boards are dealt in `engine.js` changes what old links show.

## Files

| File | What it does |
|---|---|
| `maps.js` | Board data copied from the rulebooks |
| `engine.js` | Seeded dealing, shuffling and rulings. No DOM, also runs in Node |
| `art.js` | Hex pictures as SVG |
| `index.html` | Page, board drawing and controls |
| `sw.js` | Keeps the page working offline |
| `test.js` | Checks thousands of boards against the rulebook component tables |

There is no build step. Serve the folder (`python -m http.server`) and open it. Run the checks with `node test.js 6`; `FAIL {}` means everything passed.

## Found a wrong hex?

Some layouts were read off rulebook pictures. Open an issue with the board link and a photo of the page.

Fonts: Alegreya and Alegreya Sans, SIL Open Font License (see `fonts/`).
