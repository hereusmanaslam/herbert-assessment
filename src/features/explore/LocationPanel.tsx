"use client";

import { useAtomValue, useSetAtom } from "jotai";
import { useCallback, useState } from "react";

import { mapBoundsAtom, selectedLocationAtom } from "@/atoms/explore";

export function LocationPanel() {
  const selected = useAtomValue(selectedLocationAtom);
  const bounds = useAtomValue(mapBoundsAtom);
  const setSelected = useSetAtom(selectedLocationAtom);
  const [geoHint, setGeoHint] = useState<string | null>(null);

  const useMyLocation = useCallback(() => {
    setGeoHint(null);
    if (!navigator.geolocation) {
      setGeoHint("Geolocation is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { longitude, latitude } = pos.coords;
        setSelected({
          id: `geolocate-${Date.now()}`,
          placeName: "Your location",
          center: [longitude, latitude],
        });
      },
      (err) => {
        const code = err?.code;
        if (code === 1) setGeoHint("Location permission denied. Allow location for this site in browser settings.");
        else if (code === 2) setGeoHint("Position unavailable. Try again or use map search.");
        else if (code === 3) setGeoHint("Location request timed out. Try again.");
        else setGeoHint("Could not read your location.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }, [setSelected]);

  return (
    <section
      className="rounded-2xl border border-black/[0.04] bg-[var(--card)] px-4 py-3.5 dark:border-white/[0.06]"
      aria-labelledby="location-panel-heading"
    >
      <h2 id="location-panel-heading" className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        Map search
      </h2>
      {selected ? (
        <dl className="mt-2 space-y-1.5 text-sm">
          <div>
            <dt className="text-xs text-[var(--muted)]">Place</dt>
            <dd className="font-medium text-[var(--foreground)]">{selected.placeName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--muted)]">Coordinates</dt>
            <dd className="font-mono text-xs text-[var(--foreground)]">
              {selected.center[1].toFixed(5)}, {selected.center[0].toFixed(5)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
          Use the map search (top-left on the map) to fly to a suburb or address.
        </p>
      )}
      {bounds ? (
        <p className="mt-2 text-[11px] leading-relaxed text-[var(--muted)]">
          Viewport (WGS84):{" "}
          <span className="font-mono text-[var(--foreground)]">
            {bounds.south.toFixed(3)}, {bounds.west.toFixed(3)} → {bounds.north.toFixed(3)},{" "}
            {bounds.east.toFixed(3)}
          </span>
        </p>
      ) : null}
      <button
        type="button"
        onClick={useMyLocation}
        className="mt-3 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 text-xs font-semibold text-[var(--foreground)] transition hover:border-zinc-400/80 dark:hover:border-zinc-500"
      >
        Use my location
      </button>
      {geoHint ? (
        <p className="mt-2 text-xs leading-relaxed text-amber-800 dark:text-amber-200" role="status">
          {geoHint}
        </p>
      ) : null}
    </section>
  );
}
