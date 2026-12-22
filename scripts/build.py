#!/usr/bin/env python3
"""Turn cache/github.json into the four pages.

  python3 scripts/build.py             # public repos only, writes the site
  python3 scripts/build.py --private   # every repo, writes private/ (gitignored)
"""
import json, pathlib, sys
from rules import CATEGORIES, OTHER, SKILLS, category, skills

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ["index.html", "months.html", "skills.html", "trends.html"]


def main():
    private = "--private" in sys.argv
    cache = json.loads((ROOT / "cache" / "github.json").read_text())
    # The public site must never see a private repo, so drop them before anything else.
    repos = [r for r in cache["repos"] if private or not r["private"]]

    rows = []
    for r in sorted(repos, key=lambda r: r["created"], reverse=True):
        months = {}
        for day, n in cache["commits"].get(r["name"], {}).items():
            months[day[:7]] = months.get(day[:7], 0) + n
        rows.append({"n": r["name"], "u": r["url"], "d": r["description"][:140], "l": r["language"],
                     "t": r["topics"], "s": r["stars"], "f": r["forks"], "c": r["created"][:10],
                     "p": r["pushed"][:10], "fork": r["fork"], "priv": r["private"], "cat": category(r), "m": months,
                     "k": [] if r["fork"] else skills(r, cache["files"].get(r["name"], []))})
    data = {"fetched": cache["fetched"], "private": private, "repos": rows,
            "cats": [c for c, _ in CATEGORIES] + [OTHER],
            "skills": {s: v[0] for s, v in SKILLS.items()}}

    out = ROOT / "private" if private else ROOT
    out.mkdir(exist_ok=True)
    blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    css, js = ((ROOT / "templates" / f).read_text() for f in ("site.css", "site.js"))
    for page in PAGES:
        html = (ROOT / "templates" / page).read_text()
        html = html.replace("/*CSS*/", css).replace("/*JS*/", js).replace("/*DATA*/null", blob)
        (out / page).write_text(html)
    print(f"{len(rows)} repos, {'private copy' if private else 'public site'} written to {out}")


if __name__ == "__main__":
    main()
