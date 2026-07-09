/**
 * Enrich src/lib/data/episodes.json with description, characters, and tags.
 * (airDate + watchUrl are already seeded by seed-episodes.ts.)
 *
 * Sources:
 *   TVmaze            → description (+ refreshes airDate, runtime). All seasons.
 *   rickandmortyapi   → characters per episode. Community API — solid for the
 *                       earlier seasons, thinner/empty for the newest ones
 *                       (coverage is reported at the end; empty ≠ error).
 *   Curated hand-map  → thematic tags (interdimensional-cable, evil-morty,
 *                       citadel, anthology, bottle-episode, multiverse, meta,
 *                       holiday). Hand-curated because R&M Fandom category
 *                       names are inconsistent; a small accurate map beats a
 *                       fragile scrape.
 *   Derived           → season-finale (last ep of a season), classic (S≤3),
 *                       movie-length (runtime > 45), canon (all episodes).
 *
 * Every phase is wrapped so a network failure degrades gracefully and never
 * discards the seeded data.
 *
 * Usage: bun run enrich
 */

import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

type EpisodeTag =
  | "canon"
  | "classic"
  | "season-finale"
  | "interdimensional-cable"
  | "evil-morty"
  | "citadel"
  | "anthology"
  | "bottle-episode"
  | "multiverse"
  | "holiday"
  | "movie-length"
  | "meta";

type Episode = {
  id: string;
  season: number;
  episode: number;
  title: string;
  watchUrl: string;
  airDate: string;
  description: string;
  characters: string[];
  tags: EpisodeTag[];
};

// Canonical display order for the top cast (drives character sort order).
const TOP_CHARACTERS = [
  "Rick",
  "Morty",
  "Summer",
  "Beth",
  "Jerry",
  "Mr. Poopybutthole",
  "Birdperson",
  "Squanchy",
  "Mr. Meeseeks",
  "Evil Morty",
  "Space Beth",
  "Unity",
];
const CHAR_ORDER = new Map(TOP_CHARACTERS.map((c, i) => [c, i]));

