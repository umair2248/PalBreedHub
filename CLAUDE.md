@AGENTS.md

# PalBreedHub

Palworld 1.0 breeding calculator at https://palbreedhub.com. Next.js App Router with static export (`output: "export"`), TypeScript, Tailwind. Hosted on Hostinger shared hosting as plain HTML.

## Commands

- `npm run dev` – local dev server
- `npm test` – Vitest unit tests (run before every commit)
- `npm run build` – static export into `out/` (~3,300 pages, ~5 min)
- `npm run deploy` – build + upload to Hostinger over SSH (`scripts/deploy.mjs`); `npm run deploy:only` uploads the existing `out/`
- `npm run validate:data` – checks `data/pals.json`
- `npm run check:links` – after a build, checks every internal link in `out/` points at a real file

## Layout

- `app/(en)/` – English routes at the site root; `app/[locale]/` – the same routes for the other 10 languages
- `views/` – page bodies shared by both route trees (`HomeView`, `PalView`, `GuideView`, `InfoView`, ...)
- `components/` – UI; `components/site-links.ts` holds the site URL, nav/footer links and the GA4 ID
- `lib/breeding.ts` – breeding logic (formula, unique combos, parent index); `lib/i18n/dictionaries/*.ts` – UI strings for all 11 languages (add every new key to all of them)
- `content/*.md` – page text; `## Heading` sections, `## FAQ` with `### Question` items (rendered with FAQPage schema). `content/{name}.{locale}.md` overrides a language.
- `lib/pal-profile.ts` – generated intro + Quick facts for every Pal page; `content/pals/{slug}.md` (and `{slug}.{locale}.md`) adds optional hand-written text, see `content/pals/README.md`
- `lib/passive-guides.ts` + `views/PassiveGuideView.tsx` – English-only guides under `/passive-skills/{slug}/` (text in `content/best-crafting-passives.md`, `content/diamond-passives.md`; data tables are inserted after the section headings named in `dataBlocks()`, so keep those headings). Only `app/(en)/` has these routes; hreflang lists only en + x-default.
- `lib/mutation.ts` + `views/MutationView.tsx` + `components/MutationCalculator.tsx` – English-only `/mutations/` guide and mutation calculator (text in `content/mutations.md`; tables go after the headings "Mutation chance per egg" and "Mutation-only passive skills"). Odds are the community-tested 1% per egg / 3% with Extravagant Vegetable Cake.
- `lib/eggs.ts` + `views/EggsView.tsx` – English-only `/eggs/` guide (text in `content/eggs.md`; tables go after the headings "Palworld egg types", "Egg incubation times", "Which Pals hatch from each egg"). Egg = Pal's first element + size by rarity (1-4 normal, 5-7 Large, 8+ Huge); incubation = 1/12, 1/2, 1 × the "Time (h) to incubate Massive Egg" setting (72 h server default), halved at ideal temperature.
- Links in shared content to English-only pages (`/mutations/`, `/eggs/`, `/passive-skills/{slug}/`, `/tier-list/{slug}/`) stay on the English URL in every language (`ENGLISH_ONLY_PATH` in `lib/content.ts`); add new English-only routes there.
- `data/pals.json`, `data/unique-combos.json` – game data from MIT-licensed community datasets (sources on the About page)

## Notes

- Never compute `getParents()` in client components: the first call builds a ~41K-pair index and blocks phones for seconds. Compute on the server and pass small props (see `ParentPairs`).
- Anything that must survive a deploy on the server (Google/Bing verification files) goes in `public/`; the deploy replaces `public_html` completely.
- After every deploy, purge the Hostinger CDN (hPanel → Websites → palbreedhub.com → Performance → CDN → Purge all). Otherwise it keeps serving the old brotli-compressed pages to Chrome. Check with `curl -sI -H "Accept-Encoding: br" https://palbreedhub.com/` (look at `last-modified`).
- The build needs ~4 GB free on C: (`out/` alone is ~2.6 GB). `ENOSPC` or a build that hangs means the disk is full; `npm cache clean --force` frees a few GB.
- The build PC has ~8 GB RAM, so `next.config.ts` limits page rendering to 4 workers (`experimental.cpus`). A build that dies with "process out of memory" or exit code 134 means RAM is full: close Chrome and other apps and build again.
- AdSense: the script is in `app/layout.tsx` (publisher ID `ADSENSE_CLIENT` in `components/site-links.ts`), and `public/ads.txt` must keep the same pub ID. "Coming soon" info pages (no `content/{name}.md`) are `noindex` and left out of the sitemap.
- Deploys are slow mainly because Windows Defender scans every freshly built file in `out/`; excluding `out` and `.next` from Defender fixes it.
- Run `npm test` from a shell whose working directory is `C:devPalBreedHub` (capital C). From `c:...` (lowercase, e.g. Git Bash `/c/dev`) every test file fails with "failed to find the current suite" / "reading 'config'".
- `lib/breeding-path.ts` (BFS over generations) and `components/BreedingChart.tsx` (virtualized grid) call `getChildOutcomes` on the client; that's cheap because unique combos are indexed by pair. Still never call `getParents()` there.
- `experimental.inlineCss` was tried and made pages slower (CSS was duplicated in the RSC payload); don't re-enable it.

## Progress

The owner follows a 60-day daily plan. Days 1–23 are done (setup, data, calculators, Pal pages, layout, i18n, legal pages incl. Terms, technical SEO, GA4, speed fixes, Breeding Guide, Breeding Combos page, internal linking review, unique Pal page content, hand-written content for the top 10 Pals, content for 10 more Pals, Breeding Chart, Breeding Path Finder). Days 31–32 are also done (Best Crafting Passives and Diamond passives guides), Day 38 (Mutations guide + mutation calculator at /mutations/) and Day 39 (Eggs guide at /eggs/). Next: Day 27.
