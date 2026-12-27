# metriqs.io

News and analysis on the race to AGI: what happened, how it fits the big picture, and the game behind it. Behind the news sit the model rankings, a map of the money, and the dates people have given for AGI. Every figure names its source.

Live at [metriqs.io](https://metriqs.io). Woodland Atlas is at [/woodlands/](https://metriqs.io/woodlands/), synced from `toom-sys/woodland-atlas`.

## What is where

| Folder | What it holds |
|---|---|
| `data/` | Every figure, date, source and sentence about them. An update changes these files and nothing else by hand. |
| `src/` | The code and the look. `style.css` opens with the type and spacing scales. Use those and nothing in between. |
| `tools/` | The builder, the checker, the preview cards and the tests. |
| `assets/fonts/` | The two typefaces, Besley and Schibsted Grotesk, trimmed to the letters the site uses, with their open licences. |
| The rest of `assets/`, `cards/`, and the folders named after pages (`news/`, `money/`, `company/` and so on) | Built files. Never edit them by hand. |
| `woodlands/` | Woodland Atlas. The builder does not touch it. |

GitHub Pages serves this repository as it is, so whatever is on `main` is live.

## Changing a figure

See [tools/UPDATING.md](tools/UPDATING.md). In short: edit `data/`, run the checker, build, redraw the cards, and open a pull request. Merging it puts it live.

## Commands

```
node tools/build.js                    build the site
node tools/build.js --verify           fail if the built files are out of date
node tools/check.js <live data> data   check an update against what is live
node tools/test_check.js               test the checker itself
node tools/import.js <race.json>       take in what the daily news run found
node tools/test_import.js              test the importer with good and bad finds
python3 tools/cards.py                 redraw the preview cards (needs playwright, Pillow and Chrome)
python3 tools/test_site.py             open every address at seven screen sizes
python3 tools/test_taps.py             use the site the way a person would
```

There is nothing to install for the first four beyond Node. The site itself loads nothing from anywhere else and sets no cookies.
