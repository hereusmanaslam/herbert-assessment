# Sydney Sports Facility Explorer

Next.js (App Router) + TypeScript + Tailwind, Mapbox (Geocoder + GL), Storyblok (`experiences/*` stories), Jotai, and GSAP. UI is aligned with the Figma reference [Sydney Sport Facilities Locator](https://www.figma.com/design/4QHtXVXN1sepztMpbwaKMR/Sydney-Sport-Facilities-Locator).

## Project setup and run instructions

```bash
cp .env.example .env.local
```

Fill `.env.local` using the keys described in [`.env.example`](.env.example): Storyblok (`STORYBLOK_API_TOKEN`, `STORYBLOK_SPACE_ID`) and Mapbox (`NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` and/or `MAPBOX_API_KEY`). If Storyblok Delivery returns a region error, add `STORYBLOK_REGION` (`eu`, `ap`, `us`, `ca`, or `cn`) to match the space settings.

```bash
npm install
npm run dev
```

Open [http://localhost:3000/explore](http://localhost:3000/explore). Draft content: append `?preview=1`.

Other useful commands: `npm run build` (production build), `npm run lint`, `npm test` (Vitest), `npm run test:e2e` (Playwright; runs `next build` then `next start` on `127.0.0.1:3005` by default). For Playwright’s first run: `npx playwright install chromium`.

## Architectural rationale

Routes under `src/app/` stay thin: server components load CMS data once (`loadExploreData`, `fetchExperienceBySlug`), then pass serialisable props into a client **feature shell** (`ExploreShell`). **Jotai** atoms hold map and list state (`mapBoundsAtom`, `experiencesAtom`, filter atoms) so the map, filters, and list share one source of truth without deep prop drilling.

Storyblok content is normalised in **`src/data/storyblok/map-story.ts`** into a typed **`Experience`** model (`src/types/`). **`src/lib/geo.ts`** contains pure functions for bounds, text search, facility type, and tags; a derived **`visibleExperiencesAtom`** applies the same rules the map uses for GeoJSON, so the list and pins never disagree.

```mermaid
flowchart TB
  subgraph appRouter [app]
    explorePage[explore/page.tsx]
    slugPage[explore/slug/page.tsx]
  end
  subgraph dataLayer [src/data]
    loadExplore[loadExploreData]
    sb[Storyblok fetch + map-story]
  end
  subgraph featureExplore [src/features/explore]
    shell[ExploreShell]
    filters[ExploreFilters]
    list[ExperienceList + GSAP]
    map[MapPane]
  end
  explorePage --> loadExplore
  explorePage --> shell
  slugPage --> sb
  shell --> filters
  shell --> list
  shell --> map
  loadExplore --> sb
```

Shared UI layout lives in `src/components/layout/`; explore-specific UI lives in `src/features/explore/` (including `map/`). Barrel files under `src/features/explore`, `src/data`, `src/atoms`, and `src/lib` keep imports consistent.

## Trade-offs and limitations

- **Data volume** — Experiences are fetched once (`per_page: 100`) and filtered in memory. Scaling up would mean pagination, server-side geo filters, or both.
- **Storyblok** — `@storyblok/react` is present for editor/visual parity; runtime delivery uses **`storyblok-js-client`** on the server.
- **Map style** — Optional `NEXT_PUBLIC_MAPBOX_STYLE`; otherwise Mapbox defaults differ for light vs dark theme.
- **Exports** — `src/` uses named exports only (enforced by ESLint) so modules stay tree-shakeable and imports stay grep-friendly.

## Notes on performance or animation decisions

- **GSAP** — ScrollTrigger uses the scrollable **aside** as `scroller` so card reveals stay stable in the split list/map layout.
- **Reduced motion** — `prefers-reduced-motion: reduce` skips heavier GSAP paths; a lighter transition still runs for location changes when motion is allowed.
- **Mapbox** — Map bounds updates are debounced so pan and zoom do not trigger a filter pass on every frame.

## (Optional) Loom video walkthrough (2–5 mins)

No Loom is embedded in this repository. If a walkthrough is required, it can be linked from the submission channel separately.

## Disclosure of any AI assistance used during development

This project was developed with **AI coding assistance** (structure, refactors, tests, and documentation). Please verify Storyblok and Mapbox behaviour in your own environment.
