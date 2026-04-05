'use client';

import { useParams } from 'next/navigation';

const MOCK_TRIPS: Record<string, { title: string }> = {
  '1': { title: 'Spring Break Beach Vacation Planning' },
  '2': { title: 'Summer Family Trip' },
  '3': { title: 'Toronto Long Weekend' },
};

export default function FlightsAndAccommodationsPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
        {trip.title}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-8'>
        Flights and Accommodations
      </h2>

      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
        {/* Add row */}
        <div className='flex items-center gap-3 mb-6'>
          <span className='flex-1 text-sm text-slate-400 border border-gray-200 rounded-lg px-3 py-2'>
            Add Entry of Flight and Accommodations Details
          </span>
          <button
            type='button'
            className='rounded-lg border border-gray-200 px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 transition'
          >
            Add
          </button>
        </div>

        {/* Empty state */}
        <p className='text-sm text-slate-500'>
          There are currently no flight and accommodations details.
        </p>
      </div>
    </div>
  );
}
