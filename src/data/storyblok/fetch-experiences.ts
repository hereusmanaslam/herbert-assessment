import type { ISbStoryData } from "storyblok-js-client";

import { mapExperienceStory } from "@/data/storyblok/map-story";
import { createStoryblokDeliveryClient } from "@/data/storyblok/storyblok-delivery-client";
import type { Experience } from "@/types/experience";
import type { ExperienceBlok } from "@/types/storyblok-components";

export type FetchExperiencesResult =
  | { ok: true; experiences: Experience[]; source: "storyblok" }
  | { ok: false; experiences: Experience[]; source: "fallback"; error: string };

const STARTS_WITH = "experiences/";

export async function fetchExperiencesFromStoryblok(options: {
  version: "draft" | "published";
  token: string;
}): Promise<FetchExperiencesResult> {
  const { version, token } = options;
  if (!token) {
    return {
      ok: false,
      experiences: [],
      source: "fallback",
      error: "Missing STORYBLOK_API_TOKEN",
    };
  }

  try {
    const client = createStoryblokDeliveryClient(token);

    const res = await client.getStories({
      version,
      starts_with: STARTS_WITH,
      per_page: 100,
      page: 1,
    });

    const stories = res.data.stories as Array<ISbStoryData<ExperienceBlok>>;

    const experiences = stories
      .map(mapExperienceStory)
      .filter((e): e is Experience => Boolean(e));

    return { ok: true, experiences, source: "storyblok" };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Storyblok request failed";
    return {
      ok: false,
      experiences: [],
      source: "fallback",
      error: message,
    };
  }
}

export async function fetchExperienceBySlug(options: {
  slug: string;
  version: "draft" | "published";
  token: string;
}): Promise<Experience | null> {
  const { slug, version, token } = options;
  if (!token) return null;
  const fullSlug = `${STARTS_WITH}${slug}`.replace(/\/+$/, "");
  try {
    const client = createStoryblokDeliveryClient(token);
    const res = await client.getStory(fullSlug, { version });
    return mapExperienceStory(res.data.story as ISbStoryData<ExperienceBlok>);
  } catch {
    return null;
  }
}
