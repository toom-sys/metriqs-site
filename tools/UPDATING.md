# Updating Metriqs

The site draws whatever is in `data/`. Change those files, never the built ones.

## The files

| File | What it holds |
|---|---|
| `meta.json` | `asOf`: date shown at the top. `values`: date of the market values. `open`: board shown first. `boards`: the boards, in order. |
| `board-puzzles.json` | ARC-AGI-3, standard score in percent. `own` is the score with the maker's own memory tools. |
| `board-overall.json` | Epoch Capabilities Index. `lo` and `hi` are the 90% range. `tests` is how many benchmarks the model has been through. |
| `board-tasks.json` | METR time horizon, 50% success, in minutes. |
| `board-votes.json` | Arena text rating. A snapshot, so rows have no date. |
| `labs.json` | Lab names, and `node`: the same company on the money map. |
| `companies.json` | One company a line. `worth.w` is value in $bn at the end of 2022, 2023, 2024, 2025 and now. Only the last one moves. |
| `links.json` | One contract, stake, guarantee, funding or insurance link a line. `v` is $bn, or missing if no figure is published. |
| `goal.json` | The dates people gave for AGI or ASI. `said` is the day it was said, `due` the day it falls due, `from` the start of a range. `exact` marks a date worth counting down to. `now` marks someone who says it is already here. |
| `sources.json` | Every document used. A key starting `W_` is a market value page and takes its date from `meta.values`. |
| `stories.json`, `game.json`, `claims.json` | Text for the stories, the game and what each one means by AGI. |
| `changes.json` | The public log. Every change needs an entry. |

Words such as `{w:nvidia}`, `{tot:4}`, `{date}` and `{chg:nvidia:3}` are filled in from the figures. Leave them as they are.

Dates are YYYY-MM-DD. Each file keeps one record on a line.

A date that has passed needs no edit. The site marks it as passed on the day and moves on to the next one.

## The order of work

1. Start a branch from `main`. Keep an untouched copy of `data/` beside it.
2. Read each source at its own site. Read every figure twice, asking in two different ways. If the readings differ, change nothing for that figure.
3. Edit `data/`. Add any new document to `sources.json`. Add a line to `changes.json` that says what changed, in plain words, with its source keys. Set `asOf` to today.
4. Run `node tools/check.js <untouched copy> data`.
   - STOP: fix it or drop the change.
   - ASK: list these in the pull request, so a person sees them before merging.
   - PASS: the figures are in order.
5. Run `node tools/build.js`, then `python3 tools/cards.py`, then `node tools/build.js` again so the pages pick up the new cards.
6. Run `python3 tools/test_site.py 390x664`.
7. Open a pull request. A person merges it. Nothing goes live any other way.

Never guess, fill a gap, or carry a figure over from a site that copies another.
