# Updating Metriqs

The site draws whatever is in `data/`. Change those files, never the built ones.

## The files

| File | What it holds |
|---|---|
| `news.json` | The stories, a few lines each. See "A story" below. |
| `glossary.json` | The words with an explainer. `t` is the term, `x` the meaning in plain words, `fig` a small drawing from the list at the end of `src/figs.js`, `to` a page that shows it at work. |
| `meta.json` | `asOf`: date shown at the top. `lead`: the story that leads the front page. `ads`: `true` opens the spaces kept for adverts. `values`: date of the market values. `open`: board shown first. `boards`: the boards, in order. |
| `board-puzzles.json` | ARC-AGI-3, standard score in percent. `own` is the score with the maker's own memory tools. |
| `board-overall.json` | Epoch Capabilities Index. `lo` and `hi` are the 90% range. `tests` is how many benchmarks the model has been through. |
| `board-tasks.json` | METR time horizon, 50% success, in minutes. |
| `board-votes.json` | Arena text rating. A snapshot, so rows have no date. |
| `labs.json` | Lab names, and `node`: the same company on the money map. |
| `companies.json` | One company a line. `worth.w` is value in $bn at the end of 2022, 2023, 2024, 2025 and now. Only the last one moves. |
| `links.json` | One contract, stake, guarantee, funding or insurance link a line. `v` is $bn, or missing if no figure is published. `what` says which kind of deal it is: `equity`, `compute`, `chips`, `power`, `backing` (loans and guarantees) or `cover` (insurance). `cloud` marks a stake where a public document says much of the money had to be spent on the investor's own cloud. |
| `goal.json` | The dates people gave for AGI or ASI. `said` is the day it was said, `due` the day it falls due, `from` the start of a range. `exact` marks a date worth counting down to. `now` marks someone who says it is already here. |
| `sources.json` | Every document used. A key starting `W_` is a market value page and takes its date from `meta.values`. |
| `stories.json`, `game.json`, `claims.json` | Text for the stories, the game and what each one means by AGI. |
| `changes.json` | The public log. Every change needs an entry. |

Words such as `{w:nvidia}`, `{tot:4}`, `{date}` and `{chg:nvidia:3}` are filled in from the figures. Leave them as they are.

Dates are YYYY-MM-DD. Apart from the stories, each file keeps one record on a line.

## A story

| Part | What goes in it |
|---|---|
| `id` | Small letters and hyphens. It becomes the address, so never change it once it is live. |
| `d`, `when` | The day it happened, and the same in words. |
| `title`, `sum` | A headline of up to 80 characters, and one or two sentences that stand alone. Write dates, not "on Thursday", unless the story leads that week. |
| `what` | What happened. Facts only, each one in a source listed under `src`. Say "reported" when it comes from the press, and set `press` to 1. |
| `big` | How it feeds the big picture: who is ahead, who pays, what gets built. |
| `game` | The game theory behind it or caused by it. This part is opinion, and the page says so. |
| `key` | The term from game theory that explains it best. |
| `fig` | The drawing, from the list in `src/figs.js`. `bars` fits any story that comes down to sizes: put the rows in `bars`, each with words (`t`), the figure in words (`n`) and the number (`v`). Never set unlike figures side by side without saying what each one is. |
| `nodes` | The companies in it, by their id. |
| `lead` | Three short parts for the front page. Only the story named in `meta.lead` needs them. |

Put `[[key|words]]` round the first use of a hard word and it gets its explainer. Write for someone who has never read about any of this: short sentences, common words, no figure without its unit.

Order on the page is by date, newest first. A story marked `next` is about a date still to come. Rewrite it once that date has passed.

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
