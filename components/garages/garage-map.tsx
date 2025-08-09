// components/garage/garage-map.tsx
"use client";

import { Garage } from "@/prisma/client";
import { LoadScript, GoogleMap, Marker } from "@react-google-maps/api";
import { useEffect, useState } from "react";

const LIBRARIES: "places"[] = ["places"];
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY! || "";
const MAP_CONTAINER_STYLE = {
  width: "100%",
  height: "100%",
  borderRadius: "0.5rem",
};

export default function GarageMap({ garages }: { garages: Garage[] }) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [center, setCenter] = useState({ lat: 39.8283, lng: -98.5795 }); // Default to US center

  useEffect(() => {
    if (garages.length > 0 && map) {
      const bounds = new window.google.maps.LatLngBounds();

      garages.forEach((garage) => {
        if (garage.latitude && garage.longitude) {
          bounds.extend({
            lat: parseFloat(garage.latitude),
            lng: parseFloat(garage.longitude),
          });
        }
      });

      if (!bounds.isEmpty()) {
        map.fitBounds(bounds);

        // Add some padding
        const padding = 100;
        map.panToBounds(bounds, padding);
      }
    }
  }, [garages, map]);

  return (
    <LoadScript googleMapsApiKey={apiKey} libraries={LIBRARIES}>
      <GoogleMap
        mapContainerStyle={MAP_CONTAINER_STYLE}
        center={center}
        zoom={4}
        onLoad={(map) => setMap(map)}
        options={{
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        }}
      >
        {garages.map((garage) => {
          if (!garage.latitude || !garage.longitude) return null;

          return (
            <Marker
              key={garage.id}
              position={{
                lat: parseFloat(garage.latitude),
                lng: parseFloat(garage.longitude),
              }}
              title={garage.name!}
            />
          );
        })}
      </GoogleMap>
    </LoadScript>
  );
}
