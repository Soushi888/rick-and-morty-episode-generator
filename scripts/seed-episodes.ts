/**
 * seed-episodes.ts — build src/lib/data/episodes.json from a hand-authored,
 * live-verified table of Rick and Morty episodes.
 *
 * Why a static table (not a slug formula): wco.tv and wcoflix.tv share the
 * IDENTICAL episode slug (only the domain differs), but the slug is NOT
 * formula-generatable. Three documented irregularities:
 *   1. Season 1 omits the `season-1` segment  → `rick-and-morty-episode-{E}-{slug}`
 *   2. S6E1 "Solaricks" has NO title slug      → `rick-and-morty-season-6-episode-1`
 *   3. Apostrophes: a hyphen in S1-5 (`look-who-s`, `the-abc-s`) but DELETED
 *      in S6+ (`thats-amorte`, `a-rick-in-king-morturs-mort`)
 * plus non-formula specials. So every slug below is captured verbatim from the
 * live wco.tv hub (https://www.wco.tv/anime/rick-and-morty), not regenerated.
 *
 * Coverage: S1-S8 (81 eps) + S9 (10 eps) = 91. As of 2026-07-09 the hub carries
 * S9 E1-7; S9 E8-10 (`provisional: true`) are not yet live and their slugs are
 * constructed from the standard S9 pattern — re-verify each once it airs
 * (2026-07-12 / 07-19 / 07-26).
 *
 * Run: bun run seed   (writes/overwrites src/lib/data/episodes.json)
 * The enrich step (bun run enrich) then fills description/characters/tags/rating.
 */

const WATCH_BASE = "https://www.wcoflix.tv";

type Row = {
  s: number;
  e: number;
  title: string;
  airDate: string;
  slug: string; // exact wco/wcoflix path (no leading slash), captured live
  provisional?: true; // unaired: link is a constructed candidate, verify when live
};

