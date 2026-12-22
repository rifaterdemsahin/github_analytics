# github_analytics

A site that shows every public repo [rifaterdemsahin](https://github.com/rifaterdemsahin) has created: month by month, by subject, and by the skills used in them.

**Live site: https://rifaterdemsahin.github.io/github_analytics/**

## Pages

| Page | What it shows |
| --- | --- |
| [Home](https://rifaterdemsahin.github.io/github_analytics/) | Headline numbers and this month's repos |
| [This month](https://rifaterdemsahin.github.io/github_analytics/month.html) | The current month's report, compared with the same days last month |
| [Month by month](https://rifaterdemsahin.github.io/github_analytics/months.html) | Repos created each month, plus older ones worked on that month |
| [My skills](https://rifaterdemsahin.github.io/github_analytics/skills.html) | Skills found in the repos, with the projects behind each one |
| [When I learned them](https://rifaterdemsahin.github.io/github_analytics/learned.html) | The month each skill first shows up |
| [All repos](https://rifaterdemsahin.github.io/github_analytics/repos.html) | Search, filter and sort. Each repo has its own details page |
| Activity, Trends, Categories, Languages, Most starred | Other ways into the same data |

Every number and bar opens the projects behind it. There are four themes, a search box (`/`), a collapsible left menu, and a slideshow that shows each page for 8 seconds.

## Refresh the data

You need the [GitHub CLI](https://cli.github.com) signed in as the account owner (`gh auth login`).

```sh
python3 scripts/fetch.py    # a few minutes: repos, commits and file lists
python3 scripts/build.py    # writes the pages
git commit -am "Refresh data" && git push
```

GitHub Pages publishes `main` a minute or so after the push.

## Private repos

The site is public, so `build.py` drops private repos before it writes anything. To see everything, build a private copy and open it locally:

```sh
python3 scripts/build.py --private
open private/index.html
```

`cache/` and `private/` hold private repo names. Both are gitignored: keep them that way.

## How it's put together

- `scripts/fetch.py` reads GitHub into `cache/github.json`.
- `scripts/rules.py` holds the words and file patterns that pick each repo's category and skills. Edit it to fix one that's wrong.
- `scripts/build.py` puts the data, `templates/site.css` and `templates/site.js` into one HTML file per page. Edit the templates, not the pages in the root folder.
- `cloudflare-worker/` serves the same pages from Cloudflare. It needs its own `wrangler deploy`.
