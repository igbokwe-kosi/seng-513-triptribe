'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

const MapClient = dynamic(() => import('./MapClient'), {
  ssr: false,
  loading: () => (
    <div className='flex items-center justify-center h-135 bg-white rounded-2xl border border-gray-100'>
      <p className='text-sm text-slate-500'>Loading map…</p>
    </div>
  ),
});

type LatLng = [number, number];

type Trip = {
  id: number;
  name: string;
  location: string;
};

type Accommodation = { id: number; name: string; address: string };
type Rental = { id: number; type: string; pickup_location: string };

async function geocode(query: string): Promise<LatLng | null> {
  if (!query.trim()) return null;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      { headers: { 'Accept-Language': 'en' } },
    );
    const data: { lat: string; lon: string }[] = await res.json();
    if (!data.length) return null;
    return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
  } catch {
    return null;
  }
}

export default function TripMapPage() {
  const { tripId } = useParams<{ tripId: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trip, setTrip] = useState<Trip | null>(null);
  const [center, setCenter] = useState<LatLng | null>(null);
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const headers = { Authorization: `Bearer ${token}` };

    async function load() {
      try {
        // Fetch trip, accommodations, and rentals in parallel
        const [tripRes, accRes, rentalRes] = await Promise.all([
          fetch(`http://localhost:8000/api/trips/${tripId}/`, { headers }),
          fetch(`http://localhost:8000/api/trips/${tripId}/accommodations/`, { headers }),
          fetch(`http://localhost:8000/api/trips/${tripId}/rentals/`, { headers }),
        ]);

        if (!tripRes.ok) throw new Error('Trip not found');
        const data: Trip = await tripRes.json();
        const accData: Accommodation[] = accRes.ok ? await accRes.json() : [];
        const rentalData: Rental[] = rentalRes.ok ? await rentalRes.json() : [];

        setTrip(data);
        setAccommodations(accData);
        setRentals(rentalData);

        // Geocode the trip's location string → real map center
        const coords = await geocode(data.location);
        setCenter(coords ?? [0, 0]);
      } catch {
        setError('Could not load trip.');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [tripId]);

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error || !trip || !center) return <p className='text-slate-600'>{error || 'Trip not found.'}</p>;

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
        {trip.name}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Map Details</h2>

      <MapClient center={center} initialPins={[]} />
    </div>
  );
}
