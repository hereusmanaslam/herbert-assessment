import { atom } from "jotai";

import { applyExploreListFilters } from "@/lib/geo";
import type { Experience, MapBounds, SelectedLocation } from "@/types/experience";

export const experiencesAtom = atom<Experience[]>([]);

export const selectedLocationAtom = atom<SelectedLocation | null>(null);

/** Live viewport from the map (always updated on move/zoom when map reports). */
export const mapBoundsAtom = atom<MapBounds | null>(null);

/** When “search as I move” is off, list filtering uses these bounds until cleared. */
export const committedListBoundsAtom = atom<MapBounds | null>(null);

/** Figma: “Search as I move the map” — when false, pan/zoom does not change the filtered list. */
export const searchAsMoveMapAtom = atom(true);

export const effectiveListBoundsAtom = atom((get) => {
  if (get(searchAsMoveMapAtom)) return get(mapBoundsAtom);
  const committed = get(committedListBoundsAtom);
  return committed ?? get(mapBoundsAtom);
});

/** Multiselect tag filter — experiences must include every selected tag. */
export const selectedTagsAtom = atom<string[]>([]);

/** Figma facility type dropdown — `all` shows every type. */
export const facilityTypeFilterAtom = atom<string>("all");

export const searchQueryAtom = atom("");

export const cmsErrorAtom = atom<string | null>(null);

export const usingFallbackDataAtom = atom(false);

export type ThemeMode = "light" | "dark";
export const themeAtom = atom<ThemeMode>("light");

export const visibleExperiencesAtom = atom((get) =>
  applyExploreListFilters(get(experiencesAtom), {
    bounds: get(effectiveListBoundsAtom),
    facilityKey: get(facilityTypeFilterAtom),
    selectedTags: get(selectedTagsAtom),
    query: get(searchQueryAtom),
  }),
);
