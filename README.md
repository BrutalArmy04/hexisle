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

## Boxes you own

Untick the boxes you don't have under "Boxes you own". Maps, player counts, scenarios and add-ons that need them are hidden, and the page says how many maps that is. Everything is ticked at first. The list stays on your device and is never part of a link. A link that needs a box you haven't ticked still opens, with a note naming the box.

A 5–6 player board needs the base game's 5–6 box, plus one for each box it uses.

## Pick a scenario for us

This picks a random scenario for your player count and boxes, with even odds for each. "Pick settings" says what it may add: Never, Maybe or Always, for Cities & Knights, a Traders & Barbarians scenario, Harbormaster, Event cards and Friendly Robber. These settings replace the manual ticks, and "Previous" brings the old board and ticks back.

"Pick settings" can also name what to play: one map, any map from one box, a Traders & Barbarians scenario, or a map and a scenario together.

- Maybe adds Cities & Knights 1 time in 3, and a Traders & Barbarians scenario to a Seafarers map 1 time in 3. If both come up and no official sheet combines them, one is dropped at random.
- Only mixes with an official sheet are picked, plus the fan maps as published.
- The odds are the `ODDS` constants at the top of `pick.js`.

Event cards and Friendly Robber change neither the board nor the victory target.

## How to play

"How to play" under the board opens the rules for exactly what is on it, one section per box or scenario, down to the base game: setup, costs, special rules and cards. They are written in our own words and are detailed enough to play from. Each section links to the official rulebook PDF, which has the last word. The first section and a line under the board say where the robber and the pirate start.

## Sharing a board

The address holds the whole setup, so a link always opens the same board. Harbormaster, Event cards and Friendly Robber are stored as `h`, `e` and `f`, and don't affect how the board is dealt. Changing how boards are dealt in `engine.js` changes what old links show.

## Files

| File | What it does |
|---|---|
| `maps.js` | Board data copied from the rulebooks |
| `engine.js` | Seeded dealing, shuffling and rulings. No DOM, also runs in Node |
| `pick.js` | Boxes, what each board needs, and the random pick with its odds. No DOM, also runs in Node |
| `prep.js` | What to take out of the boxes for each setup. No DOM, also runs in Node |
| `brief.js` | The rules for every scenario, in our own words. No DOM, also runs in Node |
| `art.js` | Hex pictures as SVG |
| `index.html` | Page, board drawing and controls |
| `sw.js` | Keeps the page working offline |
| `test.js` | Checks thousands of boards against the rulebook component tables |
| `test-prep.js` | Checks the preparation list on every setup |
| `test-brief.js` | Checks the briefs on every setup, and picks where a map or scenario is named |
| `test-pick.js` | Checks every combination of boxes, player count and pick settings, and the odds |

There is no build step. Serve the folder (`python -m http.server`) and open it. Run the checks with `node test.js 6`, `node test-pick.js`, `node test-prep.js` and `node test-brief.js`; `FAIL {}` means everything passed. `test-pick.js` can run in parts, side by side: see the top of the file.

## Found a wrong hex?

Some layouts were read off rulebook pictures. Open an issue with the board link and a photo of the page.

Fonts: Alegreya and Alegreya Sans, SIL Open Font License (see `fonts/`).
