'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';

type Tab = 'Group' | 'Personal';

type ItineraryEvent = {
  id: string;
  title: string;
};

const MOCK_TRIPS: Record<
  string,
  { title: string; startDate: string; endDate: string }
> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    startDate: 'March 5 2026',
    endDate: 'March 12 2026',
  },
  '2': {
    title: 'Summer Family Trip',
    startDate: 'July 1 2026',
    endDate: 'July 10 2026',
  },
  '3': {
    title: 'Toronto Long Weekend',
    startDate: 'May 17 2026',
    endDate: 'May 20 2026',
  },
};

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  const [activeTab, setActiveTab] = useState<Tab>('Group');
  const [groupEvents, setGroupEvents] = useState<ItineraryEvent[]>([]);
  const [personalEvents, setPersonalEvents] = useState<ItineraryEvent[]>([]);
  const [newEventTitle, setNewEventTitle] = useState('');

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  const events = activeTab === 'Group' ? groupEvents : personalEvents;
  const setEvents =
    activeTab === 'Group' ? setGroupEvents : setPersonalEvents;

  function handleAdd() {
    const trimmed = newEventTitle.trim();
    if (!trimmed) return;
    setEvents((prev) => [
      ...prev,
      { id: crypto.randomUUID(), title: trimmed },
    ]);
    setNewEventTitle('');
  }

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2'>
        {trip.title}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-1'>
        Itinerary Details
      </h2>
      <p className='text-sm text-slate-500 mb-8'>
        {trip.startDate} - {trip.endDate}
      </p>

      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
        {/* Tabs */}
        <div className='flex gap-6 border-b border-gray-200 mb-6'>
          {(['Group', 'Personal'] as Tab[]).map((tab) => (
            <button
              key={tab}
              type='button'
              onClick={() => setActiveTab(tab)}
              className={`pb-2 text-sm font-medium transition border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Create new event row */}
        <div className='flex items-center gap-3 mb-6'>
          <input
            type='text'
            value={newEventTitle}
            onChange={(e) => setNewEventTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder='Create New Event'
            className='flex-1 text-sm text-slate-700 placeholder:text-slate-400 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
          />
          <button
            type='button'
            onClick={handleAdd}
            className='rounded-lg border border-gray-200 px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 transition'
          >
            Add
          </button>
        </div>

        {/* Event list or empty state */}
        {events.length === 0 ? (
          <p className='text-sm text-slate-500'>
            There are currently no itinerary details
          </p>
        ) : (
          <ul className='space-y-2'>
            {events.map((event) => (
              <li
                key={event.id}
                className='flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 text-sm text-slate-700'
              >
                {event.title}
                <button
                  type='button'
                  onClick={() =>
                    setEvents((prev) => prev.filter((e) => e.id !== event.id))
                  }
                  className='text-xs text-slate-400 hover:text-rose-500 transition'
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
