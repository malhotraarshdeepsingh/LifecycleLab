# Lifecycle lab
Needs Node 22.12+.

    npm install
    npm run dev   # http://localhost:4321

| Framework | Init | Mount | Update | Cleanup |
|---|---|---|---|---|
| React / Preact | useState initializer | useEffect [] | useEffect deps | effect return |
| Vue | script setup | onMounted | onUpdated | onUnmounted |
| Svelte 5 | script body | onMount | $effect | onMount return |
| Solid | component body | onMount | createEffect | onCleanup |
| Alpine | init() | $nextTick | $watch | destroy() |
| Lit | constructor | firstUpdated | updated | disconnectedCallback |
| Angular | ngOnInit | ngAfterViewInit | ngOnChanges | ngOnDestroy |
| Astro (custom element) | constructor | connectedCallback | manual DOM | disconnectedCallback |

Astro components themselves run only on the server, so the Astro demo uses a plain custom element.
Lit has no official Astro integration for this version, so it loads through a script tag.
Solid is pinned to 1.x.

## Benchmarks

    npx playwright install chromium
    npm run bench

Then restart `npm run dev`. Close other apps first for steadier numbers.
