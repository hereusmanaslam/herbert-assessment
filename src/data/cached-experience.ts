import { cache } from "react";

import { fetchExperienceBySlug } from "@/data/storyblok/fetch-experiences";

/**
 * One Storyblok fetch per slug/version per request (metadata + page share it).
 */
export const getCachedExperienceBySlug = cache(
  async (slug: string, version: "draft" | "published") => {
    const token = process.env.STORYBLOK_API_TOKEN ?? "";
    return fetchExperienceBySlug({ slug, version, token });
  },
);
