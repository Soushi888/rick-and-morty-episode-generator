# Rick and Morty Random Episode Generator

A static SPA that picks a random Rick and Morty episode from all 91 episodes across 9 seasons. Each pick links straight to its watch page on **www.wco.tv** (primary) and **www.wcoflix.tv** (fallback). Filter by season range, characters, and tags. Seen episodes are tracked in `localStorage`.

**Live:** https://soushi888.github.io/rick-and-morty-episode-generator/

## Features

- Random episode picker (uniform random index across the filtered pool)
- Every episode links to its **wco.tv** and **wcoflix.tv** watch page
- Filter by season range, featured characters, and episode tags
- Seen-episode tracking with localStorage persistence and in-card toggle
- Shareable URLs that restore the current episode and all filters
- Two-column layout on desktop — sticky picker/card, scrollable episode list
- Season jump navigation and sticky season headers in the episode list
- Space/Enter keyboard shortcut to spin
- Rick and Morty design: Permanent Marker font, portal-swirl backdrop, portal-green / lab-dark palette

## Development

```bash
bun install
bun run dev        # http://localhost:5173
```

## Building

```bash
NODE_ENV=production bun run build  # output → build/
bun run preview                    # preview locally
```

## Testing

```bash
bun run test          # unit tests (vitest)
bun run test:watch    # watch mode
bun run test:e2e      # Playwright e2e (requires dev server on :5173)
```

## Episode Data

Data lives in `src/lib/data/episodes.json` (91 episodes, committed) and is built by two scripts:

```bash
bun run seed     # scripts/seed-episodes.ts → rebuild episodes.json from the captured slug table
bun run enrich   # scripts/enrich-episodes.ts → fill descriptions, characters, tags
```

- **`seed`** holds the hand-authored, live-verified table of every episode's `season`, `episode`, `title`, `airDate`, and the exact **wco.tv / wcoflix.tv slug**. The slug is stored verbatim (not generated) because it is not formula-reducible: Season 1 omits the `season-1` segment, S6E1 "Solaricks" has no title slug, and apostrophes render as a hyphen in S1-5 but are deleted in S6+.
- **`enrich`** pulls descriptions (and refreshes air dates) from **TVmaze**, characters from **rickandmortyapi.com**, and derives tags. Coverage notes: descriptions cover all aired episodes; the free character API currently covers ~Seasons 1-5, so newer seasons list no characters yet.

### Season 9 (in progress)

Season 9 is airing weekly. As of the last data refresh, episodes 1-7 are live on the hub; episodes 8-10 are seeded with their scheduled dates and **constructed** watch-link slugs (marked `provisional` in `seed-episodes.ts`) — those three links 404 until the episodes air. Re-run `bun run seed && bun run enrich` after each new episode to refresh.

## Deployment

Deploys automatically to GitHub Pages on push to `main` via `.github/workflows/deploy.yml`. The repo must be named `rick-and-morty-episode-generator` so the Pages base path matches `svelte.config.js`.

## Tech Stack

- [SvelteKit](https://kit.svelte.dev) with `adapter-static` — Svelte 5 runes throughout
- [UnoCSS](https://unocss.dev) — Tailwind-compatible utilities + custom Rick and Morty theme
- [Vite 6](https://vitejs.dev)
- [Biome](https://biomejs.dev) — linting and formatting
- [Vitest](https://vitest.dev) + [Playwright](https://playwright.dev) — unit and e2e tests
