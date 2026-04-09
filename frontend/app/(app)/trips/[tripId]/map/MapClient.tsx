'use client';

import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MagnifyingGlassIcon } from '@heroicons/react/20/solid';

type LatLng = [number, number];

type Pin = {
  id: string;
  name: string;
  position: LatLng;
  description?: string;
};

type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

const pinIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 24" width="28" height="40">
    <path fill="#dc2626" stroke="white" stroke-width="0.8" d="M8 0C4.686 0 2 2.686 2 6c0 4.5 6 14 6 14s6-9.5 6-14c0-3.314-2.686-6-6-6z"/>
    <circle cx="8" cy="6" r="2.8" fill="white"/>
  </svg>`,
  iconSize: [28, 40],
  iconAnchor: [14, 40],
  popupAnchor: [0, -42],
  className: '',
});

interface MapClientProps {
  center: LatLng;
  initialPins: Pin[];
  tripId: string;
  token: string;
}

export default function MapClient({ center, initialPins, tripId, token }: MapClientProps) {
  const [pins, setPins] = useState<Pin[]>(initialPins);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);

  async function handleSearch() {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`,
        { headers: { 'Accept-Language': 'en' } },
      );
      const data: NominatimResult[] = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  async function addPin(result: NominatimResult) {
    const shortName = result.display_name.split(',')[0].trim();
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    try {
      const res = await fetch(`http://localhost:8000/api/trips/${tripId}/pins/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: shortName, lat, lng }),
      });
      const data = await res.json();
      setPins((prev) => [
        ...prev,
        { id: `pin-${data.id}`, name: data.name, position: [data.lat, data.lng] },
      ]);
    } catch {
      // Fall back to local-only pin if backend is unreachable
      setPins((prev) => [
        ...prev,
        { id: crypto.randomUUID(), name: shortName, position: [lat, lng] },
      ]);
    }

    setResults([]);
    setQuery('');
  }

  return (
    <div className='flex flex-col sm:flex-row gap-0 p-6 bg-[#F5FEFD] rounded-2xl shadow-sm border border-gray-100 overflow-hidden'>
      {/* Map */}
      <div className='flex-1 min-h-[420px] sm:min-h-[540px] rounded-xl overflow-hidden'>
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: '100%', width: '100%', minHeight: '420px' }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url='https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
          />
          {pins.map((pin) => (
            <Marker key={pin.id} position={pin.position} icon={pinIcon}>
              <Popup>
                <div className='flex flex-col gap-1 min-w-40 max-w-55'>
                  <p className='font-semibold text-slate-800 text-sm'>{pin.name}</p>
                  {pin.description && (
                    <p className='text-xs text-slate-500 leading-relaxed'>{pin.description}</p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Search panel */}
      <div className='w-full sm:w-64 shrink-0 border-t sm:border-t-0 sm:border-l border-gray-100 p-5 flex flex-col gap-3'>
        <p className='text-sm text-slate-900'>
          Add new pins by searching below
        </p>

        {/* Search input */}
        <div className='flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2'>
          <input
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder='Value'
            className='flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none'
          />
          <button
            type='button'
            onClick={handleSearch}
            disabled={searching}
            className='text-slate-500 hover:text-slate-700 transition disabled:opacity-50'
          >
            <MagnifyingGlassIcon className='h-4 w-4' />
          </button>
        </div>

        {/* Search results */}
        {results.length > 0 && (
          <div className='flex flex-col divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white overflow-hidden'>
            {results.map((r) => {
              const shortName = r.display_name.split(',')[0].trim();
              const subName = r.display_name
                .split(',')
                .slice(1, 3)
                .join(',')
                .trim();
              return (
                <button
                  key={r.place_id}
                  type='button'
                  onClick={() => addPin(r)}
                  className='text-left px-3 py-2.5 hover:bg-gray-50 transition'
                >
                  <p className='text-sm font-medium text-slate-800'>
                    {shortName}
                  </p>
                  {subName && (
                    <p className='text-xs text-slate-500 truncate'>{subName}</p>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {searching && <p className='text-xs text-slate-500'>Searching...</p>}

        {results.length === 0 && !searching && query && (
          <p className='text-xs text-slate-500'>
            No results. Try a different search.
          </p>
        )}
      </div>
    </div>
  );
}
