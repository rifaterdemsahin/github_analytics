{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const slug = s => s.toLowerCase().replace(/#/g, ' sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sum = a => a.reduce((x, y) => x + y, 0);
const fmt = n => n.toLocaleString('en-GB');
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? '' : 's'}`;
const store = { get(k) { try { return sessionStorage.getItem(k) } catch { } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch { } } };

const repos = DATA.repos;
const kind = DATA.private ? 'repo' : 'public repo';
const commits = r => sum(Object.values(r.m));
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthName = m => `${MON[m.slice(5) - 1]} ${m.slice(0, 4)}`;
const day = d => `${+d.slice(8)} ${MON[d.slice(5, 7) - 1].slice(0, 3)} ${d.slice(0, 4)}`;
const thisMonth = DATA.fetched.slice(0, 7);
const months = [];
for (let y = +repos.at(-1).c.slice(0, 4), m = +repos.at(-1).c.slice(5, 7); ;) {
  const k = `${y}-${String(m).padStart(2, '0')}`; if (k > thisMonth) break; months.push(k); if (++m > 12) { m = 1; y++ }
}
const madeIn = m => repos.filter(r => r.c.startsWith(m));
const count = (list, key) => { const o = {}; for (const r of list) { const k = key(r); if (k) o[k] = (o[k] || 0) + 1 } return Object.entries(o).sort((a, b) => b[1] - a[1]) };

const CAT = { 'AI & Agents': ['🤖', 'c1'], 'Video & Animation': ['🎬', 'c2'], 'DevOps & Cloud': ['☁️', 'c3'], 'Certification & Learning': ['🎓', 'c4'], 'Business & Admin': ['💼', 'c5'], 'Data & Analytics': ['📊', 'c6'], 'Web & Apps': ['🌐', 'c7'], 'Testing & QA': ['🧪', 'c8'], 'Automation & Tools': ['🛠️', 'c0'], 'Other / Scratch': ['🧩', 'c0'] };
const GROUP = { 'AI & agents': ['🤖', 'c1'], 'Cloud & DevOps': ['☁️', 'c3'], 'Languages & web': ['💻', 'c7'], 'Video & motion': ['🎬', 'c2'], 'Data & testing': ['📊', 'c6'] };
const LANG = { HTML: 'c2', Shell: 'c3', Python: 'c1', JavaScript: 'c4', TypeScript: 'c7', 'C#': 'c6', PowerShell: 'c5', 'Jupyter Notebook': 'c8' };
const k = c => `style="--k:var(--${c || 'c0'})"`;

const PAGES = {
  index: ['🏠', 'Home', 'c1', 'Overview'], month: ['📋', 'This month', 'c7', 'Overview'], months: ['🗓️', 'Month by month', 'c2', 'Overview'], activity: ['🔥', 'Activity', 'c8', 'Overview'], trends: ['📈', 'Trends', 'c3', 'Overview'],
  repos: ['📦', 'All repos', 'c7', 'Projects'], categories: ['🗂️', 'Categories', 'c1', 'Projects'], languages: ['💻', 'Languages', 'c6', 'Projects'], stars: ['⭐', 'Most starred', 'c4', 'Projects'],
  skills: ['🧠', 'My skills', 'c5', 'Skills'], learned: ['🌱', 'When I learned them', 'c6', 'Skills'],
  about: ['ℹ️', 'How this works', 'c0', 'About'],
};
const page = document.body.dataset.page;
const SHOW = ['index', 'month', 'months', 'activity', 'trends', 'categories', 'languages', 'stars', 'skills', 'learned'];
document.documentElement.style.setProperty('--pc', `var(--${(PAGES[page] || PAGES.repos)[2]})`);

// ---- shared pieces ----
const link = (p, hash) => `${p}.html${hash ? '#' + hash : ''}`;
const hero = (h, p) => `<div class="hero"><h1>${h}</h1><p>${p}</p></div>`;
const stats = list => `<div class="stats">${list.map(([v, l, c, href]) => `<a class="stat" ${k(c)} href="${href}"><b>${typeof v === 'number' ? fmt(v) : esc(v)}</b><span>${l} →</span></a>`).join('')}</div>`;
const rows = (list, color, href) => { const max = Math.max(1, ...list.map(x => x[1])); return list.map(([t, v, label]) => `<a class="row" ${k(color(t))} href="${esc(href(t))}"><span class="t">${esc(label || t)}</span><i style="width:${v / max * 100}%"></i><span class="v">${fmt(v)}</span></a>`).join('') };
// Column chart: [key, value, axis label, tooltip]
const cols = (list, color, href, on, width = 0) => { const max = Math.max(1, ...list.map(x => x[1])); return `<div class="cols" style="--w:${width}px"><div>${list.map(([key, v, , tip]) => `<a class="col" ${k(color)} href="${esc(href(key))}" title="${esc(tip)}" aria-label="${esc(tip)}"${key === on ? ' aria-current="true"' : ''}><span class="n">${v || ''}</span><i style="height:${v / max * 88}%"></i></a>`).join('')}</div><ol aria-hidden="true">${list.map(x => `<li>${x[2]}</li>`).join('')}</ol></div>` };
const catTag = c => `<a class="tag" ${k(CAT[c][1])} href="${link('repos', 'cat-' + slug(c))}">${CAT[c][0]} ${esc(c)}</a>`;
const skillTag = s => `<a class="tag" ${k(GROUP[DATA.skills[s]][1])} href="${link('skills', slug(s))}">${esc(s)}</a>`;
const lock = r => r.priv ? ' 🔒' : '';
const table = (list, month) => list.length ? `<div class="scroll"><table><thead><tr><th>Project</th><th class="hide-s">Category</th><th class="hide-s">Language</th><th class="num">Commits${month ? '<span class="hide-s"> that month</span>' : ''}</th><th class="hide-s">Created</th></tr></thead><tbody>${list.map(r => `<tr><td><a href="${link('repo', encodeURIComponent(r.n))}">${esc(r.n)}</a>${lock(r)}${r.fork ? ' <small>fork</small>' : ''}<small>${esc(r.d)}</small></td><td class="hide-s">${catTag(r.cat)}</td><td class="hide-s">${esc(r.l || '–')}</td><td class="num">${fmt(month ? r.m[month] || 0 : commits(r))}</td><td class="num hide-s">${day(r.c)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="box">No projects match.</p>';

// A searchable, sortable list of repos. Options are kept while you type.
function lister(el, list, month, size = 40) {
  el.innerHTML = `<div class="bar"><input type="search" placeholder="🔎 Search these projects" aria-label="Search these projects"><select aria-label="Category"><option value="">All categories</option>${count(list, r => r.cat).map(([c, n]) => `<option value="${esc(c)}">${CAT[c][0]} ${esc(c)} (${n})</option>`).join('')}</select><select aria-label="Sort"><option value="work">Most commits first</option><option value="new"${month ? '' : ' selected'}>Newest first</option><option value="pushed">Last updated first</option><option value="stars">Most stars first</option><option value="name">Name A to Z</option></select></div><p class="note" aria-live="polite"></p><div class="list"></div>`;
  const [q, cat, sort] = el.querySelectorAll('input,select'); let shown = size;
  const by = { new: (a, b) => b.c.localeCompare(a.c), work: (a, b) => month ? (b.m[month] || 0) - (a.m[month] || 0) : commits(b) - commits(a), pushed: (a, b) => b.p.localeCompare(a.p), stars: (a, b) => b.s - a.s, name: (a, b) => a.n.localeCompare(b.n) };
  const draw = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    const got = list.filter(r => (!cat.value || r.cat === cat.value) && words.every(w => `${r.n} ${r.d} ${r.l} ${r.t.join(' ')} ${r.k.join(' ')}`.toLowerCase().includes(w))).sort(by[sort.value]);
    el.querySelector('.note').textContent = `Showing ${fmt(Math.min(shown, got.length))} of ${plural(got.length, 'project')}`;
    el.querySelector('.list').innerHTML = table(got.slice(0, shown), month) + (got.length > shown ? '<p style="margin-top:.8rem"><button class="btn">Show more</button></p>' : '');
    el.querySelector('.list .btn')?.addEventListener('click', () => { shown += size * 2; draw() });
  };
  for (const e of [q, cat, sort]) e.addEventListener('input', () => { shown = size; draw() });
  draw();
}

const hash = () => { try { return decodeURIComponent(location.hash.slice(1)) } catch { return '' } };
const main = $('#main');
const recentMonths = months.filter(m => m >= '2024-01');
const chartMonths = (list, value, tip) => list.map(m => [m, value(m), m.endsWith('-01') || m === list[0] ? `’${m.slice(2, 4)}` : MON[m.slice(5) - 1][0], `${monthName(m)}: ${tip(value(m))}`]);
const workIn = m => sum(repos.map(r => r.m[m] || 0));
const usedIn = s => repos.filter(r => r.k.includes(s));

// ---- pages ----
const VIEW = {
  index() {
    const now = madeIn(thisMonth), work = repos.filter(r => r.m[thisMonth]);
    main.innerHTML = hero(`${plural(now.length, kind)} created in ${monthName(thisMonth)}`, `${plural(repos.length, kind)} in total. Click any number, bar or project to go deeper.`)
      + stats([[repos.length, kind + 's', 'c7', link('repos')], [now.length, `created in ${MON[thisMonth.slice(5) - 1]}`, 'c2', link('months', thisMonth)], [work.length, `worked on in ${MON[thisMonth.slice(5) - 1]}`, 'c8', link('months', thisMonth)], [madeIn(thisMonth.slice(0, 4)).length, `created in ${thisMonth.slice(0, 4)}`, 'c3', link('repos', 'year-' + thisMonth.slice(0, 4))], [skillList().length, 'skills used', 'c5', link('skills')], [sum(repos.map(r => r.s)), 'stars', 'c4', link('stars')]])
      + `<div class="two"><div class="box"><h2>🗂️ What the projects are about</h2>${rows(count(repos, r => r.cat).map(([c, n]) => [c, n, `${CAT[c][0]} ${c}`]), c => CAT[c][1], c => link('repos', 'cat-' + slug(c)))}</div><div class="box"><h2>🧠 Skills used most</h2>${rows(skillList().slice(0, 10).map(s => [s.name, s.repos.length]), s => GROUP[DATA.skills[s]][1], s => link('skills', slug(s)))}</div></div>`
      + `<section><h2>🗓️ Created in ${monthName(thisMonth)}</h2><div id="now"></div></section>`;
    lister($('#now'), now, thisMonth);
  },

  month() {
    // Compare with the same days of last month, so a part-finished month is judged fairly.
    const m = thisMonth, prev = months[months.length - 2], today = +DATA.fetched.slice(8), name = MON[m.slice(5) - 1], before = MON[prev.slice(5) - 1];
    const report = x => {
      const inside = d => d.startsWith(x) && +d.slice(8) <= today, days = {}, work = [];
      for (const r of repos) { let n = 0; for (const d in r.w) if (inside(d)) { n += r.w[d]; days[d] = (days[d] || 0) + r.w[d] } if (n) work.push([r, n]) }
      return { made: repos.filter(r => inside(r.c)), work: work.sort((a, b) => b[1] - a[1]), days, commits: sum(work.map(w => w[1])) };
    };
    const a = report(m), b = report(prev), range = today === 1 ? '1' : `1–${today}`;
    const versus = (now, then) => now === then ? `same as ${before} ${range}` : `${fmt(Math.abs(now - then))} ${now > then ? 'more' : 'fewer'} than ${before} ${range}`;
    const best = Object.entries(a.days).sort((x, y) => y[1] - x[1])[0], active = Object.keys(a.days).length;
    const used = count(a.work.flatMap(([r]) => r.k.map(s => ({ s }))), x => x.s).slice(0, 10), fresh = skillList().filter(s => s.first === m);
    const list = Array.from({ length: today }, (_, i) => { const d = `${m}-${String(i + 1).padStart(2, '0')}`; return [d, a.days[d] || 0, i + 1, `${day(d)}: ${plural(a.days[d] || 0, 'commit')}, ${plural(a.made.filter(r => r.c === d).length, 'new repo')}`] });
    main.innerHTML = hero(`${name} so far: ${plural(a.made.length, kind)} created, ${plural(a.commits, 'commit')}`, `Report for ${range} ${monthName(m)}.${a.work.length ? ` Most work went into ${esc(a.work[0][0].n)}` : ''}${best ? `, and the busiest day was ${day(best[0])} with ${plural(best[1], 'commit')}.` : ''}`)
      + stats([[a.made.length, `repos created, ${versus(a.made.length, b.made.length)}`, 'c2', '#new'], [a.commits, `commits, ${versus(a.commits, b.commits)}`, 'c8', '#days'], [a.work.length, `projects worked on, ${versus(a.work.length, b.work.length)}`, 'c1', '#work'], [active, `active days out of ${today}`, 'c6', '#days']])
      + `<section class="box" id="days"><h2>🔥 Commits each day in ${name}</h2><p class="note">Point at a day for its new repos too.</p>${cols(list, 'c7', () => '#new', '', today * 24)}</section>`
      + `<div class="two"><div class="box" id="work"><h2>🏋️ Where the work went</h2><p class="note">Projects with the most commits this month.</p>${rows(a.work.slice(0, 10).map(([r, n]) => [r.n, n]), n => CAT[repos.find(r => r.n === n).cat][1], n => link('repo', encodeURIComponent(n)))}</div><div class="box"><h2>🧠 Skills in this month’s projects</h2><p class="note">${fresh.length ? `New this month: ${fresh.map(s => esc(s.name)).join(', ')}.` : 'By number of projects worked on.'}</p>${rows(used, s => GROUP[DATA.skills[s]][1], s => link('skills', slug(s)))}</div></div>`
      + `<section class="box"><h2>🗂️ What the new repos are about</h2>${rows(count(a.made, r => r.cat).map(([c, n]) => [c, n, `${CAT[c][0]} ${c}`]), c => CAT[c][1], c => link('repos', 'cat-' + slug(c)))}</section>`
      + `<section id="new"><h2>✨ Repos created in ${monthName(m)}</h2><div id="made"></div></section>`;
    lister($('#made'), a.made, m);
  },

  months() {
    const m = months.includes(hash()) ? hash() : thisMonth, i = months.indexOf(m);
    const made = madeIn(m), work = repos.filter(r => r.m[m]), older = work.filter(r => !r.c.startsWith(m));
    const list = m < '2024-01' ? months : recentMonths;
    main.innerHTML = hero(`${monthName(m)}: ${plural(made.length, kind)} created`, `${plural(work.length, 'project')} worked on, ${plural(workIn(m), 'commit')}.`)
      + `<section class="box"><h2>📊 Repos created each month</h2><p class="note">Click a month to see its projects.</p>${cols(chartMonths(list, x => madeIn(x).length, n => plural(n, 'repo') + ' created'), 'c2', x => '#' + x, m, list.length * 23)}</section>`
      + `<div class="bar">${i > 0 ? `<a class="btn" style="line-height:36px;text-decoration:none" href="#${months[i - 1]}">← ${monthName(months[i - 1])}</a>` : ''}<select id="pick" aria-label="Month">${months.slice().reverse().map(x => `<option value="${x}"${x === m ? ' selected' : ''}>${monthName(x)} (${madeIn(x).length})</option>`).join('')}</select>${i < months.length - 1 ? `<a class="btn" style="line-height:36px;text-decoration:none" href="#${months[i + 1]}">${monthName(months[i + 1])} →</a>` : ''}</div>`
      + `<section><h2>✨ Created in ${monthName(m)}</h2><div id="made"></div></section><section><h2>🔁 Older projects worked on in ${monthName(m)}</h2><p class="note">Created before this month, with commits during it.</p><div id="older"></div></section>`;
    $('#pick').addEventListener('change', e => location.hash = e.target.value);
    lister($('#made'), made, m); lister($('#older'), older, m);
    const box = $('.cols'); box.scrollLeft = box.scrollWidth;
  },

  activity() {
    const top = repos.map(r => [r.n, commits(r)]).sort((a, b) => b[1] - a[1]).slice(0, 15);
    const best = recentMonths.map(m => [m, workIn(m)]).sort((a, b) => b[1] - a[1])[0];
    const busy = months.map(m => [m, repos.filter(r => r.m[m]).length]).sort((a, b) => b[1] - a[1])[0];
    main.innerHTML = hero(`Busiest month: ${monthName(best[0])}`, `${plural(best[1], 'commit')} that month, across ${plural(repos.filter(r => r.m[best[0]]).length, 'project')}.`)
      + stats([[sum(repos.map(commits)), 'commits in all', 'c8', '#top'], [workIn(thisMonth), `commits in ${MON[thisMonth.slice(5) - 1]}`, 'c2', link('months', thisMonth)], [busy[1], `projects touched in ${monthName(busy[0])}, the most in a month`, 'c1', link('months', busy[0])]])
      + `<section class="box"><h2>🔥 Commits each month</h2><p class="note">Click a month to see what was worked on.</p>${cols(chartMonths(recentMonths, workIn, n => plural(n, 'commit')), 'c8', m => link('months', m), '', recentMonths.length * 30)}</section>`
      + `<section class="box" id="most"><h2>🏋️ Most worked on projects</h2><p class="note">By number of commits.</p>${rows(top, n => CAT[repos.find(r => r.n === n).cat][1], n => link('repo', encodeURIComponent(n)))}</section>`;
    main.querySelector('[href="#top"]').setAttribute('href', '#most');
  },

  trends() {
    const years = [...new Set(repos.map(r => r.c.slice(0, 4)))].sort();
    const main4 = count(repos, r => r.cat).map(x => x[0]).filter(c => CAT[c][1] !== 'c0').slice(0, 5), lang4 = count(repos, r => r.l).map(x => x[0]).filter(l => LANG[l]).slice(0, 5);
    const share = (y, keys, key, color, href) => { const all = madeIn(y), n = [...keys.map(c => [c, all.filter(r => key(r) === c).length]), ['Other', all.filter(r => !keys.includes(key(r))).length]]; return `<strong>${y}</strong> <span class="note">${plural(all.length, 'repo')}</span><div class="stack">${n.filter(x => x[1]).map(([c, v]) => `<a style="--k:var(--${color(c)});flex:${v}" href="${c === 'Other' ? link('repos', 'year-' + y) : href(c)}" title="${esc(`${y}, ${c}: ${plural(v, 'repo')} (${Math.round(v / all.length * 100)}%)`)}" aria-label="${esc(`${y}, ${c}: ${v}`)}"></a>`).join('')}</div>` };
    const legend = (keys, color) => `<div class="legend">${[...keys, 'Other'].map(c => `<span><span class="dot" ${k(color(c))}></span>${esc(c)}</span>`).join('')}</div>`;
    const cc = c => CAT[c]?.[1] || 'c0', lc = l => LANG[l] || 'c0', last = years.filter(y => y >= '2024');
    const peak = years.map(y => [y, madeIn(y).length]).sort((a, b) => b[1] - a[1])[0];
    main.innerHTML = hero(`${peak[0]} was the biggest year: ${plural(peak[1], 'new repo')}`, 'How the pace, the subjects and the languages changed.')
      + `<section class="box"><h2>📅 Repos created each year</h2><p class="note">Click a year to see its projects.</p>${cols(years.map(y => [y, madeIn(y).length, y, `${y}: ${plural(madeIn(y).length, 'repo')}`]), 'c3', y => link('repos', 'year-' + y))}</section>`
      + `<div class="two"><div class="box"><h2>🧭 Subjects by year</h2>${legend(main4, cc)}${last.map(y => share(y, main4, r => r.cat, cc, c => link('repos', 'cat-' + slug(c)))).join('')}</div><div class="box"><h2>💻 Languages by year</h2>${legend(lang4, lc)}${last.map(y => share(y, lang4, r => r.l, lc, l => link('repos', 'lang-' + slug(l)))).join('')}</div></div>`;
  },

  repos() {
    const h = hash(), [, type, v] = h.match(/^(cat|lang|year)-(.+)$/) || [];
    const test = { cat: r => slug(r.cat) === v, lang: r => slug(r.l) === v, year: r => r.c.startsWith(v) }[type];
    const list = test ? repos.filter(test) : repos;
    const name = !test || !list.length ? 'All repos' : type === 'cat' ? list[0].cat : type === 'lang' ? list[0].l : `Created in ${v}`;
    main.innerHTML = hero(`${esc(name)}: ${plural(list.length, 'project')}`, test ? `<a href="#">Show all ${fmt(repos.length)} projects</a>` : 'Search, filter and sort everything.') + '<section id="all"></section>';
    lister($('#all'), list);
  },

  repo() {
    const r = repos.find(x => x.n === hash());
    if (!r) { main.innerHTML = hero('Project not found', `<a href="${link('repos')}">See all projects</a>`); return }
    const ms = Object.keys(r.m).sort(), first = r.c.slice(0, 7), span = months.filter(m => m >= (ms[0] < first ? ms[0] : first) && m <= (ms.at(-1) || first));
    const like = repos.filter(x => x !== r).map(x => [x, x.k.filter(s => r.k.includes(s)).length + (x.cat === r.cat ? 1 : 0)]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1] || b[0].c.localeCompare(a[0].c)).slice(0, 6);
    document.title = `${r.n} · Erdem's GitHub projects`;
    main.innerHTML = hero(esc(r.n) + lock(r), `${esc(r.d || 'No description on GitHub.')}<br><a href="${esc(r.u)}" target="_blank" rel="noopener">Open on GitHub ↗</a>`)
      + stats([[day(r.c), 'created', 'c2', link('months', first)], [day(r.p), 'last updated', 'c8', link('months', months.includes(r.p.slice(0, 7)) ? r.p.slice(0, 7) : thisMonth)], [commits(r), 'commits', 'c1', link('activity')], [r.s, 'stars', 'c4', link('stars')], [r.l || 'None', 'main language', 'c6', r.l ? link('repos', 'lang-' + slug(r.l)) : link('languages')]])
      + `<div class="two"><div class="box"><h2>🗂️ Category</h2><div class="tags">${catTag(r.cat)}</div></div><div class="box"><h2>🧠 Skills used here</h2><div class="tags">${r.k.map(skillTag).join('') || 'None detected.'}</div></div></div>`
      + (ms.length ? `<section class="box"><h2>🔥 Commits each month</h2>${cols(chartMonths(span, m => r.m[m] || 0, n => plural(n, 'commit')).map(x => span.length < 13 ? [x[0], x[1], MON[x[0].slice(5) - 1].slice(0, 3), x[3]] : x), 'c8', m => link('months', m), '', span.length * 22)}</section>` : '')
      + (like.length ? `<section><h2>🔗 Similar projects</h2><div class="cards">${like.map(([x]) => `<a class="card" ${k(CAT[x.cat][1])} href="#${encodeURIComponent(x.n)}"><h3>${esc(x.n)}${lock(x)}</h3><p>${esc(x.d || x.cat)}</p></a>`).join('')}</div></section>` : '');
  },

  categories() {
    const list = count(repos, r => r.cat);
    main.innerHTML = hero(`Biggest subject: ${esc(list.filter(x => x[0] !== 'Other / Scratch')[0][0])}`, 'Projects are sorted by words in their name, description and topics. Click one to see its projects.')
      + `<section class="cards">${list.map(([c, n]) => { const mine = repos.filter(r => r.cat === c); return `<a class="card" ${k(CAT[c][1])} href="${link('repos', 'cat-' + slug(c))}"><h3>${CAT[c][0]} ${esc(c)}</h3><b>${fmt(n)}</b><p>${mine.filter(r => r.c.startsWith(thisMonth)).length} new this month</p><p>Latest: ${esc(mine[0].n)}</p></a>` }).join('')}</section>`;
  },

  languages() {
    const list = count(repos, r => r.l);
    main.innerHTML = hero(`${esc(list[0][0])} is the main language in ${fmt(list[0][1])} projects`, 'GitHub’s main language for each repo. Click one to see its projects.')
      + `<section class="box">${rows(list, l => LANG[l], l => link('repos', 'lang-' + slug(l)))}</section>`;
  },

  stars() {
    const list = repos.filter(r => r.s).sort((a, b) => b.s - a.s).slice(0, 25);
    main.innerHTML = hero(`${plural(sum(repos.map(r => r.s)), 'star')} across ${plural(repos.filter(r => r.s).length, 'project')}`, 'Click a project for its details.')
      + `<section class="box"><h2>⭐ Most starred</h2>${rows(list.map(r => [r.n, r.s]), n => CAT[repos.find(r => r.n === n).cat][1], n => link('repo', encodeURIComponent(n)))}</section>`;
  },

  skills() {
    const all = skillList(), one = all.find(s => slug(s.name) === hash());
    if (one) {
      const near = {}; for (const r of one.repos) for (const s of r.k) if (s !== one.name) near[s] = (near[s] || 0) + 1;
      main.innerHTML = hero(`${esc(one.name)}: ${plural(one.repos.length, 'project')}`, `First seen in a project created ${monthName(one.first)}. <a href="#">Back to all skills</a>`)
        + `<section class="box"><h2>📈 Projects using it, by year created</h2>${cols([...new Set(months.map(m => m.slice(0, 4)))].filter(y => y >= one.first.slice(0, 4)).map(y => { const n = one.repos.filter(r => r.c.startsWith(y)).length; return [y, n, y, `${y}: ${plural(n, 'project')}`] }), GROUP[one.group][1], y => link('repos', 'year-' + y))}</section>`
        + `<section><h2>🤝 Often used together with</h2><div class="tags">${Object.entries(near).sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => skillTag(x[0])).join('')}</div></section><section><h2>📦 Projects</h2><div id="with"></div></section>`;
      return lister($('#with'), one.repos);
    }
    main.innerHTML = hero(`${all.length} skills used across ${plural(repos.filter(r => r.k.length).length, 'project')}`, 'Found from each project’s files, main language, name and description. It shows what you’ve used and how often, not how good you are at it.')
      + `<div class="bar"><input id="sq" type="search" placeholder="🔎 Search skills" aria-label="Search skills"></div><div id="sk"></div>`;
    const draw = () => { const q = $('#sq').value.toLowerCase(); $('#sk').innerHTML = Object.entries(GROUP).map(([g, [icon, c]]) => { const list = all.filter(s => s.group === g && s.name.toLowerCase().includes(q)); return list.length ? `<section><h2>${icon} ${esc(g)}</h2><div class="cards">${list.map(s => `<a class="card" ${k(c)} href="#${slug(s.name)}"><h3>${esc(s.name)}</h3><b>${fmt(s.repos.length)}</b> project${s.repos.length === 1 ? '' : 's'}<p>${monthName(s.first)}${s.first === s.last ? '' : ' to ' + monthName(s.last)}</p></a>`).join('')}</div></section>` : '' }).join('') || '<p class="box">No skill matches.</p>' };
    $('#sq').addEventListener('input', draw); draw();
  },

  learned() {
    const by = {}; for (const s of skillList()) (by[s.first] ||= []).push(s);
    const list = Object.entries(by).sort((a, b) => b[0].localeCompare(a[0]));
    main.innerHTML = hero(`Newest: ${list[0][1].map(s => esc(s.name)).join(', ')}`, 'The month each skill first shows up in a project you created. You may have known it earlier.')
      + `<section class="cards">${list.map(([m, l]) => `<div class="card" ${k('c6')}><h3><a href="${link('months', m)}">${monthName(m)}</a></h3><div class="tags">${l.map(s => skillTag(s.name)).join('')}</div></div>`).join('')}</section>`;
  },

  about() {
    main.innerHTML = hero('How this works', `Data read from GitHub on ${day(DATA.fetched)}.`)
      + `<div class="two"><div class="box"><h2>🔄 Run it again</h2><p>On the Mac, in the repo folder:</p><pre>python3 scripts/fetch.py\npython3 scripts/build.py\ngit commit -am "Refresh data" && git push</pre><p>The site updates a minute or so after the push.</p></div>
      <div class="box"><h2>🔒 Private repos</h2><p>${DATA.private ? 'This is your private copy. It includes private repos (🔒), so don’t publish it.' : 'This site is public, so it leaves private repos out. To see everything, run <code>python3 scripts/build.py --private</code> and open <code>private/index.html</code>. That copy stays on the Mac.'}</p></div>
      <div class="box"><h2>📏 What’s counted</h2><p>Commits are yours, or an AI assistant’s in your repos, on the main branch. Bots and other people’s history are left out. Forks count as repos but not towards skills.</p></div>
      <div class="box"><h2>⌨️ Shortcuts</h2><p><b>/</b> search, <b>← →</b> previous or next page, <b>Space</b> pause the slideshow, <b>Esc</b> stop it.</p></div></div>`;
  },
};
let skillCache;
function skillList() {
  return skillCache ||= Object.entries(DATA.skills).map(([name, group]) => { const l = usedIn(name), c = l.map(r => r.c.slice(0, 7)).sort(); return { name, group, repos: l, first: c[0], last: c.at(-1) } }).filter(s => s.repos.length).sort((a, b) => b.repos.length - a.repos.length);
}

// ---- menus, themes, search ----
const THEMES = { light: '☀️', night: '🌙', ocean: '🌊', sunset: '🌅' };
const item = p => `<a href="${link(p)}"${p === page ? ' aria-current="page"' : ''}>${PAGES[p][0]} ${PAGES[p][1]}</a>`;
$('#top').innerHTML = `<button class="btn" id="burger" aria-label="Show or hide the left menu" title="Show or hide the left menu">☰</button><a class="brand" href="${link('index')}">🐙 <span>GitHub projects${DATA.private ? ' 🔒' : ''}</span></a><nav aria-label="Main pages">${['month', 'months', 'repos', 'skills', 'activity', 'trends'].map(item).join('')}</nav>
<div class="find"><input id="q" type="search" placeholder="🔎 Search everything" aria-label="Search projects, skills and months" autocomplete="off"><div class="hits"></div></div>
<div class="themes" role="group" aria-label="Theme">${Object.entries(THEMES).map(([t, i]) => `<button class="btn" data-t="${t}" title="${t[0].toUpperCase() + t.slice(1)} theme" aria-label="${t} theme">${i}</button>`).join('')}<button class="btn next" aria-label="Change theme">🎨</button></div><button class="btn" id="play"></button>`;
const groups = {}; for (const p in PAGES) (groups[PAGES[p][3]] ||= []).push(p);
$('#side').innerHTML = Object.entries(groups).map(([g, l]) => `<details open><summary>${g}</summary>${l.map(item).join('')}</details>`).join('');
const root = document.documentElement, small = matchMedia('(max-width:820px)');
if (small.matches) root.dataset.menu = 'closed';
$('#burger').addEventListener('click', () => { const shut = root.dataset.menu !== 'closed'; root.dataset.menu = shut ? 'closed' : 'open'; if (!small.matches) try { localStorage.setItem('menu', root.dataset.menu) } catch { } });
const theme = t => { if (t) { root.dataset.theme = t; try { localStorage.setItem('theme', t) } catch { } } document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === root.dataset.theme)) };
document.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => theme(b.dataset.t)));
$('.next').addEventListener('click', () => { const l = Object.keys(THEMES); theme(l[(l.indexOf(root.dataset.theme) + 1) % l.length]) });
theme();

