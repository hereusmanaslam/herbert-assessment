"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAtomValue } from "jotai";
import type { RefObject } from "react";
import { useRef } from "react";

import {
  effectiveListBoundsAtom,
  experiencesAtom,
  selectedLocationAtom,
  visibleExperiencesAtom,
} from "@/atoms/explore";
import { ExperienceCard } from "@/features/explore/ExperienceCard";
import { filterExperiencesByBounds } from "@/lib/geo";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  scrollRootRef: RefObject<HTMLElement | null>;
};

export function ExperienceList({ scrollRootRef }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const visible = useAtomValue(visibleExperiencesAtom);
  const allExperiences = useAtomValue(experiencesAtom);
  const listBounds = useAtomValue(effectiveListBoundsAtom);
  const selected = useAtomValue(selectedLocationAtom);
  const ids = visible.map((e) => e.id).join("|");

  const inMapBoundsOnly = filterExperiencesByBounds(allExperiences, listBounds);
  const outsideViewport =
    !visible.length &&
    allExperiences.length > 0 &&
    listBounds !== null &&
    inMapBoundsOnly.length === 0;

  useGSAP(
    () => {
      const grid = gridRef.current;
      const scroller = scrollRootRef.current;
      if (!grid || !scroller) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        gsap.set(grid.querySelectorAll("[data-card]"), { clearProps: "all" });
        return;
      }

      const cards = grid.querySelectorAll("[data-card]");
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: {
            trigger: grid,
            scroller,
            start: "top 92%",
            once: true,
          },
        },
      );
    },
    { scope: gridRef, dependencies: [ids, scrollRootRef] },
  );

  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
      gsap.fromTo(
        grid,
        { autoAlpha: 0.88 },
        { autoAlpha: 1, duration: 0.32, ease: "power1.out" },
      );
    },
    { scope: gridRef, dependencies: [selected?.id] },
  );

  if (!visible.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-5 py-10 text-center">
        <p className="text-sm font-semibold text-[var(--foreground)]">No facilities in this view</p>
        {outsideViewport ? (
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            You have {allExperiences.length} venue{allExperiences.length === 1 ? "" : "s"} in Storyblok, but none fall inside the current map area. Check{" "}
            <strong className="text-[var(--foreground)]">latitude / longitude</strong> (Sydney is roughly lat&nbsp;-33.9, lng&nbsp;151.2), or pan/zoom the map
            so the pin lies inside the view.
          </p>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            Move the map, turn on &quot;search as I move&quot;, or clear filters.
          </p>
        )}
      </div>
    );
  }

  return (
    <div ref={gridRef} className="flex flex-col gap-3 sm:gap-3.5">
      {visible.map((e) => (
        <div key={e.id} data-card>
          <ExperienceCard experience={e} />
        </div>
      ))}
    </div>
  );
}
