'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { XMarkIcon, ChevronDownIcon } from '@heroicons/react/20/solid';

type Tab = 'Group' | 'Personal';

type ItineraryEvent = {
  id: string;
  date: string;
  name: string;
  time: string;
  location: string;
  details: string;
  createPoll: boolean;
};

type TripData = {
  title: string;
  startDate: string;
  endDate: string;
  dates: string[];
};

const MOCK_TRIPS: Record<string, TripData> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    startDate: 'March 5 2026',
    endDate: 'March 12 2026',
    dates: [
      'March 5',
      'March 6',
      'March 7',
      'March 8',
      'March 9',
      'March 10',
      'March 11',
      'March 12',
    ],
  },
  '2': {
    title: 'Summer Family Trip',
    startDate: 'July 1 2026',
    endDate: 'July 10 2026',
    dates: [
      'July 1',
      'July 2',
      'July 3',
      'July 4',
      'July 5',
      'July 6',
      'July 7',
      'July 8',
      'July 9',
      'July 10',
    ],
  },
  '3': {
    title: 'Toronto Long Weekend',
    startDate: 'May 17 2026',
    endDate: 'May 20 2026',
    dates: ['May 17', 'May 18', 'May 19', 'May 20'],
  },
};

const EMPTY_FORM = {
  date: '',
  name: '',
  time: '',
  location: '',
  details: '',
  createPoll: 'No' as 'Yes' | 'No',
};

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  const [activeTab, setActiveTab] = useState<Tab>('Group');
  const [groupEvents, setGroupEvents] = useState<ItineraryEvent[]>([]);
  const [personalEvents, setPersonalEvents] = useState<ItineraryEvent[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pollOpen, setPollOpen] = useState(false);

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  const events = activeTab === 'Group' ? groupEvents : personalEvents;
  const setEvents = activeTab === 'Group' ? setGroupEvents : setPersonalEvents;

  function handleSubmit() {
    if (!form.name.trim()) return;
    setEvents((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        date: form.date,
        name: form.name,
        time: form.time,
        location: form.location,
        details: form.details,
        createPoll: form.createPoll === 'Yes',
      },
    ]);
    setForm(EMPTY_FORM);
    setShowModal(false);
  }

  function handleClose() {
    setForm(EMPTY_FORM);
    setPollOpen(false);
    setShowModal(false);
  }

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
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
          <span className='flex-1 text-sm text-slate-400 border border-gray-200 rounded-lg px-3 py-2'>
            Create New Event
          </span>
          <button
            type='button'
            onClick={() => setShowModal(true)}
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
                <div>
                  <p className='font-medium'>{event.name}</p>
                  <p className='text-xs text-slate-400'>
                    {[event.date, event.time, event.location]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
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

      {/* New Activity Modal */}
      {showModal ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl'>
            {/* Header */}
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>New Activity</h3>
              <button
                type='button'
                onClick={handleClose}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'
              >
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            <div className='space-y-4'>
              {/* Choose Event Date */}
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Choose Event Date
                </label>
                <div className='relative'>
                  <select
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className='w-full appearance-none rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  >
                    <option value='' disabled>
                      Select a date
                    </option>
                    {trip.dates.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500' />
                </div>
              </div>

              {/* Event Name */}
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Event Name
                </label>
                <input
                  type='text'
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder='Enter event name'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>

              {/* Time */}
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Time
                </label>
                <input
                  type='text'
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  placeholder='Enter Time'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>

              {/* Event Location */}
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Event Location
                </label>
                <input
                  type='text'
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder='Enter Location'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>

              {/* Additional Details */}
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Additions Details
                </label>
                <input
                  type='text'
                  value={form.details}
                  onChange={(e) =>
                    setForm({ ...form, details: e.target.value })
                  }
                  placeholder='Enter Details'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>

              {/* Create Poll */}
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Create Poll
                </label>
                <div className='relative'>
                  <button
                    type='button'
                    onClick={() => setPollOpen((v) => !v)}
                    className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  >
                    {form.createPoll}
                    <ChevronDownIcon
                      className={`h-4 w-4 text-slate-500 transition-transform ${pollOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {pollOpen && (
                    <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10'>
                      {(['Yes', 'No'] as const).map((opt) => (
                        <button
                          key={opt}
                          type='button'
                          onClick={() => {
                            setForm({ ...form, createPoll: opt });
                            setPollOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition ${
                            form.createPoll === opt
                              ? 'bg-[#00c8b3] text-white'
                              : 'text-slate-700 hover:bg-gray-50'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className='mt-6 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={handleClose}
                className='rounded-lg bg-[#a07878] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#8f6868]'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={handleSubmit}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2]'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
