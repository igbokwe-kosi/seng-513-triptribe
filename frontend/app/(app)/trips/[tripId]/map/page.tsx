'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const MapClient = dynamic(() => import('./MapClient'), {
  ssr: false,
  loading: () => (
    <div className='flex items-center justify-center h-135 bg-white rounded-2xl border border-gray-100'>
      <p className='text-sm text-slate-500'>Loading map…</p>
    </div>
  ),
});

type LatLng = [number, number];

type Pin = { id: string; name: string; position: LatLng; description?: string };

type Trip = {
  id: number;
  name: string;
  location: string;
};

type Accommodation = {
  id: number;
  name: string;
  address: string;
  check_in: string;
  check_out: string;
};

type Rental = {
  id: number;
  type: string;
  company: string;
  pickup_location: string;
  pickup_date: string;
  return_date: string;
};

type BackendPin = { id: number; name: string; lat: number; lng: number; description: string };

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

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
  const [initialPins, setInitialPins] = useState<Pin[]>([]);
  const [token, setToken] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('access_token') ?? '';
    setToken(storedToken);
    const headers = { Authorization: `Bearer ${storedToken}` };

    async function load() {
      try {
        // Fetch trip, accommodations, rentals, and saved pins in parallel
        const [tripRes, accRes, rentalRes, pinsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/accommodations/`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/rentals/`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/pins/`, { headers }),
        ]);

        if (!tripRes.ok) throw new Error('Trip not found');
        const data: Trip = await tripRes.json();
        const accData: Accommodation[] = accRes.ok ? await accRes.json() : [];
        const rentalData: Rental[] = rentalRes.ok ? await rentalRes.json() : [];
        const backendPins: BackendPin[] = pinsRes.ok ? await pinsRes.json() : [];

        setTrip(data);

        // Geocode the trip's location string → real map center
        const coords = await geocode(data.location);
        setCenter(coords ?? [0, 0]);

        // Geocode accommodation addresses + rental pickup locations → auto-pins
        const candidates: { id: string; name: string; query: string; description: string }[] = [
          ...accData
            .filter((a) => a.address?.trim())
            .map((a) => ({
              id: `acc-${a.id}`,
              name: a.name,
              query: a.address,
              description: `${a.address} · Check-in: ${fmtDate(a.check_in)} → Check-out: ${fmtDate(a.check_out)}`,
            })),
          ...rentalData
            .filter((r) => r.pickup_location?.trim())
            .map((r) => ({
              id: `rental-${r.id}`,
              name: r.type || 'Car Rental Pickup',
              query: r.pickup_location,
              description: `${r.company} · ${r.pickup_location} · Pickup: ${fmtDate(r.pickup_date)} → Return: ${fmtDate(r.return_date)}`,
            })),
        ];

        const autoPins = await Promise.all(
          candidates.map(async (c) => {
            const pos = await geocode(c.query);
            return pos ? { id: c.id, name: c.name, position: pos, description: c.description } : null;
          }),
        );

        // Merge auto-pins with saved backend pins
        const savedPins: Pin[] = backendPins.map((p) => ({
          id: `pin-${p.id}`,
          name: p.name,
          position: [p.lat, p.lng] as LatLng,
          description: p.description,
        }));

        setInitialPins([
          ...(autoPins.filter((p) => p !== null) as Pin[]),
          ...savedPins,
        ]);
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
      <Link href={`/trips/${tripId}`} className='hover:underline'>
        <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
          {trip.name}
        </h1>
      </Link>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Map Details</h2>

      <MapClient center={center} initialPins={initialPins} tripId={tripId} token={token} />
    </div>
  );
}
