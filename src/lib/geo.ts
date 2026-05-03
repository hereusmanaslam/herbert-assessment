import type { Experience, MapBounds } from "@/types/experience";

export function pointInBounds(
  lng: number,
  lat: number,
  bounds: MapBounds | null,
): boolean {
  if (!bounds) return true;
  const { west, south, east, north } = bounds;
  const inLng =
    west <= east
      ? lng >= west && lng <= east
      : lng >= west || lng <= east;
  const inLat = lat >= south && lat <= north;
  return inLng && inLat;
}

export function filterExperiencesByBounds(
  items: Experience[],
  bounds: MapBounds | null,
): Experience[] {
  if (!bounds) return items;
  return items.filter((e) => pointInBounds(e.lng, e.lat, bounds));
}

export function filterExperiencesByTags(
  items: Experience[],
  selectedTags: string[],
): Experience[] {
  if (!selectedTags.length) return items;
  return items.filter((e) =>
    selectedTags.every((t) => e.tags.includes(t)),
  );
}

export function filterExperiencesByQuery(
  items: Experience[],
  q: string,
): Experience[] {
  const s = q.trim().toLowerCase();
  if (!s) return items;
  return items.filter(
    (e) =>
      e.title.toLowerCase().includes(s) ||
      e.description.toLowerCase().includes(s) ||
      e.locationTag.toLowerCase().includes(s) ||
      e.addressLine.toLowerCase().includes(s) ||
      e.tags.some((t) => t.toLowerCase().includes(s)),
  );
}

/** `facilityKey` empty or `all` keeps the list unchanged (case-insensitive match on `facilityType`). */
export function filterExperiencesByFacilityType(
  items: Experience[],
  facilityKey: string,
): Experience[] {
  const k = facilityKey.trim().toLowerCase();
  if (!k || k === "all") return items;
  return items.filter((e) => e.facilityType.toLowerCase() === k);
}

/** Inputs for list + map filtering (single pipeline, unit-testable). */
export type ExploreListFilters = {
  bounds: MapBounds | null;
  facilityKey: string;
  selectedTags: string[];
  query: string;
};

/** Applies bounds, facility type, tags, then text search in that order. */
export function applyExploreListFilters(
  items: Experience[],
  filters: ExploreListFilters,
): Experience[] {
  let next = filterExperiencesByBounds(items, filters.bounds);
  next = filterExperiencesByFacilityType(next, filters.facilityKey);
  next = filterExperiencesByTags(next, filters.selectedTags);
  next = filterExperiencesByQuery(next, filters.query);
  return next;
}
