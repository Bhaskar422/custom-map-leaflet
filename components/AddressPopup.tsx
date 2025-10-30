"use client";

import { useState, useEffect } from "react";
import { X, MapPin, AlertCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { Coordinates, PolygonCoordinates, LocationData } from "@/types/location";
import { reverseGeocode } from "@/lib/geoUtils";

// Dynamically import MapPicker to avoid SSR issues with Leaflet
const MapPicker = dynamic(() => import("./MapPicker"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
      <p className="text-gray-500">Loading map...</p>
    </div>
  ),
});

interface AddressPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (location: LocationData) => void;
  polygonCoords: PolygonCoordinates;
  title?: string;
}

export default function AddressPopup({
  isOpen,
  onClose,
  onSave,
  polygonCoords,
  title = "Select Location on Map",
}: AddressPopupProps) {
  const [selectedLocation, setSelectedLocation] = useState<Coordinates | null>(null);
  const [address, setAddress] = useState<string>("");
  const [showError, setShowError] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [mapKey, setMapKey] = useState(0);

  // Reset state when popup opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedLocation(null);
      setAddress("");
      setShowError(false);
    } else {
      // Force remount of map when popup opens to prevent double initialization
      setMapKey(Date.now());
    }
  }, [isOpen]);

  // Reverse geocode when location is selected
  useEffect(() => {
    if (selectedLocation) {
      setIsLoadingAddress(true);
      reverseGeocode(selectedLocation)
        .then((addr) => {
          setAddress(addr);
          setIsLoadingAddress(false);
        })
        .catch(() => {
          setAddress("Address not available");
          setIsLoadingAddress(false);
        });
    }
  }, [selectedLocation]);

  const handleLocationSelect = (coords: Coordinates) => {
    setSelectedLocation(coords);
    setShowError(false);
  };

  const handleInvalidLocation = () => {
    setShowError(true);
    setTimeout(() => setShowError(false), 3000);
  };

  const handleSave = () => {
    if (selectedLocation) {
      onSave({
        coordinates: selectedLocation,
        address: {
          fullAddress: address,
        },
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-auto flex flex-col">
          {/* Error message */}
          {showError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
              <AlertCircle size={20} className="flex-shrink-0" />
              <p className="text-sm">
                Please select a location within the highlighted area on the map.
              </p>
            </div>
          )}

          {/* Map container */}
          <div className="w-full h-[500px] rounded-lg overflow-hidden border border-gray-200 mb-4">
            <MapPicker
              key={mapKey}
              polygonCoords={polygonCoords}
              selectedLocation={selectedLocation}
              onLocationSelect={handleLocationSelect}
              onInvalidLocation={handleInvalidLocation}
            />
          </div>

          {/* Selected location info */}
          {selectedLocation && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-blue-900 mb-1">
                    Selected Location
                  </p>
                  <p className="text-sm text-blue-800 mb-1">
                    Coordinates: {selectedLocation.lat.toFixed(6)},{" "}
                    {selectedLocation.lng.toFixed(6)}
                  </p>
                  {isLoadingAddress ? (
                    <p className="text-sm text-blue-600">Loading address...</p>
                  ) : (
                    <p className="text-sm text-blue-800">{address}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!selectedLocation}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
              selectedLocation
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            Save Location
          </button>
        </div>
      </div>
    </div>
  );
}
