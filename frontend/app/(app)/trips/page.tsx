'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Trip {
  id: number;
  name: string;
  location: string;
  photo: string;
  background: string;
  start_date: string;
  end_date: string;
}

const BACKGROUND_COLORS: Record<string, string> = {
  city_escape: 'bg-slate-400',
  tropical_getaway: 'bg-teal-400',
  nature_adventure: 'bg-green-500',
  none: 'bg-gray-300',
};

export default function TripsPage() {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/trips/', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        });
        if (!res.ok) throw new Error('Failed to fetch trips');
        const data = await res.json();
        setTrips(data);
      } catch {
        setError('Could not load trips. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const handleJoinTrip = async () => {
    if (!joinCode.trim()) return;
    setJoinError('');
    setJoining(true);
    try {
      const res = await fetch('http://localhost:8000/api/trips/join/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ invite_code: joinCode.trim().toUpperCase() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setJoinError(json.error || 'Invalid invite code.');
        return;
      }
      router.push(`/trips/${json.trip_id}`);
    } catch {
      setJoinError('Could not connect to server.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <main className=''>
      <div className='flex justify-between items-start mb-8'>
        <div>
          <h1 className='text-4xl font-bold mb-1 font-serif'>Trips</h1>
          <p className='text-gray-600 text-sm'>
            Explore current planned trips or create a new trip
          </p>
          <Link href='/trips/create' className='mt-4 inline-block bg-[#00c8b3] px-5 py-3 text-sm text-slate-900 transition hover:bg-[#33d3c2] rounded-full'>
            Create Trip
          </Link>
        </div>
        <div className='ml-auto'>
          <p className='text-md mb-2 text-gray-700'>
            Have a Join Code? Enter it here
          </p>
          <div className='relative'>
            <input
              type='text'
              placeholder='Enter code'
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value);
                if (joinError) setJoinError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleJoinTrip();
              }}
              disabled={joining}
              className='w-52 pl-4 pr-10 py-2 border border-gray-300 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm disabled:opacity-50'
            />
            <button
              type='button'
              onClick={handleJoinTrip}
              disabled={joining}
              className='absolute right-3 top-1/2 -translate-y-1/2 disabled:opacity-50'
            >
              <svg
                className='w-4 h-4 text-gray-400 hover:text-gray-600 transition'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                />
              </svg>
            </button>
          </div>
          {joinError && (
            <p className='mt-1 text-xs text-red-500'>{joinError}</p>
          )}
        </div>
      </div>

      {loading && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {[1, 2, 3].map((n) => (
            <div key={n} className='bg-gray-100 border border-gray-200 px-3 pt-5 animate-pulse'>
              <div className='w-full h-56 bg-gray-200' />
              <div className='py-4 px-3'>
                <div className='h-4 bg-gray-200 rounded w-3/4 mx-auto' />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <p className='text-red-500 text-sm'>{error}</p>
      )}

      {!loading && !error && trips.length === 0 && (
        <div className='text-center py-16 text-gray-500'>
          <p className='text-lg font-medium'>No trips yet.</p>
          <p className='text-sm mt-1'>Create a trip or join one with an invite code.</p>
        </div>
      )}

      {!loading && !error && trips.length > 0 && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {trips.map((trip) => (
            <Link
              key={trip.id}
              href={`/trips/${trip.id}`}
              className='bg-white border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow px-3 pt-5 block'
            >
              <div className='relative w-full h-56 overflow-hidden'>
                {trip.photo ? (
                  <Image
                    src={trip.photo}
                    alt={trip.name}
                    fill
                    className='object-cover'
                  />
                ) : (
                  <div className={`w-full h-full ${BACKGROUND_COLORS[trip.background] ?? 'bg-gray-300'} flex items-end p-3`}>
                    <span className='text-white text-xs font-medium'>{trip.location}</span>
                  </div>
                )}
              </div>
              <div className='py-4 px-3'>
                <h3 className='text-base font-semibold text-center text-gray-800 font-serif'>
                  {trip.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