// season, episode, title, US air date (ISO), captured slug
const ROWS: Row[] = [
  // ── Season 1 (2013-14) — NOTE: no `season-1` segment in the slug ──
  { s: 1, e: 1, title: "Pilot", airDate: "2013-12-02", slug: "rick-and-morty-episode-1-pilot" },
  { s: 1, e: 2, title: "Lawnmower Dog", airDate: "2013-12-09", slug: "rick-and-morty-episode-2-lawnmower-dog" },
  { s: 1, e: 3, title: "Anatomy Park", airDate: "2013-12-16", slug: "rick-and-morty-episode-3-anatomy-park" },
  { s: 1, e: 4, title: "M. Night Shaym-Aliens!", airDate: "2014-01-13", slug: "rick-and-morty-episode-4-m-night-shaym-aliens" },
  { s: 1, e: 5, title: "Meeseeks and Destroy", airDate: "2014-01-20", slug: "rick-and-morty-episode-5-meeseeks-and-destroy" },
  { s: 1, e: 6, title: "Rick Potion #9", airDate: "2014-01-27", slug: "rick-and-morty-episode-6-rick-potion-9" },
  { s: 1, e: 7, title: "Raising Gazorpazorp", airDate: "2014-03-10", slug: "rick-and-morty-episode-7-raising-gazorpazorp" },
  { s: 1, e: 8, title: "Rixty Minutes", airDate: "2014-03-17", slug: "rick-and-morty-episode-8-rixty-minutes" },
  { s: 1, e: 9, title: "Something Ricked This Way Comes", airDate: "2014-03-24", slug: "rick-and-morty-episode-9-something-ricked-this-way-comes" },
  { s: 1, e: 10, title: "Close Rick-Counters of the Rick Kind", airDate: "2014-04-07", slug: "rick-and-morty-episode-10-close-rick-counters-of-the-rick-kind" },
  { s: 1, e: 11, title: "Ricksy Business", airDate: "2014-04-14", slug: "rick-and-morty-episode-11-ricksy-business" },

  // ── Season 2 (2015) ──
  { s: 2, e: 1, title: "A Rickle in Time", airDate: "2015-07-26", slug: "rick-and-morty-season-2-episode-1-a-rickle-in-time" },
  { s: 2, e: 2, title: "Mortynight Run", airDate: "2015-08-02", slug: "rick-and-morty-season-2-episode-2-mortynight-run" },
  { s: 2, e: 3, title: "Auto Erotic Assimilation", airDate: "2015-08-09", slug: "rick-and-morty-season-2-episode-3-auto-erotic-assimilation" },
  { s: 2, e: 4, title: "Total Rickall", airDate: "2015-08-16", slug: "rick-and-morty-season-2-episode-4-total-rickall" },
  { s: 2, e: 5, title: "Get Schwifty", airDate: "2015-08-23", slug: "rick-and-morty-season-2-episode-5-get-schwifty" },
  { s: 2, e: 6, title: "The Ricks Must Be Crazy", airDate: "2015-08-30", slug: "rick-and-morty-season-2-episode-6-the-ricks-must-be-crazy" },
  { s: 2, e: 7, title: "Big Trouble in Little Sanchez", airDate: "2015-09-13", slug: "rick-and-morty-season-2-episode-7-big-trouble-in-little-sanchez" },
  { s: 2, e: 8, title: "Interdimensional Cable 2: Tempting Fate", airDate: "2015-09-20", slug: "rick-and-morty-season-2-episode-8-interdimensional-cable-2-tempting-fate" },
  { s: 2, e: 9, title: "Look Who's Purging Now", airDate: "2015-09-27", slug: "rick-and-morty-season-2-episode-9-look-who-s-purging-now" },
  { s: 2, e: 10, title: "The Wedding Squanchers", airDate: "2015-10-04", slug: "rick-and-morty-season-2-episode-10-the-wedding-squanchers" },

  // ── Season 3 (2017) ──
  { s: 3, e: 1, title: "The Rickshank Rickdemption", airDate: "2017-04-01", slug: "rick-and-morty-season-3-episode-1-the-rickshank-rickdemption" },
  { s: 3, e: 2, title: "Rickmancing the Stone", airDate: "2017-07-30", slug: "rick-and-morty-season-3-episode-2-rickmancing-the-stone" },
  { s: 3, e: 3, title: "Pickle Rick", airDate: "2017-08-06", slug: "rick-and-morty-season-3-episode-3-pickle-rick" },
  { s: 3, e: 4, title: "Vindicators 3: The Return of Worldender", airDate: "2017-08-13", slug: "rick-and-morty-season-3-episode-4-vindicators-3-the-return-of-worldender" },
  { s: 3, e: 5, title: "The Whirly Dirly Conspiracy", airDate: "2017-08-20", slug: "rick-and-morty-season-3-episode-5-the-whirly-dirly-conspiracy" },
  { s: 3, e: 6, title: "Rest and Ricklaxation", airDate: "2017-08-27", slug: "rick-and-morty-season-3-episode-6-rest-and-ricklaxation" },
  { s: 3, e: 7, title: "The Ricklantis Mixup", airDate: "2017-09-10", slug: "rick-and-morty-season-3-episode-7-the-ricklantis-mixup" },
  { s: 3, e: 8, title: "Morty's Mind Blowers", airDate: "2017-09-17", slug: "rick-and-morty-season-3-episode-8-morty-s-mind-blowers" },
  { s: 3, e: 9, title: "The ABC's of Beth", airDate: "2017-09-24", slug: "rick-and-morty-season-3-episode-9-the-abc-s-of-beth" },
  { s: 3, e: 10, title: "The Rickchurian Mortydate", airDate: "2017-10-01", slug: "rick-and-morty-season-3-episode-10-the-rickchurian-mortydate" },

  // ── Season 4 (2019-20) ──
  { s: 4, e: 1, title: "Edge of Tomorty: Rick Die Rickpeat", airDate: "2019-11-10", slug: "rick-and-morty-season-4-episode-1-edge-of-tomorty-rick-die-rickpeat" },
  { s: 4, e: 2, title: "The Old Man and the Seat", airDate: "2019-11-17", slug: "rick-and-morty-season-4-episode-2-the-old-man-and-the-seat" },
  { s: 4, e: 3, title: "One Crew over the Crewcoo's Morty", airDate: "2019-11-24", slug: "rick-and-morty-season-4-episode-3-one-crew-over-the-crewcoo-s-morty" },
  { s: 4, e: 4, title: "Claw and Hoarder: Special Ricktim's Morty", airDate: "2019-12-08", slug: "rick-and-morty-season-4-episode-4-claw-and-hoarder-special-ricktim-s-morty" },
  { s: 4, e: 5, title: "Rattlestar Ricklactica", airDate: "2019-12-15", slug: "rick-and-morty-season-4-episode-5-rattlestar-ricklactica" },
  { s: 4, e: 6, title: "Never Ricking Morty", airDate: "2020-05-03", slug: "rick-and-morty-season-4-episode-6-never-ricking-morty" },
  { s: 4, e: 7, title: "Promortyus", airDate: "2020-05-10", slug: "rick-and-morty-season-4-episode-7-promortyus" },
  { s: 4, e: 8, title: "The Vat of Acid Episode", airDate: "2020-05-17", slug: "rick-and-morty-season-4-episode-8-the-vat-of-acid-episode" },
  { s: 4, e: 9, title: "Childrick of Mort", airDate: "2020-05-24", slug: "rick-and-morty-season-4-episode-9-childrick-of-mort" },
  { s: 4, e: 10, title: "Star Mort Rickturn of the Jerri", airDate: "2020-05-31", slug: "rick-and-morty-season-4-episode-10-star-mort-rickturn-of-the-jerri" },

  // ── Season 5 (2021) ──
  { s: 5, e: 1, title: "Mort Dinner Rick Andre", airDate: "2021-06-20", slug: "rick-and-morty-season-5-episode-1-mort-dinner-rick-andre" },
  { s: 5, e: 2, title: "Mortyplicity", airDate: "2021-06-27", slug: "rick-and-morty-season-5-episode-2-mortyplicity" },
  { s: 5, e: 3, title: "A Rickconvenient Mort", airDate: "2021-07-04", slug: "rick-and-morty-season-5-episode-3-a-rickconvenient-mort" },
  { s: 5, e: 4, title: "Rickdependence Spray", airDate: "2021-07-11", slug: "rick-and-morty-season-5-episode-4-rickdependence-spray" },
  { s: 5, e: 5, title: "Amortycan Grickfitti", airDate: "2021-07-18", slug: "rick-and-morty-season-5-episode-5-amortycan-grickfitti" },
  { s: 5, e: 6, title: "Rick & Morty's Thanksploitation Spectacular", airDate: "2021-07-25", slug: "rick-and-morty-season-5-episode-6-rick-morty-s-thanksploitation-spectacular" },
  { s: 5, e: 7, title: "Gotron Jerrysis Rickvangelion", airDate: "2021-08-01", slug: "rick-and-morty-season-5-episode-7-gotron-jerrysis-rickvangelion" },
  { s: 5, e: 8, title: "Rickternal Friendshine of the Spotless Mort", airDate: "2021-08-08", slug: "rick-and-morty-season-5-episode-8-rickternal-friendshine-of-the-spotless-mort" },
  { s: 5, e: 9, title: "Forgetting Sarick Mortshall", airDate: "2021-09-05", slug: "rick-and-morty-season-5-episode-9-forgetting-sarick-mortshall" },
  { s: 5, e: 10, title: "Rickmurai Jack", airDate: "2021-09-05", slug: "rick-and-morty-season-5-episode-10-rickmurai-jack" },

  // ── Season 6 (2022) — NOTE: apostrophes now DELETED; E1 has NO title slug ──
  { s: 6, e: 1, title: "Solaricks", airDate: "2022-09-04", slug: "rick-and-morty-season-6-episode-1" },
  { s: 6, e: 2, title: "Rick: A Mort Well Lived", airDate: "2022-09-11", slug: "rick-and-morty-season-6-episode-2-rick-a-mort-well-lived" },
  { s: 6, e: 3, title: "Bethic Twinstinct", airDate: "2022-09-18", slug: "rick-and-morty-season-6-episode-3-bethic-twinstinct" },
  { s: 6, e: 4, title: "Night Family", airDate: "2022-09-25", slug: "rick-and-morty-season-6-episode-4-night-family" },
  { s: 6, e: 5, title: "Final DeSmithation", airDate: "2022-10-02", slug: "rick-and-morty-season-6-episode-5-final-desmithation" },
  { s: 6, e: 6, title: "JuRicksic Mort", airDate: "2022-10-09", slug: "rick-and-morty-season-6-episode-6-juricksic-mort" },
  { s: 6, e: 7, title: "Full Meta Jackrick", airDate: "2022-11-20", slug: "rick-and-morty-season-6-episode-7-full-meta-jackrick" },
  { s: 6, e: 8, title: "Analyze Piss", airDate: "2022-11-27", slug: "rick-and-morty-season-6-episode-8-analyze-piss" },
  { s: 6, e: 9, title: "A Rick in King Mortur's Mort", airDate: "2022-12-04", slug: "rick-and-morty-season-6-episode-9-a-rick-in-king-morturs-mort" },
  { s: 6, e: 10, title: "Ricktional Mortpoon's Rickmas Mortcation", airDate: "2022-12-11", slug: "rick-and-morty-season-6-episode-10-ricktional-mortpoons-rickmas-mortcation" },

  // ── Season 7 (2023) ──
  { s: 7, e: 1, title: "How Poopy Got His Poop Back", airDate: "2023-10-15", slug: "rick-and-morty-season-7-episode-1-how-poopy-got-his-poop-back" },
  { s: 7, e: 2, title: "The Jerrick Trap", airDate: "2023-10-22", slug: "rick-and-morty-season-7-episode-2-the-jerrick-trap" },
  { s: 7, e: 3, title: "Air Force Wong", airDate: "2023-10-29", slug: "rick-and-morty-season-7-episode-3-air-force-wong" },
  { s: 7, e: 4, title: "That's Amorte", airDate: "2023-11-05", slug: "rick-and-morty-season-7-episode-4-thats-amorte" },
  { s: 7, e: 5, title: "Unmortricken", airDate: "2023-11-12", slug: "rick-and-morty-season-7-episode-5-unmortricken" },
  { s: 7, e: 6, title: "Rickfending Your Mort", airDate: "2023-11-19", slug: "rick-and-morty-season-7-episode-6-rickfending-your-mort" },
  { s: 7, e: 7, title: "Wet Kuat Amortican Summer", airDate: "2023-11-26", slug: "rick-and-morty-season-7-episode-7-wet-kuat-amortican-summer" },
  { s: 7, e: 8, title: "Rise of the Numbericons: The Movie", airDate: "2023-12-03", slug: "rick-and-morty-season-7-episode-8-rise-of-the-numbericons-the-movie" },
  { s: 7, e: 9, title: "Mort: Ragnarick", airDate: "2023-12-10", slug: "rick-and-morty-season-7-episode-9-mort-ragnarick" },
  { s: 7, e: 10, title: "Fear No Mort", airDate: "2023-12-17", slug: "rick-and-morty-season-7-episode-10-fear-no-mort" },

  // ── Season 8 (2025) ──
  { s: 8, e: 1, title: "Summer of All Fears", airDate: "2025-05-25", slug: "rick-and-morty-season-8-episode-1-summer-of-all-fears" },
  { s: 8, e: 2, title: "Valkyrick", airDate: "2025-06-01", slug: "rick-and-morty-season-8-episode-2-valkyrick" },
  { s: 8, e: 3, title: "The Rick, The Mort & The Ugly", airDate: "2025-06-08", slug: "rick-and-morty-season-8-episode-3-the-rick-the-mort-the-ugly" },
  { s: 8, e: 4, title: "The Last Temptation of Jerry", airDate: "2025-06-15", slug: "rick-and-morty-season-8-episode-4-the-last-temptation-of-jerry" },
  { s: 8, e: 5, title: "Cryo Mort a Rickver", airDate: "2025-06-22", slug: "rick-and-morty-season-8-episode-5-cryo-mort-a-rickver" },
  { s: 8, e: 6, title: "The Curicksous Case of Bethjamin Button", airDate: "2025-06-29", slug: "rick-and-morty-season-8-episode-6-the-curicksous-case-of-bethjamin-button" },
  { s: 8, e: 7, title: "Ricker than Fiction", airDate: "2025-07-06", slug: "rick-and-morty-season-8-episode-7-ricker-than-fiction" },
  { s: 8, e: 8, title: "Nomortland", airDate: "2025-07-13", slug: "rick-and-morty-season-8-episode-8-nomortland" },
  { s: 8, e: 9, title: "Morty Daddy", airDate: "2025-07-20", slug: "rick-and-morty-season-8-episode-9-morty-daddy" },
  { s: 8, e: 10, title: "Hot Rick", airDate: "2025-07-27", slug: "rick-and-morty-season-8-episode-10-hot-rick" },

  // ── Season 9 (2026) — E1-7 live-verified on the hub 2026-07-09 ──
  { s: 9, e: 1, title: "There's Something About Morty", airDate: "2026-05-24", slug: "rick-and-morty-season-9-episode-1-theres-something-about-morty" },
  { s: 9, e: 2, title: "Ricks Days, Seven Nights", airDate: "2026-05-31", slug: "rick-and-morty-season-9-episode-2-ricks-days-seven-nights" },
  { s: 9, e: 3, title: "Rick Fu Hustle", airDate: "2026-06-07", slug: "rick-and-morty-season-9-episode-3-rick-fu-hustle" },
  { s: 9, e: 4, title: "A Ricker Runs Through It", airDate: "2026-06-14", slug: "rick-and-morty-season-9-episode-4-a-ricker-runs-through-it" },
  { s: 9, e: 5, title: "Jer Bud", airDate: "2026-06-21", slug: "rick-and-morty-season-9-episode-5-jer-bud" },
  { s: 9, e: 6, title: "Erickerhead", airDate: "2026-06-28", slug: "rick-and-morty-season-9-episode-6-erickerhead" },
  { s: 9, e: 7, title: "MortGully: The Last Rickforest", airDate: "2026-07-05", slug: "rick-and-morty-season-9-episode-7-mortgully-the-last-rickforest" },
  // ── S9 E8-10: scheduled but NOT yet aired/live as of 2026-07-09 (constructed slugs — verify when live) ──
  { s: 9, e: 8, title: "Rickuiem Mort a Dream", airDate: "2026-07-12", slug: "rick-and-morty-season-9-episode-8-rickuiem-mort-a-dream", provisional: true },
  { s: 9, e: 9, title: "Salute Your Morts", airDate: "2026-07-19", slug: "rick-and-morty-season-9-episode-9-salute-your-morts", provisional: true },
  { s: 9, e: 10, title: "Field of Dreams", airDate: "2026-07-26", slug: "rick-and-morty-season-9-episode-10-field-of-dreams", provisional: true },
];

