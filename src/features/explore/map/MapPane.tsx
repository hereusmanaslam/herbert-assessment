"use client";

import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import "mapbox-gl/dist/mapbox-gl.css";

import MapboxGeocoder, { type MapboxGeocoderResult } from "@mapbox/mapbox-gl-geocoder";
import { useAtomValue, useSetAtom } from "jotai";
import mapboxgl from "mapbox-gl";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import {
  mapBoundsAtom,
  searchAsMoveMapAtom,
  selectedLocationAtom,
  themeAtom,
  visibleExperiencesAtom,
} from "@/atoms/explore";
import type { Experience, MapBounds } from "@/types/experience";

/** Debounce map-bounds writes so pan/zoom does not refilter every frame. */
const MAP_BOUNDS_DEBOUNCE_MS = 280;

const DEFAULT_MAP_CENTER: [number, number] = [151.2093, -33.8688];

const SOURCE_ID = "experiences-geo";
const SHADOW_LAYER = "experiences-pin-shadow";
const HALO_LAYER = "experiences-halo";
const DOT_LAYER = "experiences-dots";
const STAR_LAYER = "experiences-star";
const VIEWPORT_SOURCE = "viewport-rect";

/** Override with `NEXT_PUBLIC_MAPBOX_STYLE` (Mapbox Studio URL). Default: colored streets (light) / dark (dark theme). */
function mapStyleFromEnv(theme: "light" | "dark"): string {
  const custom = process.env.NEXT_PUBLIC_MAPBOX_STYLE?.trim();
  if (custom) return custom;
  return theme === "dark"
    ? "mapbox://styles/mapbox/dark-v11"
    : "mapbox://styles/mapbox/streets-v12";
}

function toPointCollection(items: Experience[]) {
  return {
    type: "FeatureCollection" as const,
    features: items.map((e) => ({
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [e.lng, e.lat],
      },
      properties: { slug: e.slug, title: e.title },
    })),
  };
}

function viewportBoundsFeature(bounds: MapBounds | null) {
  if (!bounds) return { type: "FeatureCollection" as const, features: [] };
  const { west, south, east, north } = bounds;
  const ring: [number, number][] = [
    [west, south],
    [east, south],
    [east, north],
    [west, north],
    [west, south],
  ];
  return {
    type: "FeatureCollection" as const,
    features: [
      {
        type: "Feature" as const,
        properties: {},
        geometry: { type: "Polygon" as const, coordinates: [ring] },
      },
    ],
  };
}

