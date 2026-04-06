'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

const MapClient = dynamic(() => import('./MapClient'), {
  ssr: false,
  loading: () => (
    <div className='flex items-center justify-center h-135 bg-white rounded-2xl border border-gray-100'>
      <p className='text-sm text-slate-500'>Loading map…</p>
    </div>
  ),
});

type LatLng = [number, number];

const MOCK_TRIPS: Record<
  string,
  {
    title: string;
    center: LatLng;
    pins: { id: string; name: string; position: LatLng }[];
  }
> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    center: [21.1619, -86.8515],
    pins: [
      { id: '1', name: 'Playa Delfines', position: [21.0355, -86.8279] },
      { id: '2', name: 'Isla Mujeres Ferry', position: [21.1559, -86.8285] },
      { id: '3', name: 'Mercado 28', position: [21.1598, -86.8508] },
      { id: '4', name: 'El Rey Ruins', position: [21.0669, -86.8184] },
    ],
  },
  '2': {
    title: 'Summer Family Trip',
    center: [28.5383, -81.3792],
    pins: [
      { id: '1', name: 'Magic Kingdom', position: [28.4177, -81.5812] },
      { id: '2', name: 'EPCOT', position: [28.3747, -81.5494] },
      { id: '3', name: 'Universal Studios', position: [28.4749, -81.4671] },
    ],
  },
  '3': {
    title: 'Toronto Long Weekend',
    center: [43.6532, -79.3832],
    pins: [
      { id: '1', name: 'CN Tower', position: [43.6426, -79.3871] },
      { id: '2', name: 'Kensington Market', position: [43.6549, -79.4005] },
      { id: '3', name: 'Distillery District', position: [43.6503, -79.3597] },
      { id: '4', name: 'High Park', position: [43.6465, -79.4637] },
    ],
  },
};

export default function TripMapPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  if (!trip) {
    return <p className='text-slate-600'>Trip not found.</p>;
  }

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
        {trip.title}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Map Details</h2>

      <MapClient center={trip.center} initialPins={trip.pins} />
    </div>
  );
}
