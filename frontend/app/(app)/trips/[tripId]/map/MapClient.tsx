'use client';

import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MagnifyingGlassIcon, TrashIcon, XMarkIcon } from '@heroicons/react/20/solid';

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

  // Pending pin — selected from results, awaiting name/description confirmation
  const [pendingResult, setPendingResult] = useState<NominatimResult | null>(null);
  const [pendingName, setPendingName] = useState('');
  const [pendingDesc, setPendingDesc] = useState('');

  // Pin pending deletion — holds the pin id
  const [deletingPinId, setDeletingPinId] = useState<string | null>(null);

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

  async function confirmDelete() {
    if (!deletingPinId) return;
    const backendId = deletingPinId.replace('pin-', '');
    try {
      await fetch(`http://localhost:8000/api/trips/${tripId}/pins/${backendId}/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch { /* best-effort */ }
    setPins((prev) => prev.filter((p) => p.id !== deletingPinId));
    setDeletingPinId(null);
  }

  function selectResult(result: NominatimResult) {
    setPendingResult(result);
    setPendingName(result.display_name.split(',')[0].trim());
    setPendingDesc('');
    setResults([]);
  }

  function cancelPending() {
    setPendingResult(null);
    setPendingName('');
    setPendingDesc('');
  }

  async function confirmAddPin() {
    if (!pendingResult) return;
    const lat = parseFloat(pendingResult.lat);
    const lng = parseFloat(pendingResult.lon);
    const name = pendingName.trim() || pendingResult.display_name.split(',')[0].trim();

    try {
      const res = await fetch(`http://localhost:8000/api/trips/${tripId}/pins/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, lat, lng, description: pendingDesc }),
      });
      const data = await res.json();
      setPins((prev) => [
        ...prev,
        { id: `pin-${data.id}`, name: data.name, position: [data.lat, data.lng], description: data.description },
      ]);
    } catch {
      setPins((prev) => [
        ...prev,
        { id: crypto.randomUUID(), name, position: [lat, lng], description: pendingDesc },
      ]);
    }

    setQuery('');
    cancelPending();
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
                  {pin.id.startsWith('pin-') && (
                    <button
                      type='button'
                      onClick={() => setDeletingPinId(pin.id)}
                      className='mt-1 flex items-center gap-1 text-xs text-rose-500 font-medium hover:text-rose-700 transition'
                    >
                      <TrashIcon className='h-3.5 w-3.5' />
                      Remove
                    </button>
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
        {results.length > 0 && !pendingResult && (
          <div className='flex flex-col divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white overflow-hidden'>
            {results.map((r) => {
              const shortName = r.display_name.split(',')[0].trim();
              const subName = r.display_name.split(',').slice(1, 3).join(',').trim();
              return (
                <button
                  key={r.place_id}
                  type='button'
                  onClick={() => selectResult(r)}
                  className='text-left px-3 py-2.5 hover:bg-gray-50 transition'
                >
                  <p className='text-sm font-medium text-slate-800'>{shortName}</p>
                  {subName && <p className='text-xs text-slate-500 truncate'>{subName}</p>}
                </button>
              );
            })}
          </div>
        )}

        {/* Pending pin — name + description form */}
        {pendingResult && (
          <div className='flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-3'>
            <p className='text-xs font-medium text-slate-600'>Pin name</p>
            <input
              type='text'
              value={pendingName}
              onChange={(e) => setPendingName(e.target.value)}
              className='w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
            />
            <p className='text-xs font-medium text-slate-600'>Description (optional)</p>
            <textarea
              value={pendingDesc}
              onChange={(e) => setPendingDesc(e.target.value)}
              rows={3}
              placeholder='e.g. Great views, open 9–5'
              className='w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3] resize-none'
            />
            <div className='flex gap-2'>
              <button
                type='button'
                onClick={cancelPending}
                className='flex-1 rounded-lg border border-gray-200 py-1.5 text-xs font-medium text-slate-600 hover:bg-gray-50 transition'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmAddPin}
                className='flex-1 rounded-lg bg-[#00c8b3] py-1.5 text-xs font-medium text-slate-900 hover:bg-[#00b5a2] transition'
              >
                Add Pin
              </button>
            </div>
          </div>
        )}

        {searching && <p className='text-xs text-slate-500'>Searching...</p>}

        {results.length === 0 && !searching && query && !pendingResult && (
          <p className='text-xs text-slate-500'>No results. Try a different search.</p>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deletingPinId && (
        <div
          className='fixed inset-0 z-1000 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setDeletingPinId(null)}
        >
          <div
            className='w-full max-w-sm rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-lg font-semibold text-slate-900'>Remove this pin?</h3>
              <button
                type='button'
                onClick={() => setDeletingPinId(null)}
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-black/5 transition'
              >
                <XMarkIcon className='h-4 w-4' />
              </button>
            </div>
            <p className='mt-2 text-sm text-slate-700'>
              {pins.find((p) => p.id === deletingPinId)?.name} will be permanently removed from the map.
            </p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setDeletingPinId(null)}
                className='rounded-md border border-rose-400 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-400 hover:text-white transition'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmDelete}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 transition'
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
