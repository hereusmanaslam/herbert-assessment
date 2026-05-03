"use client";

import { useSetAtom } from "jotai";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

import {
  cmsErrorAtom,
  experiencesAtom,
  usingFallbackDataAtom,
} from "@/atoms/explore";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  ExperienceList,
  ExploreFilters,
  LocationPanel,
  MapSearchAsMoveControl,
} from "@/features/explore";
import { MapSkeleton } from "@/features/explore/map";
import type { Experience } from "@/types/experience";

const MapPane = dynamic(
  () =>
    import("@/features/explore/map/MapPane").then((mod) => ({
      default: mod.MapPane,
    })),
  { ssr: false, loading: () => <MapSkeleton /> },
);

type Props = {
  initialExperiences: Experience[];
  cmsError: string | null;
  usingFallback: boolean;
  isPreview: boolean;
  mapAccessToken: string;
};

export function ExploreShell({
  initialExperiences,
  cmsError,
  usingFallback,
  isPreview,
  mapAccessToken,
}: Props) {
  const setExperiences = useSetAtom(experiencesAtom);
  const setCmsError = useSetAtom(cmsErrorAtom);
  const setFallback = useSetAtom(usingFallbackDataAtom);
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setExperiences(initialExperiences);
    setCmsError(cmsError);
    setFallback(usingFallback);
  }, [initialExperiences, cmsError, usingFallback, setExperiences, setCmsError, setFallback]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--background)]">
      <SiteHeader />
      {isPreview ? (
        <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
          Preview mode: showing <strong>draft</strong> content from Storyblok.
        </div>
      ) : null}
      {cmsError ? (
        <div
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
          role="status"
        >
          CMS: {cmsError}
          {usingFallback ? " — showing bundled sample data for local demo." : ""}
        </div>
      ) : null}
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col p-4 pb-6 md:p-6 md:pb-8">
        <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-black/[0.06] bg-[var(--surface)] shadow-[0_12px_40px_-12px_rgba(15,23,42,0.18)] dark:border-white/[0.08] dark:shadow-[0_12px_48px_-12px_rgba(0,0,0,0.45)] md:flex-row md:rounded-3xl">
          <aside
            ref={asideRef}
            className="order-2 flex w-full min-w-[min(100%,280px)] flex-col gap-5 overflow-x-visible overflow-y-auto px-5 py-6 md:order-1 md:max-h-[min(880px,calc(100dvh-9rem))] md:w-[min(100%,44%)] md:min-w-[min(100%,20rem)] md:max-w-[520px] md:shrink-0 md:px-7 md:py-8"
            aria-label="Facility search and results"
          >
            <header>
              <h1 className="text-[1.375rem] font-bold leading-tight tracking-tight text-[var(--foreground)] md:text-2xl">
                Sydney Facilities Locator
              </h1>
              <p className="sr-only">
                Storyblok content with Mapbox — list and map stay in sync.
              </p>
            </header>
            <ExploreFilters />
            <h2 className="sr-only">Results</h2>
            <ExperienceList scrollRootRef={asideRef} />
            <LocationPanel />
          </aside>
          <section
            className="relative order-1 min-h-[300px] flex-1 md:order-2 md:min-h-[min(880px,calc(100dvh-9rem))]"
            aria-label="Map"
          >
            <div className="pointer-events-auto absolute left-1/2 top-3 z-10 max-w-[min(calc(100%-1.5rem),22rem)] -translate-x-1/2 px-3 md:top-4">
              <MapSearchAsMoveControl />
            </div>
            <MapPane accessToken={mapAccessToken} />
          </section>
        </div>
      </main>
    </div>
  );
}
