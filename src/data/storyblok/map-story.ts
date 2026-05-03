import type { ISbStoryData } from "storyblok-js-client";

import type { Experience } from "@/types/experience";
import type { ExperienceBlok } from "@/types/storyblok-components";

import { storyblokImageUrl } from "./asset-url";

function num(v: number | string | undefined, fallback: number): number {
  if (v === undefined || v === "") return fallback;
  const raw = typeof v === "string" ? v.trim().replace(",", ".") : v;
  const n = typeof raw === "string" ? Number.parseFloat(raw) : raw;
  return Number.isFinite(n) ? n : fallback;
}

function linkUrl(link: ExperienceBlok["external_link"]): string | null {
  if (!link) return null;
  const node = Array.isArray(link) ? link[0] : link;
  if (!node) return null;
  const u = node.cached_url || node.url;
  return u || null;
}

function titleCaseTag(tag: string): string {
  if (!tag) return "";
  return tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();
}

/**
 * Maps a Storyblok story (root component `experience`) to the app model.
 * Invalid stories are skipped so CMS editors cannot break the whole map.
 */
export function mapExperienceStory(
  story: ISbStoryData<ExperienceBlok>,
): Experience | null {
  const c = story.content;
  if (!c || c.component !== "experience") return null;
  const title = (c.title || "").trim();
  if (!title) return null;
  const lat = num(c.lat, Number.NaN);
  const lng = num(c.lng, Number.NaN);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const slug = String(
    story.slug ?? story.full_slug?.split("/").pop() ?? story.id,
  );

  const tags = Array.isArray(c.tags) ? c.tags.filter(Boolean) : [];
  const locationTag = (c.location_tag || "").trim() || "Sydney";
  const facilityRaw = (c.facility_type || "").trim().toLowerCase();
  const facilityType = facilityRaw || (tags[0] ? String(tags[0]).toLowerCase() : "general");
  const categoryLabel =
    (c.category || "").trim() || titleCaseTag(String(tags[0] || "")) || "Sports";
  const addressLine =
    (c.address || "").trim() ||
    (locationTag ? `${locationTag}, NSW` : "Sydney, NSW");

  return {
    id: story.uuid,
    slug,
    fullSlug: story.full_slug,
    title,
    description: (c.description || "").trim(),
    imageUrl: storyblokImageUrl(c.image, 900),
    tags,
    facilityType,
    categoryLabel,
    addressLine,
    locationTag,
    lat,
    lng,
    externalUrl: linkUrl(c.external_link),
  };
}
