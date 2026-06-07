'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React Leaflet
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

interface PropertyMapProps {
  locationTitle?: string;
  // Fallback coords if we don't have real ones yet. 
  // In a real app, Property would have lat/lng fields.
  lat?: number;
  lng?: number;
}

export default function PropertyMap({ locationTitle, lat = 37.4419, lng = -122.1430 }: PropertyMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
        <span className="text-nordic/50">Cargando mapa...</span>
      </div>
    );
  }

  const position: [number, number] = [lat, lng];

  return (
    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden z-0">
      <MapContainer center={position} zoom={14} scrollWheelZoom={false} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={icon}>
          {locationTitle && (
            <Popup>
              {locationTitle}
            </Popup>
          )}
        </Marker>
      </MapContainer>
    </div>
  );
}
