"use client";

import clsx from "clsx";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useMemo, useRef } from "react";

import {
  committedListBoundsAtom,
  experiencesAtom,
  facilityTypeFilterAtom,
  mapBoundsAtom,
  searchAsMoveMapAtom,
  searchQueryAtom,
  selectedTagsAtom,
  visibleExperiencesAtom,
} from "@/atoms/explore";

export function ExploreFilters() {
  const [query, setQuery] = useAtom(searchQueryAtom);
  const [facility, setFacility] = useAtom(facilityTypeFilterAtom);
  const [selectedTags, setSelectedTags] = useAtom(selectedTagsAtom);
  const all = useAtomValue(experiencesAtom);
  const visible = useAtomValue(visibleExperiencesAtom);

  const facilityOptions = useMemo(() => {
    const s = new Set<string>();
    all.forEach((e) => s.add(e.facilityType));
    return ["all", ...[...s].sort((a, b) => a.localeCompare(b))];
  }, [all]);

  const tagOptions = useMemo(() => {
    const s = new Set<string>();
    all.forEach((e) => e.tags.forEach((t) => s.add(t)));
    return [...s].sort((a, b) => a.localeCompare(b));
  }, [all]);

  const countLabel = useMemo(() => {
    if (visible.length === 0) return "No facilities found";
    if (visible.length >= 10) return `${visible.length}+ facilities found`;
    return `${visible.length} facilities found`;
  }, [visible.length]);

  const toggleTag = (tag: string) => {
    setSelectedTags((cur) =>
      cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag],
    );
  };

  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-2.5">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="facility-search" className="sr-only">
            Search for name or suburb
          </label>
          <input
            ref={searchRef}
            id="facility-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for name or suburb"
            title="Search for name or suburb"
            className="h-11 w-full min-w-0 rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-3.5 pr-11 text-sm text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] outline-none ring-[var(--ring)] placeholder:text-[var(--muted)] focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10 dark:shadow-none dark:focus:border-zinc-600 dark:focus:ring-white/10"
          />
          <button
            type="button"
            className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-900 text-white shadow-sm transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            aria-label="Search"
            onClick={() => searchRef.current?.focus()}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15ZM21 21l-4.35-4.35"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="relative z-[1] w-full shrink-0 sm:w-[min(42%,11.75rem)] sm:min-w-[10.75rem]">
          <label htmlFor="facility-type" className="sr-only">
            All types of facilities
          </label>
          <select
            id="facility-type"
            value={facility}
            onChange={(e) => setFacility(e.target.value)}
            className="h-11 w-full min-w-0 cursor-pointer appearance-none rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 pl-3 pr-9 text-sm font-medium text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] outline-none ring-[var(--ring)] focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10 dark:shadow-none dark:focus:border-zinc-600 dark:focus:ring-white/10 sm:text-[13px]"
          >
            {facilityOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all" ? "All types of facilities" : opt}
              </option>
            ))}
          </select>
          <span
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>

      <p className="text-sm text-[var(--muted)]" aria-live="polite">
        {countLabel}
      </p>

      {tagOptions.length > 0 ? (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Tags</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tagOptions.map((tag) => {
              const on = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={
                    on
                      ? "rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1 text-xs font-medium text-white dark:border-white dark:bg-white dark:text-zinc-900"
                      : "rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs font-medium text-[var(--foreground)] hover:border-zinc-400/80 dark:hover:border-zinc-500"
                  }
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function MapSearchAsMoveControl() {
  const [searchAsMove, setSearchAsMove] = useAtom(searchAsMoveMapAtom);
  const mapBounds = useAtomValue(mapBoundsAtom);
  const setCommitted = useSetAtom(committedListBoundsAtom);

  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] shadow-[0_4px_14px_rgba(15,23,42,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)]">
      <span className="inline-flex shrink-0">
        <input
          type="checkbox"
          className="sr-only"
          checked={searchAsMove}
          onChange={(e) => {
            const checked = e.target.checked;
            setSearchAsMove(checked);
            if (!checked && mapBounds) setCommitted(mapBounds);
            if (checked) setCommitted(null);
          }}
        />
        <span
          aria-hidden
          className={clsx(
            "pointer-events-none flex size-[22px] items-center justify-center rounded border-2 transition-colors",
            searchAsMove
              ? "border-zinc-900 bg-zinc-900 dark:border-white dark:bg-white"
              : "border-zinc-300 bg-white dark:border-zinc-500 dark:bg-zinc-800",
          )}
        >
          {searchAsMove ? (
            <svg
              className="size-3.5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M20 6L9 17l-5-5"
                className="stroke-white dark:stroke-zinc-900"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </span>
      </span>
      <span className="select-none">Search as I move the map</span>
    </label>
  );
}
