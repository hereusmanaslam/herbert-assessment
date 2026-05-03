/**
 * Hand-authored types for Storyblok `experience` stories (see `map-story.ts`).
 * Regenerate when the space schema changes: `npm run storyblok:types`
 * (requires `npx storyblok login` and `STORYBLOK_SPACE_ID`).
 */
import type { ISbStoryData } from "storyblok-js-client";

export type StoryblokMultilink = {
  id?: string;
  url?: string;
  linktype?: string;
  fieldtype?: string;
  cached_url?: string;
};

export type StoryblokAsset = {
  filename?: string | null;
  alt?: string | null;
};

export type ExperienceBlok = {
  component: "experience";
  title: string;
  description?: string;
  image?: StoryblokAsset;
  tags?: string[];
  /** Single link or first link when the API returns an array. */
  external_link?: StoryblokMultilink | StoryblokMultilink[];
  location_tag?: string;
  /** Optional: used for facility-type filter + category when set. */
  facility_type?: string;
  /** Optional: short category for cards (e.g. Park). */
  category?: string;
  /** Optional: single-line address for cards. */
  address?: string;
  lat?: number | string;
  lng?: number | string;
};

export type PageBlok = {
  component: "page";
  title?: string;
  body?: unknown[];
};

export type ExperienceStory = ISbStoryData<ExperienceBlok>;
export type PageStory = ISbStoryData<PageBlok>;
