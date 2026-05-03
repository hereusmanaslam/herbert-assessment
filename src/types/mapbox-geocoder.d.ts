declare module "@mapbox/mapbox-gl-geocoder" {
  import type mapboxgl from "mapbox-gl";

  /** Subset of Mapbox Geocoding API fields used by this app. */
  export type MapboxGeocoderResult = {
    id?: string | number;
    place_name?: string;
    center?: [number, number];
    bbox?: [number, number, number, number];
  };

  export type GeocoderOptions = {
    accessToken: string;
    mapboxgl?: typeof mapboxgl;
    marker?: boolean;
    countries?: string;
    flyTo?: boolean | object;
    placeholder?: string;
    [key: string]: unknown;
  };

  export default class MapboxGeocoder {
    constructor(options: GeocoderOptions);
    onAdd(map: mapboxgl.Map): HTMLElement;
    onRemove(): void;
    on(type: string, fn: (ev: { result: MapboxGeocoderResult }) => void): this;
  }
}
