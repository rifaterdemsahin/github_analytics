#!/usr/bin/env python3
"""Pull repos, commits and file lists from GitHub into cache/github.json.

Needs the GitHub CLI signed in as the account owner (`gh auth login`), so
private repos are included. The cache is gitignored: build.py decides what
may go on the public pages.
"""
import datetime as dt, json, pathlib, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

USER = "rifaterdemsahin"
CACHE = pathlib.Path(__file__).resolve().parent.parent / "cache" / "github.json"
# Commits by you, or by an AI assistant working in your repo. Leaves out other
# people's history (copied-in projects) and bots such as Dependabot.
MINE = re.compile(r"erdem|claude|copilot|cursor|codex|gemini", re.I)


def gh(path):
    """One REST call. None when the repo is empty or has nothing to list."""
    for _ in range(3):
        r = subprocess.run(["gh", "api", path], capture_output=True, text=True)
        if r.returncode == 0:
            return json.loads(r.stdout)
        if re.search(r"HTTP 40[49]", r.stderr):
            return None
    raise RuntimeError(f"{path}: {r.stderr.strip()[:200]}")


def pages(path):
    page, out = 1, []
    while True:
        got = gh(f"{path}{'&' if '?' in path else '?'}per_page=100&page={page}") or []
        out += got
        if len(got) < 100:
            return out
        page += 1


def details(repo):
    """Commits per day and the file list of one repo."""
    if repo["fork"] or not repo["pushed"]:
        return repo["name"], {}, []
    base = f"repos/{USER}/{repo['name']}"
    since = dt.date.fromisoformat(repo["created"][:10]) - dt.timedelta(7)
    days = {}
    for c in pages(f"{base}/commits?since={since}T00:00:00Z"):
        login = (c.get("author") or {}).get("login") or ""
        name = c["commit"]["author"]["name"] or ""
        if login == USER or (not login.endswith("[bot]") and MINE.search(f"{login} {name}")):
            day = c["commit"]["author"]["date"][:10]
            days[day] = days.get(day, 0) + 1
    tree = gh(f"{base}/git/trees/HEAD?recursive=1") or {}
    files = [f["path"] for f in tree.get("tree", []) if f["type"] == "blob"
             and not re.search(r"(^|/)(node_modules|vendor|\.venv|venv|dist)/", f["path"])]
    return repo["name"], days, files


def main():
    who = gh("user")["login"]
    if who != USER:
        sys.exit(f"gh is signed in as {who}, not {USER}")
    repos = [{"name": r["name"], "private": r["private"], "fork": r["fork"], "url": r["html_url"],
              "description": r["description"] or "", "language": r["language"] or "",
              "topics": r["topics"], "stars": r["stargazers_count"], "forks": r["forks_count"],
              "created": r["created_at"], "pushed": r["pushed_at"]}
             for r in pages("user/repos?affiliation=owner")]
    print(len(repos), "repos,", sum(r["private"] for r in repos), "private", flush=True)
    commits, files = {}, {}
    with ThreadPoolExecutor(6) as pool:
        for i, (name, days, paths) in enumerate(pool.map(details, repos), 1):
            commits[name], files[name] = days, paths
            if i % 50 == 0:
                print(f"read {i} of {len(repos)}", flush=True)
    CACHE.parent.mkdir(exist_ok=True)
    CACHE.write_text(json.dumps({"fetched": dt.date.today().isoformat(), "repos": repos,
                                 "commits": commits, "files": files}))
    print("saved", CACHE)


if __name__ == "__main__":
    main()
