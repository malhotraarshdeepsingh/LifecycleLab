// Fetches public figures. Set GITHUB_TOKEN to avoid GitHub's low anonymous rate limit.
import { readFile, writeFile } from 'node:fs/promises';
const list = [['React','facebook/react','react','react'],['Vue','vuejs/core','vue','vue'],['Svelte','sveltejs/svelte','svelte','svelte'],['Solid','solidjs/solid','solid-js','solidjs'],['Preact','preactjs/preact','preact','preact'],['Alpine','alpinejs/alpine','alpinejs','alpinejs'],['Lit','lit/lit','lit','lit'],['Angular','angular/angular','@angular/core','angular'],['Astro','withastro/astro','astro','astro']];
const file = 'src/data/stats.json';
const old = JSON.parse(await readFile(file, 'utf8').catch(() => '{"rows":[]}'));
const token = process.env.GITHUB_TOKEN;
async function get(url) {
  try {
    const r = await fetch(url, { headers: url.includes('api.github') && token ? { authorization: `Bearer ${token}` } : {} });
    return r.ok ? { body: await r.json(), link: r.headers.get('link') } : null;
  } catch { return null; }
}
// with per_page=1, the last page number is the total
const count = (r) => r && Number(r.link?.match(/[?&]page=(\d+)>; rel="last"/)?.[1] ?? r.body.length);
const day = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const rows = [];
for (const [name, repo, pkg, keyword] of list) {
  const gh = `https://api.github.com/repos/${repo}`;
  const [info, people, pulls, releases, npm, week, before, search] = await Promise.all([
    get(gh), get(`${gh}/contributors?per_page=1&anon=1`), get(`${gh}/pulls?per_page=1`), get(`${gh}/releases?per_page=100`),
    get(`https://registry.npmjs.org/${pkg}`),
    get(`https://api.npmjs.org/downloads/point/last-week/${pkg}`),
    get(`https://api.npmjs.org/downloads/point/${day(372)}:${day(366)}/${pkg}`),
    get(`https://registry.npmjs.org/-/v1/search?text=keywords:${keyword}&size=1`),
  ]);
  const prs = count(pulls), latest = npm?.body['dist-tags'].latest;
  const now = {
    name, version: latest, released: npm?.body.time[latest].slice(0, 10),
    releases: npm && Object.entries(npm.body.time).filter(([v, t]) => /^\d+\.\d+\.\d+$/.test(v) && t.slice(0, 10) > day(365)).length,
    stars: info?.body.stargazers_count, contributors: count(people),
    prs, issues: info && prs != null ? info.body.open_issues_count - prs : null,
    downloads: week?.body.downloads,
    growth: week && before?.body.downloads ? Math.round((week.body.downloads / before.body.downloads - 1) * 100) : null,
    packages: search?.body.total,
  };
  // keep the previous value when a request fails
  const prev = old.rows.find((r) => r.name === name) ?? {};
  for (const k in now) now[k] ??= prev[k] ?? null;
  rows.push(now);
}
await writeFile(file, JSON.stringify({ date: day(0), rows }, null, 1));
console.table(rows);
