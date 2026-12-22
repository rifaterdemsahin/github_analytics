#!/usr/bin/env python3
"""Turn cache/github.json into the site's pages.

  python3 scripts/build.py             # public repos only, writes the site
  python3 scripts/build.py --private   # every repo, writes private/ (gitignored)
"""
import json, pathlib, sys
from rules import CATEGORIES, OTHER, SKILLS, category, skills

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = {"index": "Home", "month": "This month", "months": "Month by month", "activity": "Activity", "trends": "Trends",
         "repos": "All repos", "repo": "Project", "categories": "Categories", "languages": "Languages",
         "stars": "Most starred", "skills": "My skills", "learned": "When I learned them",
         "about": "How this works"}


def main():
    private = "--private" in sys.argv
    cache = json.loads((ROOT / "cache" / "github.json").read_text())
    # The public site must never see a private repo, so drop them before anything else.
    repos = [r for r in cache["repos"] if private or not r["private"]]

    # Day-by-day commits for this month and last month feed the monthly report.
    this = cache["fetched"][:7]
    year, month = map(int, this.split("-"))
    recent = (this, f"{year - (month == 1)}-{(month - 2) % 12 + 1:02d}")

    rows = []
    for r in sorted(repos, key=lambda r: r["created"], reverse=True):
        months = {}
        for day, n in cache["commits"].get(r["name"], {}).items():
            months[day[:7]] = months.get(day[:7], 0) + n
        rows.append({"n": r["name"], "u": r["url"], "d": r["description"][:140], "l": r["language"],
                     "t": r["topics"], "s": r["stars"], "f": r["forks"], "c": r["created"][:10],
                     "p": r["pushed"][:10], "fork": r["fork"], "priv": r["private"], "cat": category(r), "m": months,
                     "w": {d: n for d, n in cache["commits"].get(r["name"], {}).items() if d[:7] in recent},
                     "k": [] if r["fork"] else skills(r, cache["files"].get(r["name"], []))})
    data = {"fetched": cache["fetched"], "private": private, "repos": rows,
            "cats": [c for c, _ in CATEGORIES] + [OTHER],
            "skills": {s: v[0] for s, v in SKILLS.items()}}

    out = ROOT / "private" if private else ROOT
    out.mkdir(exist_ok=True)
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    template, css, js = ((ROOT / "templates" / f).read_text() for f in ("page.html", "site.css", "site.js"))
    for page, title in PAGES.items():
        html = template.replace("{{title}}", title).replace("{{page}}", page)
        html = html.replace("/*CSS*/", css).replace("/*JS*/", js).replace("/*DATA*/null", blob)
        (out / f"{page}.html").write_text(html)
    print(f"{len(rows)} repos, {'private copy' if private else 'public site'} written to {out}")


if __name__ == "__main__":
    main()