export function MapPane({ accessToken }: { accessToken: string }) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setBounds = useSetAtom(mapBoundsAtom);
  const setSelected = useSetAtom(selectedLocationAtom);
  const selected = useAtomValue(selectedLocationAtom);
  const visible = useAtomValue(visibleExperiencesAtom);
  const liveBounds = useAtomValue(mapBoundsAtom);
  const searchAsMove = useAtomValue(searchAsMoveMapAtom);
  const theme = useAtomValue(themeAtom);
  const visibleRef = useRef(visible);
  const liveBoundsRef = useRef(liveBounds);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    liveBoundsRef.current = liveBounds;
  }, [liveBounds]);

  useEffect(() => {
    if (!accessToken || !containerRef.current) return;

    mapboxgl.accessToken = accessToken;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: mapStyleFromEnv(theme),
      center: DEFAULT_MAP_CENTER,
      zoom: 10,
      attributionControl: true,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    const geocoder = new MapboxGeocoder({
      accessToken,
      mapboxgl,
      marker: false,
      countries: "AU",
      flyTo: { speed: 1.3, curve: 1.2 },
      placeholder: "Search address on map…",
    });

    map.addControl(geocoder as mapboxgl.IControl, "top-left");

    geocoder.on("result", (e: { result: MapboxGeocoderResult }) => {
      const r = e.result;
      const center = r.center;
      if (!center || center.length < 2) return;
      setSelected({
        id: String(r.id ?? ""),
        placeName: String(r.place_name ?? ""),
        center: [center[0], center[1]],
        bbox: r.bbox,
      });
    });

    geocoder.on("clear", () => {
      setSelected(null);
    });

    const pushBounds = () => {
      const b = map.getBounds();
      if (!b) return;
      setBounds({
        west: b.getWest(),
        south: b.getSouth(),
        east: b.getEast(),
        north: b.getNorth(),
      });
    };

    const scheduleBounds = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(pushBounds, MAP_BOUNDS_DEBOUNCE_MS);
    };

    map.on("moveend", scheduleBounds);
    map.on("zoomend", scheduleBounds);

    map.once("load", () => {
      pushBounds();
      const vb = map.getBounds();
      const initialBounds: MapBounds | null = vb
        ? {
            west: vb.getWest(),
            south: vb.getSouth(),
            east: vb.getEast(),
            north: vb.getNorth(),
          }
        : null;

      map.addSource(VIEWPORT_SOURCE, {
        type: "geojson",
        data: viewportBoundsFeature(initialBounds),
      });
      map.addLayer({
        id: "viewport-fill",
        type: "fill",
        source: VIEWPORT_SOURCE,
        paint: {
          "fill-color": "#64748b",
          "fill-opacity": 0.08,
        },
      });
      map.addLayer({
        id: "viewport-line",
        type: "line",
        source: VIEWPORT_SOURCE,
        paint: {
          "line-color": "#1f2937",
          "line-width": 2.5,
          "line-opacity": 0.55,
        },
      });

      map.addSource(SOURCE_ID, {
        type: "geojson",
        data: toPointCollection([]),
      });
      map.addLayer({
        id: SHADOW_LAYER,
        type: "circle",
        source: SOURCE_ID,
        paint: {
          "circle-radius": 18,
          "circle-color": "#0f172a",
          "circle-opacity": 0.12,
          "circle-blur": 0.45,
        },
      });
      map.addLayer({
        id: HALO_LAYER,
        type: "circle",
        source: SOURCE_ID,
        paint: {
          "circle-radius": 13,
          "circle-color": "#1e40af",
          "circle-opacity": 0.38,
        },
      });
      map.addLayer({
        id: DOT_LAYER,
        type: "circle",
        source: SOURCE_ID,
        paint: {
          "circle-radius": 7,
          "circle-color": "#1e3a8a",
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#ffffff",
          "circle-opacity": 1,
        },
      });
      map.addLayer({
        id: STAR_LAYER,
        type: "symbol",
        source: SOURCE_ID,
        layout: {
          "text-field": "★",
          "text-size": 11,
          "text-allow-overlap": true,
          "text-ignore-placement": true,
        },
        paint: {
          "text-color": "#ffffff",
          "text-halo-color": "#1e3a8a",
          "text-halo-width": 0.6,
        },
      });

      const src = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource;
      src.setData(toPointCollection(visibleRef.current));

      map.on("click", DOT_LAYER, (ev) => {
        const slug = ev.features?.[0]?.properties?.slug as string | undefined;
        if (slug) router.push(`/explore/${slug}`);
      });
      map.on("mouseenter", DOT_LAYER, () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", DOT_LAYER, () => {
        map.getCanvas().style.cursor = "";
      });
    });

    mapRef.current = map;

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      map.remove();
      mapRef.current = null;
    };
  }, [accessToken, router, setBounds, setSelected, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      const src = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
      if (src) src.setData(toPointCollection(visible));
    };
    if (map.isStyleLoaded()) apply();
    else map.once("idle", apply);
  }, [visible]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    const vs = map.getSource(VIEWPORT_SOURCE) as mapboxgl.GeoJSONSource | undefined;
    if (!vs) return;
    if (searchAsMove && liveBounds) vs.setData(viewportBoundsFeature(liveBounds));
    else vs.setData({ type: "FeatureCollection", features: [] });
  }, [liveBounds, searchAsMove]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded() || !selected) return;
    if (!String(selected.id).startsWith("geolocate")) return;
    map.flyTo({
      center: selected.center,
      zoom: Math.max(map.getZoom(), 12.5),
      essential: true,
    });
  }, [selected]);

  if (!accessToken) {
    return (
      <div className="flex h-full min-h-[280px] items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-muted)] p-6 text-center text-sm text-[var(--muted)]">
        Set <code className="rounded bg-[var(--surface)] px-1">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in{" "}
        <code className="rounded bg-[var(--surface)] px-1">.env.local</code> to enable the map.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="map-pane-root h-full min-h-[280px] w-full overflow-hidden rounded-none border-0 border-t border-[var(--border)] shadow-none md:min-h-0 md:rounded-br-3xl md:rounded-tr-3xl md:border-l md:border-t-0 md:shadow-[inset_1px_0_0_var(--border)]"
      role="application"
      aria-label="Interactive map of Sydney sports facilities"
    />
  );
}
