# Updating Metriqs

The site draws whatever is in `data/`. Change those files, never the built ones.

## The files

| File | What it holds |
|---|---|
| `table.json` | The front page: nine chairs, six questions, five cards each. See "The table" below. |
| `news.json` | The stories, a few lines each. See "A story" below. |
| `glossary.json` | The words with an explainer. `t` is the term, `x` the meaning in plain words, `fig` a small drawing from the list at the end of `src/figs.js`, `to` a page that shows it at work. |
| `meta.json` | `asOf`: date shown at the top. `lead`: the story shown first in the News menu. `ads`: `true` opens the spaces kept for adverts. `values`: date of the market values. `open`: board shown first. `boards`: the boards, in order. |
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

## The table

The front page answers one question: who is winning the race to AGI, and can they pay for it? Six smaller questions make up the answer, one for each view.

| Part | What it holds |
|---|---|
| `seats` | One chair for each player. `hand` has the five cards: `own`, `soon` (coming), `rent` or `none`, with a line of words, a source and the place in it. `cash` is what it has to hand. `cover` is how it pays: `ratio` (cash the business brought in, and what it spent on building, over the same months), `bill` (for a lab that rents) or `none` (no accounts). `rating` is S&P's grade. |
| `desk`, `neo` | The six neoclouds and a line on each. |
| `views` | The questions. `h` is the headline, `p` the words beside the table, `post` the words for X, `key` what the figures on the name plates mean. |
| `next` | Dates to come. A date that has passed drops off by itself. |
| `ladder` | S&P's record of how many companies with each grade defaulted within ten years. |

The headline on who is winning is written by the scores, so it changes by itself. The other five are fixed words that make a claim. When a figure moves and a claim stops being true, `build.js` stops and says which line to rewrite.

Cash and building come from the cash flow statement in each company's filing. Read both figures for the same months, and change `when` with them. Never compare one player's three months with another's nine without saying so.

## A story

| Part | What goes in it |
|---|---|
| `id` | Small letters and hyphens. It becomes the address, so never change it once it is live. |
| `d`, `when` | The day it happened, and the same in words. |
| `title`, `sum` | A headline of up to 80 characters, and one or two sentences that stand alone. Write dates, not "on Thursday", unless the story leads that week. |
| `what` | What happened. Facts only, each one in a source listed under `src`. Say "reported" when it comes from the press, and set `press` to 1. |
| `big` | How it feeds the big picture: who is ahead, who pays, what gets built. |
| `game` | The game theory behind it or caused by it. This part is opinion, and the page says so. |
| `view`, `seat` | Which of the six questions it moves, and whose chair. |
| `was`, `now` | For a figure that changed, such as a credit grade. |
| `post` | The words for X: 255 characters at most, no links, tags or account names. The page adds its address. |
| `key` | The term from game theory that explains it best. |
| `fig` | The drawing, from the list in `src/figs.js`. `bars` fits any story that comes down to sizes: put the rows in `bars`, each with words (`t`), the figure in words (`n`) and the number (`v`). Never set unlike figures side by side without saying what each one is. |
| `nodes` | The companies in it, by their id. |
| `lead` | No longer used. |

A story can be short. It then has `what`, `view`, `post` and a source, and leaves out `big`, `game`, `key`, `tag` and `fig`. The page draws the table for it.

Put `[[key|words]]` round the first use of a hard word and it gets its explainer. Write for someone who has never read about any of this: short sentences, common words, no figure without its unit.

Order on the page is by date, newest first. A story marked `next` is about a date still to come. Rewrite it once that date has passed.

A date that has passed needs no edit. The site marks it as passed on the day and moves on to the next one.

## The longer pieces

`data/explained.json` holds the pieces under Explained. Each has an `id`, a date, a headline (`title`), one or two lines (`sum`), the words for X (`post`), a drawing (`fig`), the question it leads to (`view`), and a `body`: a list of headings, each with its paragraphs. `cover` draws the cash figures straight from `table.json`. The figures in the text are typed in, so read the piece again whenever new results go in.

## The rule tests

`test_check.js` and `test_import.js` run on `tools/fixture`, a frozen copy of the data from 29 December 2026. News never touches it, so news cannot break the tests. Copy `data` over it only when the shape of a file changes.

## The daily news run

A Grok routine looks for news twice a day and saves what it finds as `race.json` in the public queue. A second routine opens each source again and marks each item confirmed or rejected. Nothing in that file is trusted.

`.github/workflows/race.yml` then runs `tools/import.js`. It takes an item only when all of these hold: the checker confirmed it, the source is on the list in `import.js`, the event is less than ten days old, every figure in the headline and the post is also in the text, and the words are plain. A press source is always named as press. The rest is left out, with the reason.

What it takes goes into a pull request, with the source, the words for X and the links to use after merging. A person merges it. Closing it drops those items for good.

It never types in cash, building or company values. When results come out it opens an issue instead, and a person or Claude reads the filing. It does the same when a new figure makes a headline untrue.

`state.json` is written by the build. It says what the site already knows, so the news run can tell what is new.

GitHub stops a timed job after 60 days with no change to the repository. Any merge starts the count again.

## The order of work

1. Start a branch from `main`. Keep an untouched copy of `data/` beside it.
2. Read each source at its own site. Read every figure twice, asking in two different ways. If the readings differ, change nothing for that figure.
3. Edit `data/`. Add any new document to `sources.json`. Add a line to `changes.json` that says what changed, in plain words, with its source keys. Set `asOf` to today.
4. Run `node tools/check.js <untouched copy> data`.
   - STOP: fix it or drop the change.
   - ASK: list these in the pull request, so a person sees them before merging.
   - PASS: the figures are in order.
5. Run `node tools/build.js`, then `python3 tools/cards.py`, then `node tools/build.js` again so the pages pick up the new cards.
6. Run `python3 tools/test_site.py 390x664` and `python3 tools/test_taps.py 390x700`.
7. Open a pull request. A person merges it. Nothing goes live any other way.

Never guess, fill a gap, or carry a figure over from a site that copies another.
