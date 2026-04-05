'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  XMarkIcon,
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/20/solid';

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
  pollQuestion: '',
  pollType: 'Yes/No' as 'Yes/No' | '2 Options' | '4 Options',
  pollOptions: ['', '', '', ''] as string[],
};

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  const [activeTab, setActiveTab] = useState<Tab>('Group');
  const [groupEvents, setGroupEvents] = useState<ItineraryEvent[]>(
    tripId === '1'
      ? [
          {
            id: '1',
            date: 'March 5',
            name: 'Airport Pickup',
            time: '10:00 AM',
            location: 'Cancun Airport',
            details: '',
            createPoll: false,
          },
          {
            id: '2',
            date: 'March 6',
            name: 'Swimming with the Dolphins',
            time: '3:00 PM',
            location: 'Cancun Resort',
            details: '',
            createPoll: false,
          },
          {
            id: '3',
            date: 'March 8',
            name: 'Dinner at Nobu',
            time: '7:00 PM',
            location: 'Cancun Nobu',
            details: 'Reservation under John',
            createPoll: false,
          },
          {
            id: '4',
            date: 'March 10',
            name: 'Snorkeling Tour',
            time: '9:00 AM',
            location: 'Coral Reef Beach',
            details: '',
            createPoll: true,
          },
        ]
      : tripId === '2'
        ? [
            {
              id: '1',
              date: 'July 1',
              name: 'Check-in at Disney Resort',
              time: '2:00 PM',
              location: 'Walt Disney World',
              details: '',
              createPoll: false,
            },
            {
              id: '2',
              date: 'July 3',
              name: 'Magic Kingdom Day',
              time: '9:00 AM',
              location: 'Magic Kingdom',
              details: '',
              createPoll: false,
            },
          ]
        : tripId === '3'
          ? [
              {
                id: '1',
                date: 'May 17',
                name: 'Arrive in Toronto',
                time: '1:00 PM',
                location: 'Pearson Airport',
                details: '',
                createPoll: false,
              },
              {
                id: '2',
                date: 'May 18',
                name: 'CN Tower Visit',
                time: '11:00 AM',
                location: 'CN Tower',
                details: '',
                createPoll: false,
              },
            ]
          : [],
  );
  const [personalEvents, setPersonalEvents] = useState<ItineraryEvent[]>(
    tripId === '1'
      ? [
          { id: 'p1', date: 'March 6', name: 'Morning Jog on the Beach', time: '7:00 AM', location: 'Cancun Beach', details: '', createPoll: false },
          { id: 'p2', date: 'March 9', name: 'Spa Day', time: '11:00 AM', location: 'Resort Spa', details: 'Book in advance', createPoll: false },
        ]
      : tripId === '2'
        ? [
            { id: 'p1', date: 'July 2', name: 'Solo Park Exploration', time: '10:00 AM', location: 'EPCOT', details: '', createPoll: false },
          ]
        : tripId === '3'
          ? [
              { id: 'p1', date: 'May 19', name: 'Kensington Market Walk', time: '2:00 PM', location: 'Kensington Market', details: '', createPoll: false },
            ]
          : [],
  );

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pollOpen, setPollOpen] = useState(false);
  const [pollTypeOpen, setPollTypeOpen] = useState(false);

  const [editingEvent, setEditingEvent] = useState<{
    event: ItineraryEvent;
    dayNum: number;
  } | null>(null);
  const [editForm, setEditForm] = useState({ name: '', time: '' });
  const [eventPendingDelete, setEventPendingDelete] =
    useState<ItineraryEvent | null>(null);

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

  function confirmDelete() {
    if (!eventPendingDelete) return;
    setEvents((prev) => prev.filter((e) => e.id !== eventPendingDelete.id));
    setEventPendingDelete(null);
  }

  function confirmEdit() {
    if (!editingEvent || !editForm.name.trim()) return;
    setEvents((prev) =>
      prev.map((e) =>
        e.id === editingEvent.event.id
          ? { ...e, name: editForm.name, time: editForm.time }
          : e,
      ),
    );
    setEditingEvent(null);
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
          <ul className='space-y-3'>
            {events.map((event) => {
              const dayNum = trip.dates.indexOf(event.date) + 1;
              return (
                <li
                  key={event.id}
                  className='flex rounded-xl border border-gray-200 overflow-hidden shadow-[0_4px_4px_0_rgba(0,0,0,0.25)]'
                >
                  {/* Left stub */}
                  <div
                    className='relative flex w-14 shrink-0 items-center justify-center bg-gray-100'
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at -5px 50%, transparent 9px, #f3f4f6 9px)',
                    }}
                  >
                    <span className='-rotate-90 whitespace-nowrap text-xs font-semibold text-slate-400'>
                      {dayNum > 0 ? `Day ${dayNum}` : event.date}
                    </span>
                    <div className='absolute right-0 top-0 h-full border-r-2 border-dashed border-gray-300' />
                  </div>

                  {/* Content */}
                  <div className='flex flex-1 flex-col justify-center gap-2 px-4 py-9.75'>
                    <div className='grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-4'>
                      <span className='text-sm font-medium text-slate-700'>
                        {event.name}
                      </span>
                      <span className='flex items-center gap-1 text-sm text-slate-500'>
                        <ClockIcon className='h-4 w-4 shrink-0' />
                        {event.time || '—'}
                      </span>
                      <span className='flex items-center gap-1 text-sm text-slate-500'>
                        <MapPinIcon className='h-4 w-4 shrink-0' />
                        {event.location || '—'}
                      </span>
                      <div className='flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => {
                            setEditingEvent({ event, dayNum });
                            setEditForm({ name: event.name, time: event.time });
                          }}
                          className='text-slate-400 hover:text-slate-600 transition'
                        >
                          <PencilIcon className='h-4 w-4' />
                        </button>
                        <button
                          type='button'
                          onClick={() => setEventPendingDelete(event)}
                          className='text-slate-400 hover:text-rose-500 transition'
                        >
                          <TrashIcon className='h-4 w-4' />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Delete Confirmation */}
      {eventPendingDelete ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={() => setEventPendingDelete(null)}>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl' onClick={(e) => e.stopPropagation()}>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {eventPendingDelete.name}?
              </h3>
              <button
                type='button'
                onClick={() => setEventPendingDelete(null)}
                aria-label='Close'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>
              If you remove this activity you cannot undo changes.
            </p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setEventPendingDelete(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmDelete}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Edit Activity Modal */}
      {editingEvent ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={() => setEditingEvent(null)}>
          <div className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto' onClick={(e) => e.stopPropagation()}>
            <div className='flex items-center justify-between mb-2'>
              <h3 className='text-xl font-bold text-slate-900'>
                Edit Activity
              </h3>
              <button
                type='button'
                onClick={() => setEditingEvent(null)}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'
              >
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>
            <p className='text-sm text-slate-700 mb-5'>
              Day {editingEvent.dayNum} - {editingEvent.event.date}
            </p>

            <div className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Event Name
                </label>
                <input
                  type='text'
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  placeholder='Enter event name'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Time
                </label>
                <input
                  type='text'
                  value={editForm.time}
                  onChange={(e) =>
                    setEditForm({ ...editForm, time: e.target.value })
                  }
                  placeholder='Enter Time'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>
            </div>

            <div className='mt-6 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setEditingEvent(null)}
                className='rounded-lg bg-[#a07878] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#8f6868]'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmEdit}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2]'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* New Activity Modal */}
      {showModal ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={handleClose}>
          <div className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[70vh] overflow-y-auto' onClick={(e) => e.stopPropagation()}>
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

              {/* Create Poll + Poll fields — Group only */}
              {activeTab === 'Group' && (
                <>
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

                  {form.createPoll === 'Yes' && (
                    <>
                      <div>
                        <label className='block text-sm font-medium text-slate-800 mb-1'>
                          Poll Question
                        </label>
                        <input
                          type='text'
                          value={form.pollQuestion}
                          onChange={(e) =>
                            setForm({ ...form, pollQuestion: e.target.value })
                          }
                          placeholder='Enter Question'
                          className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                        />
                      </div>

                      <div>
                        <label className='block text-sm font-medium text-slate-800 mb-1'>
                          Poll Type
                        </label>
                        <div className='relative'>
                          <button
                            type='button'
                            onClick={() => setPollTypeOpen((v) => !v)}
                            className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                          >
                            {form.pollType}
                            <ChevronDownIcon
                              className={`h-4 w-4 text-slate-500 transition-transform ${pollTypeOpen ? 'rotate-180' : ''}`}
                            />
                          </button>
                          {pollTypeOpen && (
                            <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10'>
                              {(['Yes/No', '2 Options', '4 Options'] as const).map((opt) => (
                                <button
                                  key={opt}
                                  type='button'
                                  onClick={() => {
                                    setForm({ ...form, pollType: opt, pollOptions: ['', '', '', ''] });
                                    setPollTypeOpen(false);
                                  }}
                                  className={`w-full text-left px-4 py-2.5 text-sm transition ${
                                    form.pollType === opt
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

                      {(form.pollType === '2 Options' ? [0, 1] : form.pollType === '4 Options' ? [0, 1, 2, 3] : []).map((i) => (
                        <div key={i}>
                          <label className='block text-sm font-medium text-slate-800 mb-1'>
                            Option {i + 1}
                          </label>
                          <input
                            type='text'
                            value={form.pollOptions[i]}
                            onChange={(e) => {
                              const updated = [...form.pollOptions];
                              updated[i] = e.target.value;
                              setForm({ ...form, pollOptions: updated });
                            }}
                            placeholder='Enter Option'
                            className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                          />
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}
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