const q = $('#q'), hits = $('.hits'); let on = 0;
const find = () => {
  const w = q.value.toLowerCase().split(/\s+/).filter(Boolean); on = 0;
  if (!w.length) { hits.innerHTML = ''; return }
  const all = [...Object.keys(PAGES).map(p => [PAGES[p].slice(0, 2).join(' '), 'Page', link(p), '']), ...months.slice().reverse().map(m => ['🗓️ ' + monthName(m), plural(madeIn(m).length, 'repo'), link('months', m), m]), ...skillList().map(s => ['🧠 ' + s.name, 'Skill', link('skills', slug(s.name)), '']), ...repos.map(r => [CAT[r.cat][0] + ' ' + r.n, day(r.c), link('repo', encodeURIComponent(r.n)), `${r.d} ${r.t.join(' ')}`])];
  const score = x => w.every(t => x[0].toLowerCase().includes(t)) ? 2 : w.every(t => `${x[0]} ${x[3]}`.toLowerCase().includes(t)) ? 1 : 0;
  const got = all.map(x => [score(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 12);
  hits.innerHTML = got.map(([, x], i) => `<a href="${esc(x[2])}"${i ? '' : ' class="on"'}><span>${esc(x[0])}</span><small>${esc(x[1])}</small></a>`).join('') || '<p>Nothing found.</p>';
};
q.addEventListener('input', find); q.addEventListener('focus', find);
q.addEventListener('keydown', e => {
  const l = [...hits.querySelectorAll('a')];
  if (e.key === 'Enter' && l[on]) l[on].click();
  if (e.key === 'Escape') { q.value = ''; find(); q.blur() }
  if (e.key.startsWith('Arrow') && l.length && /Up|Down/.test(e.key)) { e.preventDefault(); l[on].className = ''; on = (on + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; l[on].className = 'on'; l[on].scrollIntoView({ block: 'nearest' }) }
});
document.addEventListener('click', e => { if (!e.target.closest('.find') || e.target.closest('.hits a')) hits.innerHTML = '' });

// ---- slideshow: 8 seconds a page, round and round ----
const strip = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'show' }));
const go = d => location.href = link(SHOW[(SHOW.indexOf(page) + d + SHOW.length) % SHOW.length]);
const show = state => { store.set('show', state); strip.className = state === 'on' ? 'run' : state === 'held' ? 'run held' : ''; $('#play').innerHTML = state === 'on' ? '⏸️ <span>Pause</span>' : `▶️ <span>${state ? 'Resume' : 'Slideshow'}</span>`; $('#play').setAttribute('aria-label', state === 'on' ? 'Pause slideshow' : 'Start slideshow') };
strip.addEventListener('animationend', () => go(1));
$('#play').addEventListener('click', () => show(store.get('show') === 'on' ? 'held' : 'on'));
// Following a link by hand means you want to read, so hold the slideshow there.
document.addEventListener('click', e => { if (store.get('show') === 'on' && e.target.closest('a')) show('held') });
document.addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); q.focus() }
  if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'Escape') show(null);
  if (e.key === ' ' && store.get('show') && !e.target.closest('button,a,summary')) { e.preventDefault(); show(store.get('show') === 'on' ? 'held' : 'on') }
});

const draw = () => { VIEW[page](); main.insertAdjacentHTML('beforeend', `<footer>${DATA.private ? 'Private copy: includes private repos, so don’t publish it.' : 'Public repos only.'} Data from GitHub, ${day(DATA.fetched)}. <a href="${link('about')}">How this works</a></footer>`) };
addEventListener('hashchange', () => { if (page === 'activity' || page === 'month') return; const y = page === 'months' ? scrollY : 0; draw(); scrollTo(0, y) });
draw(); show(location.hash === '#slideshow' ? 'on' : store.get('show') || null);
}
