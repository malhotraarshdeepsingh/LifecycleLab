# Lifecycle Lab

An interactive [Astro](https://astro.build) site that builds the same counter in nine frameworks and compares how each one initializes, mounts, updates and cleans up.

**React · Vue · Svelte · Solid · Preact · Alpine · Lit · Angular · Astro**

## What’s inside

| Section | What you can do |
|---|---|
| Try it | Update, mount and unmount live components and watch their hooks fire |
| Updates | Step through what happens after a state change |
| Lifecycle | Compare two frameworks side by side, with a timeline and source code |
| Architecture | View diagrams and compare rendering, reactivity, hydration and more |
| Performance | Explore benchmark results for the counter |
| Experience | Compare learning curve, tooling and maintainability |
| Ecosystem | Check integrations, and community and adoption figures |
| Choose / Verdict | Get suggestions and see when to use each framework |

## Getting started

Use Node.js 24 LTS (24.15 or newer), which satisfies the Astro and Angular requirements.

```bash
npm install
npm run dev
```

Open http://localhost:4321.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run bench` | Run the benchmarks and rewrite `src/data/results.json` |
| `npm run stats` | Fetch GitHub and npm figures into `src/data/stats.json` |

## Project structure

```text
bench/run.mjs          Benchmark runner
scripts/stats.mjs      Community data fetcher
src/
  components/          Page sections, plus one folder per framework demo
  data/                Benchmark and community results
  lib/lifecycle.js     Shared event log and subscription tracking
  pages/index.astro    Main page
  pages/bench/         One isolated page per framework
astro.config.mjs       Framework integrations
```

## Benchmarks

```bash
npx playwright install chromium
npm run bench
```

The runner takes the median of 5 runs in Chromium with a 4x CPU slowdown and a simulated 1.6 Mbps, 100 ms network. The included results were measured on Linux.

Read them with care:

- They measure one tiny counter, not a real application.
- “Interactive” is the first successful click, not Lighthouse’s Time to Interactive.
- “Hydration” is the time from first paint to that click, including the JavaScript download.
- Load times are not like for like, because islands fetch JavaScript after the load event.

## Community data

`npm run stats` uses public GitHub and npm APIs. Set a `GITHUB_TOKEN` environment variable to avoid GitHub’s low anonymous rate limit. Values that could not be fetched show as `n/a`. Popularity is not a measure of technical quality.

## Notes

- Demos use Solid 1.x and Preact 10, although newer major versions exist.
- Astro components run on the server, so the Astro demo uses a native custom element.
- The update explainer and timelines are simplified models.
- Ratings, recommendations and compatibility labels are editorial summaries. Verify them against official documentation.

## Adding a framework

1. Add its demo under `src/components/` and its integration in `astro.config.mjs`.
2. Add a page under `src/pages/bench/` and its name in `bench/run.mjs`.
3. Add its entries to each comparison component and to `scripts/stats.mjs`.
