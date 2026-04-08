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

// Placeholder center until geocoding is wired up (Stage 2)
const DEFAULT_CENTER: LatLng = [0, 0];

export default function TripMapPage() {
  const { tripId } = useParams<{ tripId: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');

    fetch(`http://localhost:8000/api/trips/${tripId}/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Trip not found');
        const data: Trip = await res.json();
        setTrip(data);
      })
      .catch(() => setError('Could not load trip.'))
      .finally(() => setLoading(false));
  }, [tripId]);

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error || !trip) return <p className='text-slate-600'>{error || 'Trip not found.'}</p>;

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
        {trip.name}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Map Details</h2>

      <MapClient center={DEFAULT_CENTER} initialPins={[]} />
    </div>
  );
}
