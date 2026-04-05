'use client';

import { useParams } from 'next/navigation';
import { ClockIcon, MapPinIcon, PencilIcon, TrashIcon } from '@heroicons/react/20/solid';

type Entry = {
  id: string;
  name: string;
  details: string;
  time: string;
  date: string;
  location: string;
};

const MOCK_TRIPS: Record<string, { title: string }> = {
  '1': { title: 'Spring Break Beach Vacation Planning' },
  '2': { title: 'Summer Family Trip' },
  '3': { title: 'Toronto Long Weekend' },
};

const MOCK_ENTRIES: Record<string, Entry[]> = {
  '1': [
    {
      id: '1',
      name: 'Departing Flight',
      details: 'Flight Code: AC:567',
      time: '10:00 AM',
      date: 'March 5, 2026',
      location: 'Toronto Airport',
    },
    {
      id: '2',
      name: 'Return Flight',
      details: 'Flight Code AC:667',
      time: '2:00 PM',
      date: 'March 12, 2026',
      location: 'Cancun Airport',
    },
    {
      id: '3',
      name: 'Marriott Hotel',
      details: '2 rooms booked',
      time: '2:00 PM',
      date: 'March 5 - 12, 2026',
      location: 'Cancun, Mexico',
    },
    {
      id: '4',
      name: 'Car Rental',
      details: '2026 Jeep 5 Seater',
      time: '2:00 PM',
      date: 'March 5 - 12, 2026',
      location: 'Cancun Airport Budget',
    },
  ],
  '2': [],
  '3': [],
};

export default function FlightsAndAccommodationsPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  const entries: Entry[] = MOCK_ENTRIES[tripId] ?? [];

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
        <div className='flex items-center gap-3 border-b border-gray-100 pb-4 mb-2'>
          <span className='flex-1 text-sm text-slate-400'>
            Add Entry of Flight and Accommodations Details
          </span>
          <button
            type='button'
            className='rounded-lg border border-gray-200 px-4 py-1.5 text-sm text-slate-700 hover:bg-gray-50 transition'
          >
            Add
          </button>
        </div>

        {/* List or empty state */}
        {entries.length === 0 ? (
          <p className='text-sm text-slate-500 pt-4'>
            There are currently no flight and accommodations details.
          </p>
        ) : (
          <ul className='divide-y divide-gray-100'>
            {entries.map((entry) => (
              <li
                key={entry.id}
                className='grid grid-cols-[1fr_1fr_auto_1fr_1fr_auto] items-center gap-6 py-4'
              >
                <span className='text-sm text-slate-700'>{entry.name}</span>
                <span className='text-sm text-slate-500'>{entry.details}</span>
                <span className='flex items-center gap-1 text-sm text-slate-500'>
                  <ClockIcon className='h-4 w-4 shrink-0 text-slate-400' />
                  {entry.time}
                </span>
                <span className='text-sm text-slate-500'>{entry.date}</span>
                <span className='flex items-center gap-1 text-sm text-slate-500'>
                  <MapPinIcon className='h-4 w-4 shrink-0 text-slate-400' />
                  {entry.location}
                </span>
                <div className='flex items-center gap-2'>
                  <button
                    type='button'
                    className='text-slate-400 hover:text-slate-600 transition'
                  >
                    <PencilIcon className='h-4 w-4' />
                  </button>
                  <button
                    type='button'
                    className='text-slate-400 hover:text-rose-500 transition'
                  >
                    <TrashIcon className='h-4 w-4' />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
