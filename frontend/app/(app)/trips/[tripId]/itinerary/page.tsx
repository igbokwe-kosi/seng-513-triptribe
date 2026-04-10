'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  XMarkIcon,
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/20/solid';

const COLOR_PALETTE = [
  '#60a5fa',
  '#f97316',
  '#34d399',
  '#e879f9',
  '#a78bfa',
  '#fbbf24',
  '#22d3ee',
  '#fb7185',
];

function colorForId(id: number): string {
  return COLOR_PALETTE[id % COLOR_PALETTE.length];
}

type ItineraryEvent = {
  id: number;
  date: string; // YYYY-MM-DD
  name: string;
  time: string;
  location: string;
  details: string;
  color: string;
};

type Trip = {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
};

type Activity = {
  id: number;
  name: string;
  desc: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
};

const EMPTY_FORM = {
  date: '',
  name: '',
  time: '',
  location: '',
  details: '',
};

function generateTripDates(start: string, end: string): string[] {
  const dates: string[] = [];
  const current = new Date(start);
  const last = new Date(end);
  while (current <= last) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

function parseDesc(desc: string): { location: string; details: string } {
  const trimmed = (desc ?? '').trim();
  if (!trimmed) return { location: '', details: '' };

  const [firstLine, ...rest] = trimmed.split('\n');
  if (firstLine?.startsWith('Location: ')) {
    return {
      location: firstLine.replace('Location: ', '').trim(),
      details: rest.join('\n').trim(),
    };
  }
  return { location: '', details: trimmed };
}

function buildDesc(location: string, details: string): string {
  const loc = location.trim();
  const det = details.trim();
  if (loc && det) return `Location: ${loc}\n${det}`;
  if (loc) return `Location: ${loc}`;
  return det;
}

function sortEvents(evts: ItineraryEvent[]): ItineraryEvent[] {
  return [...evts].sort((a, b) => {
    const keyA = `${a.date}T${a.time || '00:00'}`;
    const keyB = `${b.date}T${b.time || '00:00'}`;
    return keyA.localeCompare(keyB);
  });
}

function toEvent(raw: Activity): ItineraryEvent {
  const { location, details } = parseDesc(raw.desc);
  return {
    id: raw.id,
    date: raw.date?.slice(0, 10) ?? '',
    name: raw.name,
    time: (raw.start_time ?? '').slice(0, 5),
    location,
    details,
    color: colorForId(raw.id),
  };
}

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [tripDates, setTripDates] = useState<string[]>([]);
  const [events, setEvents] = useState<ItineraryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [editingEvent, setEditingEvent] = useState<{
    event: ItineraryEvent;
    dayNum: number;
  } | null>(null);
  const [editForm, setEditForm] = useState({ name: '', time: '', location: '', details: '' });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');
  const [eventPendingDelete, setEventPendingDelete] =
    useState<ItineraryEvent | null>(null);

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      fetch(`http://localhost:8000/api/trips/${tripId}/`, { headers }),
      fetch(`http://localhost:8000/api/trips/${tripId}/activities/`, {
        headers,
      }),
    ])
      .then(async ([tripRes, actRes]) => {
        if (!tripRes.ok) throw new Error('Trip not found');
        const tripData: Trip = await tripRes.json();
        const activities: Activity[] = actRes.ok ? await actRes.json() : [];

        setTrip(tripData);
        setTripDates(generateTripDates(tripData.start_date, tripData.end_date));
        setEvents(sortEvents(activities.map(toEvent)));
      })
      .catch(() => setError('Could not load itinerary.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  async function handleSubmit() {
    if (!form.date || !form.name.trim()) return;
    const desc = buildDesc(form.location, form.details);
    if (!desc) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch(
        `http://localhost:8000/api/trips/${tripId}/activities/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name.trim(),
            desc,
            date: `${form.date}T00:00:00`,
            start_time: form.time || null,
            end_time: null,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(
          typeof data === 'object'
            ? Object.values(data).flat().join(' ')
            : 'Failed to add activity.',
        );
        return;
      }
      setEvents((prev) => sortEvents([...prev, toEvent(data as Activity)]));
      handleClose();
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setForm(EMPTY_FORM);
    setShowModal(false);
    setSubmitError('');
  }

  async function confirmDelete() {
    if (!eventPendingDelete) return;
    const res = await fetch(
      `http://localhost:8000/api/trips/${tripId}/activities/${eventPendingDelete.id}/`,
      { method: 'DELETE', headers },
    );
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== eventPendingDelete.id));
    }
    setEventPendingDelete(null);
  }

  async function confirmEdit() {
    if (!editingEvent || !editForm.name.trim()) return;
    setEditSubmitting(true);
    setEditError('');
    try {
      const existing = editingEvent.event;
      const desc = buildDesc(editForm.location, editForm.details);
      const res = await fetch(
        `http://localhost:8000/api/trips/${tripId}/activities/${existing.id}/`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editForm.name.trim(),
            desc,
            date: `${existing.date}T00:00:00`,
            start_time: editForm.time || null,
            end_time: null,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setEditError(
          typeof data === 'object'
            ? Object.values(data).flat().join(' ')
            : 'Failed to update.',
        );
        return;
      }
      setEvents((prev) =>
        sortEvents(prev.map((e) => (e.id === existing.id ? toEvent(data as Activity) : e))),
      );
      setEditingEvent(null);
    } finally {
      setEditSubmitting(false);
    }
  }

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error || !trip)
    return <p className='text-slate-600'>{error || 'Trip not found.'}</p>;

  const startDate = new Date(trip.start_date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });
  const endDate = new Date(trip.end_date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className='text-black'>
      <Link href={`/trips/${tripId}`} className='hover:underline'>
        <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
          {trip.name}
        </h1>
      </Link>
      <h2 className='text-lg font-bold text-slate-800 mb-1'>
        Itinerary Details
      </h2>
      <p className='text-sm text-slate-500 mb-8'>
        {startDate} - {endDate}
      </p>

      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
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
            No events yet — add one above to get started.
          </p>
        ) : (
          <ul className='space-y-3'>
            {events.map((event) => {
              const dayNum = tripDates.indexOf(event.date) + 1;
              return (
                <li
                  key={event.id}
                  className='flex rounded-xl border border-gray-200 overflow-hidden shadow-[0_4px_4px_0_rgba(0,0,0,0.25)]'
                >
                  {/* Left stub — now colored per event */}
                  <div
                    className='relative flex w-14 shrink-0 items-center justify-center'
                    style={{
                      backgroundColor: event.color,
                      backgroundImage: `radial-gradient(circle at -5px 50%, transparent 9px, ${event.color} 9px)`,
                    }}
                  >
                    <span className='-rotate-90 whitespace-nowrap text-xs font-semibold text-white'>
                      {dayNum > 0 ? `Day ${dayNum}` : event.date}
                    </span>
                    <div className='absolute right-0 top-0 h-full border-r-2 border-dashed border-white/40' />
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
                            setEditForm({ name: event.name, time: event.time, location: event.location, details: event.details });
                            setEditError('');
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
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setEventPendingDelete(null)}
        >
          <div
            className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'
            onClick={(e) => e.stopPropagation()}
          >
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
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setEditingEvent(null)}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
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

            {editError && (
              <p className='text-xs text-red-600 mb-3'>{editError}</p>
            )}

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
                  type='time'
                  value={editForm.time}
                  onChange={(e) =>
                    setEditForm({ ...editForm, time: e.target.value })
                  }
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Event Location
                </label>
                <input
                  type='text'
                  value={editForm.location}
                  onChange={(e) =>
                    setEditForm({ ...editForm, location: e.target.value })
                  }
                  placeholder='Enter Location'
                  className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-800 mb-1'>
                  Additional Details
                </label>
                <input
                  type='text'
                  value={editForm.details}
                  onChange={(e) =>
                    setEditForm({ ...editForm, details: e.target.value })
                  }
                  placeholder='Enter Details'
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
                disabled={editSubmitting}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2]'
              >
                {editSubmitting ? 'Saving...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* New Activity Modal */}
      {showModal ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={handleClose}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[70vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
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
                    {tripDates.map((d) => (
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
                  type='time'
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
                  Additional Details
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
            </div>

            {submitError && (
              <p className='text-xs text-red-600 mt-3'>{submitError}</p>
            )}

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
                disabled={submitting}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2] disabled:opacity-50'
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
