'use client';

import { useParams } from 'next/navigation';

const MOCK_TRIPS: Record<string, { title: string; startDate: string; endDate: string; location: string }> = {
  '1': { title: 'Spring Break Beach Vacation Planning', startDate: 'March 5', endDate: 'March 12', location: 'Cancun, Mexico' },
  '2': { title: 'Summer Family Trip', startDate: 'July 1', endDate: 'July 10', location: 'Orlando, Florida' },
  '3': { title: 'Toronto Long Weekend', startDate: 'May 17', endDate: 'May 20', location: 'Toronto, Canada' },
};

export default function TripDetailPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  if (!trip) {
    return <p className='text-slate-600'>Trip not found.</p>;
  }

  return (
    <div>
      <h1 className='text-5xl font-bold font-serif mb-3'>{trip.title}</h1>
      <p className='text-sm font-semibold text-slate-800'>
        {trip.startDate} - {trip.endDate}
      </p>
      <p className='text-sm font-semibold text-slate-800 mb-4'>{trip.location}</p>
      <p className='text-sm text-slate-600 mb-6'>Explore your current plans and make any changes.</p>
      <button
        type='button'
        className='rounded-full bg-[#00c8b3] px-6 py-3 text-sm font-medium text-slate-900 transition hover:bg-[#33d3c2]'
      >
        Edit Trip Details
      </button>
    </div>
  );
}
