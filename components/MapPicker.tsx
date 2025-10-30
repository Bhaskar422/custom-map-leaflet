"use client";

import { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Marker,
  useMapEvents,
  useMap,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import { Coordinates, PolygonCoordinates } from "@/types/location";
import { isPointInPolygon, getPolygonCenter } from "@/lib/geoUtils";

// Fix for default marker icons in Next.js
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

interface MapPickerProps {
  polygonCoords: PolygonCoordinates;
  selectedLocation: Coordinates | null;
  onLocationSelect: (coords: Coordinates) => void;
  onInvalidLocation?: () => void;
}

// Component to capture map instance for cleanup
function MapInstanceCapture({ mapRef }: { mapRef: React.MutableRefObject<any> }) {
  const map = useMap();
  useEffect(() => {
    mapRef.current = map;
  }, [map, mapRef]);
  return null;
}

// Component to handle map clicks
function MapClickHandler({
  polygonCoords,
  onLocationSelect,
  onInvalidLocation,
}: {
  polygonCoords: PolygonCoordinates;
  onLocationSelect: (coords: Coordinates) => void;
  onInvalidLocation?: () => void;
}) {
  useMapEvents({
    click: (e) => {
      const clickedCoords: Coordinates = {
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      };
      console.log("clickedCoords", clickedCoords);

      // Check if the clicked point is within the polygon
      if (isPointInPolygon(clickedCoords, polygonCoords)) {
        onLocationSelect(clickedCoords);
      } else {
        onInvalidLocation?.();
      }
    },
  });

  return null;
}

export default function MapPicker({
  polygonCoords,
  selectedLocation,
  onLocationSelect,
  onInvalidLocation,
}: MapPickerProps) {
  const [mounted, setMounted] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const mapInstanceRef = useRef<any>(null);
  const mapIdRef = useRef(`map-${Math.random().toString(36).substr(2, 9)}`);

  // Only render map on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Cleanup function to properly remove the Leaflet map instance
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        } catch (e) {
          // Ignore errors during cleanup
        }
      }
    };
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-500">Loading map...</p>
        </div>
      </div>
    );
  }

  const center = getPolygonCenter(polygonCoords);

  // Polygon coordinates are already in [lat, lng] format
  // Leaflet expects [lat, lng], so no conversion needed!
  const polygonPositions: [number, number][] = polygonCoords;

  // Create an inverse mask: large outer polygon with the allowed area as a hole
  // This will dim everything EXCEPT the allowed polygon area
  const worldBounds: [number, number][] = [
    [85, -180], // Top-left (far north, far west)
    [85, 180], // Top-right (far north, far east)
    [-85, 180], // Bottom-right (far south, far east)
    [-85, -180], // Bottom-left (far south, far west)
    [85, -180], // Close the outer ring
  ];

  // The mask polygon: outer world bounds with inner polygon as a hole
  const maskPositions = [worldBounds, polygonPositions];

  return (
    <div className="relative w-full h-full">
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500">Initializing map...</p>
          </div>
        </div>
      )}
      <MapContainer
        key={mapIdRef.current}
        center={[center.lat, center.lng]}
        zoom={17}
        minZoom={16}
        maxZoom={18}
        scrollWheelZoom={true}
        attributionControl={false}
        className="w-full h-full rounded-lg z-0"
        style={{ height: "100%", width: "100%", minHeight: "400px" }}
        whenReady={() => {
          setMapReady(true);
        }}
      >
        {/* Capture map instance for cleanup */}
        <MapInstanceCapture mapRef={mapInstanceRef} />

        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Mask overlay: dims everything outside the allowed area */}
        <Polygon
          positions={maskPositions}
          pathOptions={{
            color: "transparent",
            fillColor: "#969696",
            fillOpacity: 0.7,
            weight: 0,
          }}
        />

        {/* Border for the allowed polygon area */}
        <Polygon
          positions={polygonPositions}
          pathOptions={{
            color: "#FFFFFF",
            fillColor: "transparent",
            fillOpacity: 0,
            weight: 2,
          }}
        />

        {/* Handle map clicks */}
        <MapClickHandler
          polygonCoords={polygonCoords}
          onLocationSelect={onLocationSelect}
          onInvalidLocation={onInvalidLocation}
        />

        {/* Show marker for selected location */}
        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold">Selected Location</p>
                <p className="text-gray-600">
                  {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
