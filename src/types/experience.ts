/** Normalised experience used by map, list, and detail views. */
export type Experience = {
  id: string;
  /** Last path segment, e.g. `bondi-aquatic` for route `/explore/bondi-aquatic` */
  slug: string;
  fullSlug: string;
  title: string;
  description: string;
  imageUrl: string | null;
  tags: string[];
  /** Primary facility type for Figma “All types” filter (CMS or derived). */
  facilityType: string;
  /** Card category line, e.g. “Park”. */
  categoryLabel: string;
  /** Card address line; falls back to region if unset in CMS. */
  addressLine: string;
  locationTag: string;
  lat: number;
  lng: number;
  externalUrl: string | null;
};

export type MapBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
};

export type SelectedLocation = {
  id: string;
  placeName: string;
  center: [number, number];
  bbox?: [number, number, number, number];
};
