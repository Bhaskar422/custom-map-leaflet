# Coordinate Format Guide

## Overview

This application uses **`[latitude, longitude]`** format for all polygon coordinates. This is more intuitive and matches the common convention used by most mapping services.

## Why [latitude, longitude]?

### ✅ Advantages

- **More intuitive**: Matches how we commonly say coordinates ("San Francisco is at 37.7749°N, 122.4194°W")
- **Industry standard**: Used by Google Maps, Apple Maps, and most consumer mapping services
- **Easier to remember**: "Lat comes first" is easier than remembering GeoJSON's [lng, lat]
- **Less error-prone**: Reduces confusion when defining polygons

### 📍 Format Examples

```typescript
// San Francisco
[37.7749, -122.4194][
  // New York City
  (40.7128, -74.006)
][
  // London
  (51.5074, -0.1278)
][
  // Tokyo
  (35.6762, 139.6503)
];
```

## How It Works Internally

While our application uses `[latitude, longitude]` for user-facing coordinates, we convert to different formats where needed:

### 1. User Input (Your Polygon Definition)

```typescript
const EXAMPLE_POLYGON: PolygonCoordinates = [
  [37.7749, -122.4194], // [latitude, longitude]
  [37.7949, -122.4194],
  [37.7949, -122.3894],
  [37.7749, -122.3894],
  [37.7749, -122.4194],
];
```

### 2. Internal Conversions

#### For Leaflet (Map Display)

- **Input**: `[latitude, longitude]`
- **Leaflet Expects**: `[latitude, longitude]`
- **Conversion**: None needed! ✅
- **Location**: `components/MapPicker.tsx`

```typescript
// No conversion needed - direct use
const polygonPositions = polygonCoords;
```

#### For Turf.js (Geospatial Calculations)

- **Input**: `[latitude, longitude]`
- **Turf.js Expects**: `[longitude, latitude]` (GeoJSON standard)
- **Conversion**: Done automatically in `geoUtils.ts` ✅
- **Location**: `lib/geoUtils.ts`

```typescript
// Automatic conversion in isPointInPolygon
const turfPolygonCoords = polygonCoords.map(([lat, lng]) => [lng, lat]);
```

## Defining Your Polygon

### Step 1: Find Your Coordinates

Use any of these tools:

- **Google Maps**: Right-click on map → Click coordinates to copy
- **Apple Maps**: Right-click on location → Copy Coordinates
- **LatLong.net**: Search for a location
- **GPS device**: Most show lat/lng

### Step 2: Define Your Polygon

```typescript
const MY_AREA: PolygonCoordinates = [
  [lat1, lng1], // First corner
  [lat2, lng2], // Second corner
  [lat3, lng3], // Third corner
  [lat4, lng4], // Fourth corner (for rectangle)
  [lat1, lng1], // Close the polygon (repeat first point)
];
```

### Step 3: Important Rules

1. **First point = Last point**: Always close your polygon
2. **At least 3 unique points**: Minimum for a valid polygon
3. **Latitude range**: -90 to 90
4. **Longitude range**: -180 to 180
5. **Order matters**: Points should form a valid shape when connected

## Examples

### Rectangle (4 corners)

```typescript
const DOWNTOWN: PolygonCoordinates = [
  [37.7749, -122.4194], // Southwest
  [37.7949, -122.4194], // Northwest
  [37.7949, -122.3894], // Northeast
  [37.7749, -122.3894], // Southeast
  [37.7749, -122.4194], // Close
];
```

### Triangle (3 corners)

```typescript
const PARK: PolygonCoordinates = [
  [37.7749, -122.4194], // Point A
  [37.7849, -122.4094], // Point B
  [37.7749, -122.4094], // Point C
  [37.7749, -122.4194], // Close (back to A)
];
```

### Complex Polygon (Many points)

```typescript
const NEIGHBORHOOD: PolygonCoordinates = [
  [37.7749, -122.4194],
  [37.7849, -122.4194],
  [37.7899, -122.4144],
  [37.7949, -122.4094],
  [37.7949, -122.3894],
  [37.7849, -122.3844],
  [37.7749, -122.3894],
  [37.7749, -122.4194], // Close
];
```

## Quick Reference

| Component                | Format Used          | Why                               |
| ------------------------ | -------------------- | --------------------------------- |
| **User Definition**      | `[lat, lng]`         | Intuitive for humans              |
| **Leaflet (Map)**        | `[lat, lng]`         | Native format                     |
| **Turf.js (Validation)** | `[lng, lat]`         | GeoJSON standard (auto-converted) |
| **TypeScript Type**      | `PolygonCoordinates` | Type-safe array                   |

## Validation

Our `isPointInPolygon` function in `lib/geoUtils.ts` automatically:

1. Takes your `[lat, lng]` coordinates
2. Converts to `[lng, lat]` for Turf.js
3. Performs point-in-polygon check
4. Returns true/false

You don't need to worry about the conversion - it's handled automatically!

## Migration from [lng, lat]

If you have existing coordinates in `[longitude, latitude]` format, simply swap them:

```typescript
// Old format [longitude, latitude]
const OLD = [
  [-122.4194, 37.7749],
  [-122.4194, 37.7949],
];

// New format [latitude, longitude]
const NEW = [
  [37.7749, -122.4194],
  [37.7949, -122.4194],
];
```

## Tips

1. **Use comments**: Label each corner for clarity

   ```typescript
   [37.7749, -122.4194],  // Downtown SW corner
   ```

2. **Test with a small rectangle**: Start simple, then expand

   ```typescript
   // Simple test area
   const TEST = [
     [37.7749, -122.4194],
     [37.7759, -122.4194],
     [37.7759, -122.4184],
     [37.7749, -122.4184],
     [37.7749, -122.4194],
   ];
   ```

3. **Visualize first**: Use Google Maps to mark points before coding

4. **Check bounds**: Ensure your polygon covers the intended area

## Common Mistakes

❌ **Wrong format**: `[-122.4194, 37.7749]` (longitude first)
✅ **Correct format**: `[37.7749, -122.4194]` (latitude first)

❌ **Not closing**: Missing the last point
✅ **Closed polygon**: First point = Last point

❌ **Invalid coordinates**: Latitude > 90 or Longitude > 180
✅ **Valid range**: Lat: -90 to 90, Lng: -180 to 180

## Further Reading

- [Understanding Latitude and Longitude](https://en.wikipedia.org/wiki/Geographic_coordinate_system)
- [GeoJSON Specification](https://geojson.org/) (Note: GeoJSON uses [lng, lat], but we use [lat, lng])
- [Leaflet LatLng Documentation](https://leafletjs.com/reference.html#latlng)
- [Turf.js Documentation](https://turfjs.org/)
