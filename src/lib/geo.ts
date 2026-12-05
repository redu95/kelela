import type { GeoPoint, Recipient, Service } from "./types";
import services from "@/data/services.json";
import regions from "@/data/regions.json";
import type { Region } from "./types";

export const allServices = services as Service[];
export const allRegions = regions as Region[];

export function regionCenter(regionId: string): GeoPoint {
  return (allRegions.find((r) => r.id === regionId) ?? allRegions[0]).center;
}

/** Haversine distance in km. */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Nearest verified services of the types she consented to, closest first. */
export function nearestServices(from: GeoPoint, types: Recipient[], limit = 3) {
  return allServices
    .filter((s) => types.includes(s.type))
    .map((s) => ({ ...s, distanceKm: Math.round(distanceKm(from, s.location) * 10) / 10 }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}
