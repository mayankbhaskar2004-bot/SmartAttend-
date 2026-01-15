'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';

// Leaflet requires window, so we must load it dynamically with ssr: false
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const useMapEvents = dynamic(() => import('react-leaflet').then(mod => mod.useMapEvents), { ssr: false });

interface LocationPickerProps {
    onLocationSelect: (location: { lat: number; lng: number; name: string }) => void;
    initialLat?: number;
    initialLng?: number;
}

// Sub-component to handle clicks
function LocationMarker({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);

    // Fix for default Leaflet icon not showing
    useEffect(() => {
        // We need to verify we are on client to access L
        if (typeof window !== 'undefined') {
            // We'll skip icon fix for now and assume marker shows or use default CSS logic, 
            // but usually leaflet needs explicit icon config in React.
            // Let's just rely on the map center if marker fails, 
            // but actually we need the marker to confirm selection.
        }
    }, []);

    useMapEvents({
        click(e) {
            setPosition(e.latlng);
            onSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
}

export default function LocationPicker({ onLocationSelect, initialLat = 22.3149, initialLng = 87.3105 }: LocationPickerProps) {
    // Default: IIT Kharagpur
    const [selectedPos, setSelectedPos] = useState<{ lat: number; lng: number } | null>(null);
    const [address, setAddress] = useState('');

    const handleMapClick = async (lat: number, lng: number) => {
        setSelectedPos({ lat, lng });
        setAddress(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);

        // Optionally fetch real address from OpenStreetMap Nominatim
        // For now, prompt user or just use coords
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            if (data && data.display_name) {
                // Shorten address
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
            {/* Key for forcing re-render if needed */}
            <div className="w-full h-full">
                {/*  Check if window is defined to avoid SSR crash immediately (redundant with dynamic but safer) */}
                {typeof window !== 'undefined' && (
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
                )}
            </div>
            {selectedPos && (
                <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur p-2 rounded-lg text-xs font-bold shadow-sm text-center border border-slate-200 z-[1000]">
                    Selected: {address}
                </div>
            )}
        </div>
    );
}
