export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  fullAddress?: string;
}

export interface LocationData {
  coordinates: Coordinates;
  address?: Address;
}

// Polygon coordinates in [latitude, longitude] format
// This is more intuitive as it matches how we commonly write coordinates
export type PolygonCoordinates = [number, number][];