const pad = (n: number) => String(n).padStart(2, "0");
const formatEpisodeId = (s: number, e: number) => `S${pad(s)}E${pad(e)}`;

type Episode = {
  id: string;
  season: number;
  episode: number;
  title: string;
  watchUrl: string;
  airDate: string;
  description: string;
  characters: string[];
  tags: string[];
  imdbRating?: number;
};

const episodes: Episode[] = ROWS.sort((a, b) => a.s - b.s || a.e - b.e).map((r) => ({
  id: formatEpisodeId(r.s, r.e),
  season: r.s,
  episode: r.e,
  title: r.title,
  watchUrl: `${WATCH_BASE}/${r.slug}`,
  airDate: r.airDate,
  description: "",
  characters: [],
  tags: [],
}));

const outPath = new URL("../src/lib/data/episodes.json", import.meta.url).pathname;
await Bun.write(outPath, `${JSON.stringify(episodes, null, 2)}\n`);

const provisional = ROWS.filter((r) => r.provisional).length;
console.log(`Wrote ${episodes.length} episodes → ${outPath}`);
console.log(`Seasons: ${Math.min(...ROWS.map((r) => r.s))}-${Math.max(...ROWS.map((r) => r.s))}`);
console.log(`Provisional (unaired, constructed slug): ${provisional} — S9 E8-10`);
