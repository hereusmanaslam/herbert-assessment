import type { StoryblokAsset } from "@/types/storyblok-components";

export function storyblokImageUrl(
  asset: StoryblokAsset | undefined,
  width = 800,
): string | null {
  const filename = asset?.filename;
  if (!filename) return null;
  if (filename.startsWith("http")) return filename;
  const path = filename.replace(/^\/+/, "");
  return `https://a.storyblok.com/f/${width}x0/${path}`;
}
