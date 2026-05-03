import { describe, expect, it } from "vitest";

import type { Experience } from "@/types/experience";

import {
  applyExploreListFilters,
  filterExperiencesByBounds,
  filterExperiencesByFacilityType,
  filterExperiencesByQuery,
  filterExperiencesByTags,
  pointInBounds,
} from "./geo";

const base: Experience = {
  id: "1",
  slug: "a",
  fullSlug: "experiences/a",
  title: "A",
  description: "",
  imageUrl: null,
  tags: ["swim"],
  facilityType: "swim",
  categoryLabel: "Pool",
  addressLine: "Sydney, NSW",
  locationTag: "Sydney",
  lat: -33.86,
  lng: 151.2,
  externalUrl: null,
};

describe("pointInBounds", () => {
  it("returns true when bounds are null", () => {
    expect(pointInBounds(0, 0, null)).toBe(true);
  });

  it("detects point inside simple bbox", () => {
    const b = { west: 151.0, south: -34.1, east: 151.3, north: -33.5 };
    expect(pointInBounds(151.2, -33.86, b)).toBe(true);
    expect(pointInBounds(150, -33.86, b)).toBe(false);
  });
});

describe("filterExperiencesByBounds", () => {
  it("filters to visible region", () => {
    const items = [
      base,
      { ...base, id: "2", lng: 149, lat: -33.86 },
    ];
    const b = { west: 151.0, south: -34.1, east: 151.3, north: -33.5 };
    expect(filterExperiencesByBounds(items, b)).toHaveLength(1);
  });
});

describe("filterExperiencesByTags", () => {
  it("requires all selected tags", () => {
    const items = [
      base,
      { ...base, id: "2", tags: ["swim", "kids"], facilityType: "swim" },
    ];
    expect(filterExperiencesByTags(items, ["kids"])).toEqual([items[1]]);
  });
});

describe("filterExperiencesByQuery", () => {
  it("returns all when query is blank", () => {
    const items = [base, { ...base, id: "2", title: "Other" }];
    expect(filterExperiencesByQuery(items, "   ")).toEqual(items);
  });

  it("matches title case-insensitively", () => {
    const items = [base, { ...base, id: "2", title: "Bondi Pool" }];
    expect(filterExperiencesByQuery(items, "bondi")).toEqual([items[1]]);
  });

  it("matches tag substring without matching unrelated rows", () => {
    const items = [base, { ...base, id: "2", tags: ["outdoor"] }];
    expect(filterExperiencesByQuery(items, "out")).toEqual([items[1]]);
  });
});

describe("applyExploreListFilters", () => {
  it("chains bounds then facility then tags then query", () => {
    const b = { west: 151.0, south: -34.1, east: 151.3, north: -33.5 };
    const items = [
      { ...base, id: "1", title: "Alpha", facilityType: "swim", tags: ["kids"] },
      { ...base, id: "2", lng: 149, title: "Far", facilityType: "venue", tags: ["kids"] },
      { ...base, id: "3", title: "Hidden Pool", facilityType: "venue", tags: ["kids"] },
    ];
    const out = applyExploreListFilters(items, {
      bounds: b,
      facilityKey: "venue",
      selectedTags: ["kids"],
      query: "hidden",
    });
    expect(out).toEqual([items[2]]);
  });
});

describe("filterExperiencesByFacilityType", () => {
  it("returns all when key is all", () => {
    const items = [base, { ...base, id: "2", facilityType: "venue" }];
    expect(filterExperiencesByFacilityType(items, "all")).toHaveLength(2);
    expect(filterExperiencesByFacilityType(items, "")).toHaveLength(2);
  });

  it("filters by facility type", () => {
    const items = [base, { ...base, id: "2", facilityType: "venue" }];
    expect(filterExperiencesByFacilityType(items, "venue")).toEqual([items[1]]);
  });
});
