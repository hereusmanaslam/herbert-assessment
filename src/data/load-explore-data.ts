import { fetchExperiencesFromStoryblok } from "@/data/storyblok/fetch-experiences";
import { MOCK_EXPERIENCES } from "@/lib/mock-experiences";
import type { Experience } from "@/types/experience";

export type ExploreLoaderResult = {
  experiences: Experience[];
  cmsError: string | null;
  usingFallback: boolean;
  isPreview: boolean;
};

export async function loadExploreData(isPreview: boolean): Promise<ExploreLoaderResult> {
  const token = process.env.STORYBLOK_API_TOKEN ?? "";
  const version = isPreview ? "draft" : "published";
  const result = await fetchExperiencesFromStoryblok({ token, version });

  if (result.ok) {
    return {
      experiences: result.experiences,
      cmsError: null,
      usingFallback: false,
      isPreview,
    };
  }

  return {
    experiences: MOCK_EXPERIENCES,
    cmsError: result.error || "Could not load experiences from Storyblok.",
    usingFallback: true,
    isPreview,
  };
}
