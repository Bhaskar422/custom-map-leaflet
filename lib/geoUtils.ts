import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point, polygon } from "@turf/helpers";
import { Coordinates, PolygonCoordinates } from "@/types/location";

/**
 * Check if a point is within a polygon boundary
 * @param coordinates - The point coordinates to check
 * @param polygonCoords - Array of coordinates in [latitude, longitude] format
 * @returns true if point is inside polygon, false otherwise
 */
export function isPointInPolygon(
  coordinates: Coordinates,
  polygonCoords: PolygonCoordinates
): boolean {
  try {
    // Turf.js expects [longitude, latitude] format (GeoJSON standard)
    // So we need to convert our [latitude, longitude] format
    const pt = point([coordinates.lng, coordinates.lat]);

    // Convert polygon coordinates from [lat, lng] to [lng, lat] for Turf.js
    const turfPolygonCoords = polygonCoords.map(([lat, lng]) => [lng, lat]);

    // Create a turf polygon - needs to be closed (first point = last point)
    const poly = polygon([turfPolygonCoords]);

    // Check if point is inside polygon
    return booleanPointInPolygon(pt, poly);
  } catch (error) {
    console.error("Error checking point in polygon:", error);
    return false;
  }
}

/**
 * Calculate the center point of a polygon
 * @param polygonCoords - Array of coordinates in [latitude, longitude] format
 * @returns The center coordinates
 */
export function getPolygonCenter(polygonCoords: PolygonCoordinates): Coordinates {
  // Extract latitudes and longitudes from [lat, lng] format
  const lats = polygonCoords.map((coord) => coord[0]);
  const lngs = polygonCoords.map((coord) => coord[1]);

  const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;

  return { lat: centerLat, lng: centerLng };
}

/**
 * Reverse geocode coordinates to an address (mock implementation)
 * In production, you would use a service like OpenStreetMap Nominatim, Google Maps, or Mapbox
 * @param coordinates - The coordinates to reverse geocode
 * @returns A promise that resolves to an address string
 */
export async function reverseGeocode(coordinates: Coordinates): Promise<string> {
  // Mock implementation - replace with actual API call
  return `Location: ${coordinates.lat.toFixed(6)}, ${coordinates.lng.toFixed(6)}`;

  // Example with OpenStreetMap Nominatim (free, no API key required):
  /*
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coordinates.lat}&lon=${coordinates.lng}`
    );
    const data = await response.json();
    return data.display_name || "Address not found";
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return "Address not available";
  }
  */
}
