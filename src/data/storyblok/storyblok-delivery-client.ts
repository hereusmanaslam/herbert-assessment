import Storyblok from "storyblok-js-client";

/** Single place for Delivery API client options (region, token). */
export function createStoryblokDeliveryClient(accessToken: string) {
  return new Storyblok({
    accessToken,
    ...(process.env.STORYBLOK_REGION
      ? { region: process.env.STORYBLOK_REGION }
      : {}),
  });
}
