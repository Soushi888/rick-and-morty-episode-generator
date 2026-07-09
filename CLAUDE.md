# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev          # start dev server (port 5173)
bun run build        # production build → build/
bun run preview      # preview the production build
bun run check        # svelte-kit sync + type check
bun run test         # vitest unit tests (run once)
bun run test:watch   # vitest in watch mode
bun run test:e2e     # playwright e2e (requires dev server running on :5173)
bun run seed         # rebuild episodes.json from the captured slug table
bun run enrich       # fill descriptions/characters/tags from TVmaze + rickandmortyapi
```

Lint/format with Biome (not eslint/prettier):
```bash
bunx biome check .        # lint + format check
bunx biome check --write .  # auto-fix
```

Run a single unit test file:
```bash
bun run test tests/unit/picker.test.ts
```

## Architecture

**Static SPA deployed to GitHub Pages** at `/rick-and-morty-episode-generator/`. `@sveltejs/adapter-static` with `fallback: 'index.html'`. The `paths.base` in `svelte.config.js` is set to `/rick-and-morty-episode-generator` when `NODE_ENV=production`.

**Episode data** lives in `src/lib/data/episodes.json` — 91 episodes across 9 seasons, committed to the repo. Built by two scripts:
- `scripts/seed-episodes.ts` (`bun run seed`) — the source of truth: a hand-authored table of `season/episode/title/airDate/slug`, written to `episodes.json`.
- `scripts/enrich-episodes.ts` (`bun run enrich`) — merges in descriptions (TVmaze), characters (rickandmortyapi.com), and derived/curated tags.

**Watch links.** Each episode stores one wcoflix `watchUrl`; the card shows **wco.tv as the primary "WATCH NOW"** link (derived from the wcoflix URL by `toWcoUrl` domain-swap in `src/lib/types.ts`) and **wcoflix.tv as a fallback**. Both hosts share the identical slug. The slug is stored verbatim per episode and never regenerated at runtime — it is not formula-reducible:
- Season 1 omits the `season-1` segment: `rick-and-morty-episode-{E}-{slug}`.
- S6E1 "Solaricks" has no title slug: `rick-and-morty-season-6-episode-1`.
- Apostrophes: a hyphen in S1-5 (`look-who-s`), deleted in S6+ (`thats-amorte`).
There is deliberately no `toWatchUrl` slug builder in `types.ts`.

**Picker logic** (`src/lib/picker.ts`) uses `Math.floor(Math.random() * episodes.length)` — plain uniform random index into the filtered pool.

**Stores** (`src/lib/stores/`) — all Svelte 5 `.svelte.ts` files using classes with `$state`/`$derived` runes. No Svelte 4 `writable`/`derived`:
- `episode.svelte.ts` — `episodeStore.current` and `episodeStore.spinning`
- `filters.svelte.ts` — `filterStore` with per-field `$state`, `filterStore.filtered` (`$derived`), `filterStore.count` (`$derived`), cross-tracks `seenStore.ids`
- `seen.svelte.ts` — `seenStore.ids` (`$state<Set<EpisodeId>>`), persists to `localStorage` under `rm-seen-episodes`

**URL state** (`src/lib/url-state.ts`) encodes/decodes filter state and current episode into query params (`?ep=S03E07&s=1-9&c=Rick&t=classic`). Synced in `+page.svelte` via `$effect` gated by a `ready` flag — the `setTimeout(() => { ready = true }, 0)` in `onMount` defers past SvelteKit's `initialize()` so `replaceState` is never called before the router is set.

**Styling** — UnoCSS (`presetUno`) + custom Rick and Morty theme (`rm-green`, `rm-blue`, `rm-dark`, `rm-darker`, `font-rm`) in `uno.config.ts`. Global CSS in `src/app.css` includes Permanent Marker font classes (`.rm-logo`, `.rm-heading`), the portal-swirl SVG background via `body::after` (`static/portal.svg`), and custom range slider thumb styling.

**Layout** — two-column grid on `lg+` screens: left panel (picker + episode card) is `sticky top-8`, right panel (filters + episode list) scrolls naturally. Single column on mobile.

## Key Constraints

- `$lib` alias maps to `src/lib/`.
- All stores are `.svelte.ts` — runes only, no `writable`/`derived` from `svelte/store`.
- All components use Svelte 5 runes: `$props()`, `$state()`, `$derived()`, `$effect()`, `onclick` (not `on:click`).
- `replaceState` from `$app/navigation` must never be called before the SvelteKit router initializes — always gate with the `ready` + `setTimeout` pattern in `+page.svelte`.
- E2E tests expect the dev server at `http://localhost:5173` — start it manually before running `test:e2e`.
- `MAX_SEASON = 9` in `src/lib/types.ts` — update when a new season is added, then add rows to `scripts/seed-episodes.ts` and re-run `bun run seed && bun run enrich`.
- **Season 9 is airing weekly.** New/unaired episodes (currently S9 E8-10) are seeded with `provisional: true` and constructed slugs that 404 until they air. Re-verify each slug against the live wco.tv hub once the episode is live.
- GitHub Pages deployment requires `NODE_ENV=production bun run build` for the base path to resolve correctly.
