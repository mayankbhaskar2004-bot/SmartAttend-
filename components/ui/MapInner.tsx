'use client';

import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

interface LocationPickerProps {
    onLocationSelect: (location: { lat: number; lng: number; name: string }) => void;
    initialLat?: number;
    initialLng?: number;
}

function LocationMarker({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);

    useMapEvents({
        click(e) {
            setPosition(e.latlng);
            onSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return position === null ? null : (
        <Marker position={position} icon={icon}></Marker>
    );
}

export default function MapInner({ onLocationSelect, initialLat = 22.3149, initialLng = 87.3105 }: LocationPickerProps) {
    const [selectedPos, setSelectedPos] = useState<{ lat: number; lng: number } | null>(null);
    const [address, setAddress] = useState('');

    const handleMapClick = async (lat: number, lng: number) => {
        setSelectedPos({ lat, lng });
        setAddress(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            if (data && data.display_name) {
                const shortName = data.display_name.split(',')[0];
                setAddress(shortName);
                onLocationSelect({ lat, lng, name: shortName });
            } else {
                onLocationSelect({ lat, lng, name: `Coords (${lat.toFixed(2)}, ${lng.toFixed(2)})` });
            }
        } catch (e) {
            onLocationSelect({ lat, lng, name: `Location (${lat.toFixed(2)}, ${lng.toFixed(2)})` });
        }
    };

    return (
        <div className="w-full h-64 rounded-xl overflow-hidden shadow-inner border border-slate-200 relative z-0">
            <MapContainer
                center={[initialLat, initialLng]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker onSelect={handleMapClick} />
            </MapContainer>

            {selectedPos && (
                <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur p-2 rounded-lg text-xs font-bold shadow-sm text-center border border-slate-200 z-[1000]">
                    Selected: {address}
                </div>
            )}
        </div>
    );
}