// Curated thematic tags keyed by episode id (the fun, filterable dimensions).
const HAND_TAGS: Record<string, EpisodeTag[]> = {
  S01E08: ["interdimensional-cable", "anthology"], // Rixty Minutes
  S01E10: ["evil-morty", "citadel", "multiverse"], // Close Rick-Counters (Evil Morty debut)
  S02E04: ["bottle-episode"], // Total Rickall (parasites trap the house)
  S02E08: ["interdimensional-cable", "anthology"], // Interdimensional Cable 2
  S03E01: ["citadel"], // The Rickshank Rickdemption
  S03E03: ["bottle-episode"], // Pickle Rick
  S03E07: ["evil-morty", "citadel", "anthology"], // The Ricklantis Mixup
  S03E08: ["anthology"], // Morty's Mind Blowers
  S04E06: ["meta", "anthology"], // Never Ricking Morty
  S04E08: ["bottle-episode"], // The Vat of Acid Episode
  S05E10: ["evil-morty", "citadel", "multiverse"], // Rickmurai Jack
  S06E01: ["multiverse"], // Solaricks
  S06E07: ["meta"], // Full Meta Jackrick
  S06E10: ["holiday"], // Ricktional Mortpoon's Rickmas Mortcation
  S07E05: ["evil-morty", "citadel"], // Unmortricken
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ── Phase 1: TVmaze → description + runtime (+ airDate refresh) ────────────────

type TVData = { airDate: string; description: string; runtime: number };

async function fetchTVmaze(): Promise<Map<string, TVData>> {
  console.log("Phase 1: TVmaze (description + runtime)...");
  const map = new Map<string, TVData>();
  try {
    const res = await fetch(
      "https://api.tvmaze.com/singlesearch/shows?q=rick%20and%20morty&embed=episodes",
    );
    const show = (await res.json()) as {
      _embedded?: {
        episodes: Array<{
          season: number;
          number: number;
          airdate: string;
          summary: string | null;
          runtime: number | null;
        }>;
      };
    };
    const eps = show._embedded?.episodes ?? [];
    for (const ep of eps) {
      const id = `S${String(ep.season).padStart(2, "0")}E${String(ep.number).padStart(2, "0")}`;
      map.set(id, {
        airDate: ep.airdate ?? "",
        description: ep.summary ? stripHtml(ep.summary) : "",
        runtime: ep.runtime ?? 22,
      });
    }
    console.log(`  → ${map.size} episodes`);
  } catch (e) {
    console.warn("  TVmaze failed, keeping seeded airDate; descriptions blank:", e);
  }
  return map;
}

// ── Phase 2: rickandmortyapi → characters ─────────────────────────────────────

// Resolve the ids of the top cast. Family ids (1-5) are stable/canonical;
// the rest are resolved by name query so we don't guess.
async function resolveTopCharIds(): Promise<Map<number, string>> {
  const ids = new Map<number, string>([
    [1, "Rick"],
    [2, "Morty"],
    [3, "Summer"],
    [4, "Beth"],
    [5, "Jerry"],
  ]);
  const queries: Array<{ q: string; short: string; match: RegExp }> = [
    { q: "Poopybutthole", short: "Mr. Poopybutthole", match: /poopybutthole/i },
    { q: "Birdperson", short: "Birdperson", match: /birdperson|phoenixperson/i },
    { q: "Squanchy", short: "Squanchy", match: /^squanchy$/i },
    { q: "Meeseeks", short: "Mr. Meeseeks", match: /meeseeks/i },
    { q: "Evil Morty", short: "Evil Morty", match: /evil morty/i },
    { q: "Space Beth", short: "Space Beth", match: /space beth/i },
    { q: "Unity", short: "Unity", match: /^unity$/i },
  ];
  for (const { q, short, match } of queries) {
    try {
      const res = await fetch(
        `https://rickandmortyapi.com/api/character/?name=${encodeURIComponent(q)}`,
      );
      if (!res.ok) continue; // 404 = no match; skip
      const data = (await res.json()) as { results?: Array<{ id: number; name: string }> };
      for (const c of data.results ?? []) {
        if (match.test(c.name)) ids.set(c.id, short);
      }
    } catch {
      /* best effort */
    }
    await sleep(120);
  }
  return ids;
}

async function fetchCharacters(topIds: Map<number, string>): Promise<Map<string, string[]>> {
  console.log("Phase 2: rickandmortyapi (characters)...");
  const map = new Map<string, string[]>();
  try {
    let url: string | null = "https://rickandmortyapi.com/api/episode";
    while (url) {
      const res = await fetch(url);
      if (!res.ok) break;
      const data = (await res.json()) as {
        info: { next: string | null };
        results: Array<{ episode: string; characters: string[] }>;
      };
      for (const ep of data.results) {
        const names = ep.characters
          .map((u) => {
            const m = u.match(/\/character\/(\d+)/);
            return m ? topIds.get(Number(m[1])) : undefined;
          })
          .filter((n): n is string => !!n);
        const uniq = [...new Set(names)].sort(
          (a, b) => (CHAR_ORDER.get(a) ?? 99) - (CHAR_ORDER.get(b) ?? 99),
        );
        if (uniq.length) map.set(ep.episode, uniq); // ep.episode is like "S01E01"
      }
      url = data.info.next;
      await sleep(120);
    }
    console.log(`  → ${map.size} episodes with top-cast characters`);
  } catch (e) {
    console.warn("  rickandmortyapi failed, characters left empty:", e);
  }
  return map;
}

// ── Phase 3: derived tags ─────────────────────────────────────────────────────

function derivedTags(ep: Episode, lastEpPerSeason: Map<number, number>, runtime: number): EpisodeTag[] {
  const tags: EpisodeTag[] = ["canon"];
  if (ep.episode === lastEpPerSeason.get(ep.season)) tags.push("season-finale");
  if (ep.season <= 3) tags.push("classic");
  if (runtime > 45) tags.push("movie-length");
  return tags;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const epPath = join(import.meta.dir, "../src/lib/data/episodes.json");
  const episodes: Episode[] = JSON.parse(readFileSync(epPath, "utf-8"));

  const lastEpPerSeason = new Map<number, number>();
  for (const ep of episodes) {
    const cur = lastEpPerSeason.get(ep.season) ?? 0;
    if (ep.episode > cur) lastEpPerSeason.set(ep.season, ep.episode);
  }

  const tvmaze = await fetchTVmaze();
  const topIds = await resolveTopCharIds();
  const characters = await fetchCharacters(topIds);

  console.log("Merging...");
  for (const ep of episodes) {
    const tv = tvmaze.get(ep.id);
    if (tv) {
      if (tv.airDate) ep.airDate = tv.airDate;
      if (tv.description) ep.description = tv.description;
    }

    const chars = characters.get(ep.id);
    if (chars?.length) ep.characters = chars;

    const hand = HAND_TAGS[ep.id] ?? [];
    const derived = derivedTags(ep, lastEpPerSeason, tv?.runtime ?? 22);
    ep.tags = [...new Set([...hand, ...derived])] as EpisodeTag[];
  }

  writeFileSync(epPath, `${JSON.stringify(episodes, null, 2)}\n`);

  const w = (fn: (ep: Episode) => boolean) => episodes.filter(fn).length;
  const n = episodes.length;
  console.log(`\nWrote ${n} episodes → ${epPath}`);
  console.log("Coverage:");
  console.log(`  airDate:     ${w((e) => !!e.airDate)}/${n}`);
  console.log(`  description: ${w((e) => !!e.description)}/${n}`);
  console.log(`  characters:  ${w((e) => e.characters.length > 0)}/${n}`);
  console.log(`  tags:        ${w((e) => e.tags.length > 0)}/${n}`);
}

main().catch(console.error);
