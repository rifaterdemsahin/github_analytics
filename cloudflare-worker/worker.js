import index from "../index.html";
import month from "../month.html";
import months from "../months.html";
import activity from "../activity.html";
import trends from "../trends.html";
import repos from "../repos.html";
import repo from "../repo.html";
import categories from "../categories.html";
import languages from "../languages.html";
import stars from "../stars.html";
import skills from "../skills.html";
import learned from "../learned.html";
import about from "../about.html";

const PAGES = { index, month, months, activity, trends, repos, repo, categories, languages, stars, skills, learned, about };

export default {
  async fetch(request) {
    const name = new URL(request.url).pathname.slice(1).replace(/\.html$/, "") || "index";
    if (!Object.hasOwn(PAGES, name)) return new Response("Not found", { status: 404 });
    return new Response(PAGES[name], { headers: { "content-type": "text/html; charset=utf-8" } });
  },
};
