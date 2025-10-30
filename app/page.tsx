"use client";

import { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import AddressPopup from "@/components/AddressPopup";
import { LocationData, PolygonCoordinates } from "@/types/location";

// Example polygon coordinates (San Francisco downtown area)
// Format: [latitude, longitude] - More intuitive!
// const EXAMPLE_POLYGON: PolygonCoordinates = [
//   [17.398098, 78.560085], // Southwest [lat, lng]
//   [17.399349, 78.560376], // Northwest
//   [17.399551, 78.562454], // Northeast
//   [17.398013, 78.564038], // Southeast
//   [17.397096, 78.561593], // Close the polygon (same as first point)
//   [17.398098, 78.560085],
// ];

const EXAMPLE_POLYGON: PolygonCoordinates = [
  [17.398865, 78.561575], // Southwest [lat, lng]
  [17.398639, 78.561516], // Northwest
  [17.39892, 78.560776], // Northeast
  [17.399171, 78.560888], // Southeast
  [17.398865, 78.561575], // Close the polygon (same as first point)
  // [17.398098, 78.560085],
];

// You can easily customize this polygon for your specific area!
// Example for New York City area:
// const EXAMPLE_POLYGON: PolygonCoordinates = [
//   [40.6828, -74.026], // Southwest [lat, lng]
//   [40.7528, -74.026], // Northwest
//   [40.7628, -73.946], // Northeast
//   [40.6828, -73.936], // Southeast
//   [40.6828, -74.026], // Close the polygon
// ];

// Example for London area:
// const LONDON_POLYGON: PolygonCoordinates = [
//   [51.5074, -0.1278], // Center area
//   [51.5174, -0.1278],
//   [51.5174, -0.1178],
//   [51.5074, -0.1178],
//   [51.5074, -0.1278],
// ];

export default function Home() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [savedLocations, setSavedLocations] = useState<LocationData[]>([]);

  const handleSaveLocation = (location: LocationData) => {
    setSavedLocations((prev) => [...prev, location]);
    console.log("Saved location:", location);
  };

  const handleDeleteLocation = (index: number) => {
    setSavedLocations((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Custom Map Selection</h1>
          <p className="text-gray-600">
            Select locations within a custom polygon boundary
          </p>
        </div>

        {/* Add Address Button */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <button
            onClick={() => setIsPopupOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Add New Address
          </button>
        </div>

        {/* Saved Locations List */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Saved Locations</h2>

          {savedLocations.length === 0 ? (
            <div className="text-center py-12">
              <MapPin size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No locations saved yet</p>
              <p className="text-sm text-gray-400 mt-1">
                Click "Add New Address" to select a location on the map
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedLocations.map((location, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <MapPin size={20} className="text-blue-600 flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-gray-900">
                          Location #{index + 1}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {location.address?.fullAddress || "Address not available"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Coordinates: {location.coordinates.lat.toFixed(6)},{" "}
                          {location.coordinates.lng.toFixed(6)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteLocation(index)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">How it works:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Click "Add New Address" to open the map</li>
            <li>• The blue highlighted area shows where you can select locations</li>
            <li>• Click anywhere inside the blue area to place a marker</li>
            <li>• Clicking outside the allowed area will show an error message</li>
            <li>• Click "Save Location" to add the location to your list</li>
          </ul>
        </div>

        {/* Technical Info */}
        <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Customizing the polygon:</h3>
          <p className="text-sm text-gray-700 mb-2">
            Edit the{" "}
            <code className="bg-gray-200 px-1 py-0.5 rounded">EXAMPLE_POLYGON</code>{" "}
            constant in{" "}
            <code className="bg-gray-200 px-1 py-0.5 rounded">app/page.tsx</code> to
            define your own custom boundary area.
          </p>
          <p className="text-xs text-gray-600">
            Format: <code className="bg-gray-100 px-1">[latitude, longitude]</code> pairs.
            Make sure to close the polygon by repeating the first coordinate as the last
            one.
          </p>
        </div>
      </div>

      {/* Address Popup Modal */}
      <AddressPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        onSave={handleSaveLocation}
        polygonCoords={EXAMPLE_POLYGON}
      />
    </main>
  );
}
