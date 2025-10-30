# Custom Map Selection

A Next.js application that allows users to select locations on a map within a custom polygon boundary. Built with TypeScript, Tailwind CSS, React-Leaflet, and Turf.js.

## Features

- 🗺️ Interactive map with click-to-select functionality
- 🔷 Custom polygon boundary visualization
- ✅ Real-time validation of selected locations
- 📍 Point-in-polygon detection using Turf.js
- 💅 Beautiful UI with Tailwind CSS
- 📱 Responsive design
- 🎯 Visual feedback for valid/invalid selections
- 📝 Address display (with optional reverse geocoding)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Basic Usage

1. Click the "Add New Address" button
2. A modal with an interactive map will open
3. The blue highlighted area shows the allowed selection zone
4. Click anywhere inside the blue polygon to select a location
5. The selected coordinates and address will be displayed
6. Click "Save Location" to save the selected location

### Customizing the Polygon

Edit the `EXAMPLE_POLYGON` constant in `app/page.tsx`:

```typescript
const EXAMPLE_POLYGON: PolygonCoordinates = [
  [37.7749, -122.4194], // Southwest corner [latitude, longitude]
  [37.7949, -122.4194], // Northwest corner
  [37.7949, -122.3894], // Northeast corner
  [37.7749, -122.3894], // Southeast corner
  [37.7749, -122.4194], // Close the polygon (repeat first point)
];
```

**Important Notes:**

- Coordinates are in `[latitude, longitude]` format (more intuitive!)
- This is the same format used by Google Maps, Apple Maps, etc.
- The first and last coordinates must be the same to close the polygon
- Use any number of points to create complex shapes

### Enabling Reverse Geocoding

The app includes a mock reverse geocoding implementation. To use real address lookup:

1. Uncomment the Nominatim API code in `lib/geoUtils.ts`:

```typescript
export async function reverseGeocode(coordinates: Coordinates): Promise<string> {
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
}
```

2. Or integrate with other services like Google Maps Geocoding API or Mapbox Geocoding API.

## Project Structure

```
custom-map-selection/
├── app/
│   ├── globals.css          # Global styles with Tailwind
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main demo page
├── components/
│   ├── AddressPopup.tsx     # Modal component
│   └── MapPicker.tsx        # Interactive map component
├── lib/
│   └── geoUtils.ts          # Geospatial utility functions
├── types/
│   └── location.ts          # TypeScript type definitions
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React-Leaflet** - React wrapper for Leaflet maps
- **Leaflet** - Open-source mapping library
- **Turf.js** - Geospatial analysis library
- **Lucide React** - Beautiful icon library

## Key Components

### AddressPopup

The main modal component that contains the map and handles location saving.

**Props:**

- `isOpen`: Controls modal visibility
- `onClose`: Callback when modal is closed
- `onSave`: Callback with selected location data
- `polygonCoords`: Array of coordinates defining the boundary
- `title`: Optional custom title

### MapPicker

Interactive map component with polygon overlay and click handling.

**Props:**

- `polygonCoords`: Boundary polygon coordinates
- `selectedLocation`: Currently selected coordinates
- `onLocationSelect`: Callback when valid location is clicked
- `onInvalidLocation`: Callback when invalid location is clicked

## Utility Functions

### isPointInPolygon

Checks if coordinates are within the polygon boundary.

```typescript
isPointInPolygon(coordinates: Coordinates, polygonCoords: PolygonCoordinates): boolean
```

### getPolygonCenter

Calculates the center point of a polygon for map centering.

```typescript
getPolygonCenter(polygonCoords: PolygonCoordinates): Coordinates
```

### reverseGeocode

Converts coordinates to a human-readable address.

```typescript
reverseGeocode(coordinates: Coordinates): Promise<string>
```

## Customization Tips

### Styling

- Modify colors in `tailwind.config.ts`
- Update polygon colors in `MapPicker.tsx` (pathOptions)
- Customize modal styling in `AddressPopup.tsx`

### Map Provider

The app uses OpenStreetMap tiles by default (free). To use other providers:

1. **Mapbox**: Replace TileLayer URL with Mapbox tiles and add your API key
2. **Google Maps**: Use a different React map library like `@react-google-maps/api`

### Polygon Complexity

You can create:

- Simple rectangles (4 points)
- Complex multi-point polygons
- Multiple separate areas (use multiple polygons)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Coordinate Format

This application uses **`[latitude, longitude]`** format for all coordinates. This is more intuitive and matches common mapping services like Google Maps.

**Example:**

```typescript
[37.7749, -122.4194]; // San Francisco: [lat, lng]
```

See [COORDINATE_FORMAT.md](./COORDINATE_FORMAT.md) for detailed information about coordinate formatting and conversion.

## Troubleshooting

If the map doesn't load or you encounter issues, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for detailed solutions.

**Quick fixes:**

- Ensure `npm install` completed successfully
- Hard refresh the browser (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
- Check browser console for errors
- Restart the development server
- Clear `.next` folder: `rm -rf .next && npm run dev`

## License

MIT

## Contributing

Feel free to submit issues and pull requests!
