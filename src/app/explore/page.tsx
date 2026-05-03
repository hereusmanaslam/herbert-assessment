import { loadExploreData } from "@/data/load-explore-data";
import { ExploreShell } from "@/features/explore";

type PageProps = {
  searchParams?: Promise<{ preview?: string }>;
};

const ExplorePage = async ({ searchParams }: PageProps) => {
  const sp = (await searchParams) ?? {};
  const isPreview = sp.preview === "1";
  const data = await loadExploreData(isPreview);
  const mapAccessToken =
    process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? process.env.MAPBOX_API_KEY ?? "";

  return (
    <ExploreShell
      initialExperiences={data.experiences}
      cmsError={data.cmsError}
      usingFallback={data.usingFallback}
      isPreview={data.isPreview}
      mapAccessToken={mapAccessToken}
    />
  );
};

export { ExplorePage as default };
