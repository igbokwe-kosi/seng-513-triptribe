// calendar grid layout inspired by https://www.youtube.com/watch?v=fBJgzK9DV64 (Google Calendar Clone with Reactjs | Nextjs)
'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  XMarkIcon,
  ChevronDownIcon,
  TrashIcon,
} from '@heroicons/react/20/solid';

const HOUR_HEIGHT = 64;
const START_HOUR = 0;
const END_HOUR = 24;
const TOTAL_HOURS = END_HOUR - START_HOUR;
const DAY_COL_WIDTH = 180;
const TIME_COL_WIDTH = 56;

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

type ItineraryEvent = {
  id: number;
  date: string;
  name: string;
  startTime: string;
  endTime: string;
  location: string;
  details: string;
  color: string;
};

type PositionedEvent = ItineraryEvent & {
  top: number;
  height: number;
  left: number;
  width: number;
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

type Role = 'leader' | 'member' | 'viewer';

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

function colorForId(id: number): string {
  return COLOR_PALETTE[id % COLOR_PALETTE.length];
}

function toEvent(raw: Activity): ItineraryEvent {
  const { location, details } = parseDesc(raw.desc);
  return {
    id: raw.id,
    date: raw.date?.slice(0, 10) ?? '',
    name: raw.name,
    startTime: (raw.start_time ?? '').slice(0, 5),
    endTime: (raw.end_time ?? '').slice(0, 5),
    location,
    details,
    color: colorForId(raw.id),
  };
}

function timeToMinutes(time: string): number {
  if (!time) return 0;
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToPx(minutes: number): number {
  return (minutes / 60) * HOUR_HEIGHT;
}

function formatHour(h: number): string {
  if (h === 0) return '12 AM';
  if (h === 12) return '12 PM';
  if (h < 12) return `${h} AM`;
  return `${h - 12} PM`;
}

function layoutDayEvents(dayEvents: ItineraryEvent[]): PositionedEvent[] {
  if (dayEvents.length === 0) return [];

  const withPos = dayEvents
    .map((e) => {
      const startMin = timeToMinutes(e.startTime || '00:00');
      const rawEnd = e.endTime ? timeToMinutes(e.endTime) : startMin + 60;
      const endMin = Math.max(rawEnd, startMin + 30);
      return {
        ...e,
        startMin,
        endMin,
        top: minutesToPx(startMin),
        height: Math.max(minutesToPx(endMin - startMin), 24),
      };
    })
    .sort((a, b) => a.startMin - b.startMin);

  const groups: typeof withPos[] = [];
  let group: typeof withPos = [];
  let groupEndMin = -1;

  for (const ev of withPos) {
    if (ev.startMin >= groupEndMin) {
      if (group.length) groups.push(group);
      group = [ev];
      groupEndMin = ev.endMin;
    } else {
      group.push(ev);
      groupEndMin = Math.max(groupEndMin, ev.endMin);
    }
  }
  if (group.length) groups.push(group);

  const positioned: PositionedEvent[] = [];

  for (const g of groups) {
    const colEnds: number[] = [];
    const colIdx: number[] = [];

    for (const ev of g) {
      let c = colEnds.findIndex((end) => ev.startMin >= end);
      if (c === -1) {
        c = colEnds.length;
        colEnds.push(ev.endMin);
      } else {
        colEnds[c] = ev.endMin;
      }
      colIdx.push(c);
    }

    const numCols = colEnds.length;
    g.forEach((ev, i) => {
      positioned.push({
        ...ev,
        left: colIdx[i] / numCols,
        width: 1 / numCols,
      });
    });
  }

  return positioned;
}

const EMPTY_FORM = {
  date: '',
  name: '',
  startTime: '',
  endTime: '',
  location: '',
  details: '',
};

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [tripDates, setTripDates] = useState<string[]>([]);
  const [events, setEvents] = useState<ItineraryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userRole, setUserRole] = useState<Role | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [editingEvent, setEditingEvent] = useState<ItineraryEvent | null>(null);
  const [editForm, setEditForm] = useState({ name: '', startTime: '', endTime: '' });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  const [eventPendingDelete, setEventPendingDelete] = useState<ItineraryEvent | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/activities/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/`, { headers }),
    ])
      .then(async ([tripRes, actRes, membersRes, meRes]) => {
        if (!tripRes.ok) throw new Error('Trip not found');
        const tripData: Trip = await tripRes.json();
        const activities: Activity[] = actRes.ok ? await actRes.json() : [];
        const members: { user_id: number; role: string }[] = membersRes.ok ? await membersRes.json() : [];
        const me = meRes.ok ? await meRes.json() : null;

        setTrip(tripData);
        setTripDates(generateTripDates(tripData.start_date, tripData.end_date));
        setEvents(activities.map(toEvent));

        if (me) {
          const membership = members.find((m) => m.user_id === me.id);
          setUserRole((membership?.role as Role) ?? null);
        }
      })
      .catch(() => setError('Could not load itinerary.'))
      .finally(() => setLoading(false));
  }, [tripId]);

  useEffect(() => {
    if (!loading && scrollRef.current) {
      const n = new Date();
      const scrollTop = minutesToPx(n.getHours() * 60 + n.getMinutes()) - 120;
      scrollRef.current.scrollTop = Math.max(0, scrollTop);
    }
  }, [loading]);

async function handleSubmit() {
  if (!form.date) {
    setSubmitError('Please select a date.');
    return;
  }
  if (!form.name.trim()) {
    setSubmitError('Event name is required.');
    return;
  }
  if (form.startTime && form.endTime && form.endTime <= form.startTime) {
    setSubmitError('End time must be after start time.');
    return;
  }

  setSubmitting(true);
  setSubmitError('');
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/activities/`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          desc: buildDesc(form.location, form.details),
          date: `${form.date}T00:00:00`,
          start_time: form.startTime || null,
          end_time: form.endTime || null,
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
    setEvents((prev) => [...prev, toEvent(data as Activity)]);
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
      `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/activities/${eventPendingDelete.id}/`,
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
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/activities/${editingEvent.id}/`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editForm.name.trim(),
            desc: buildDesc(editingEvent.location, editingEvent.details),
            date: `${editingEvent.date}T00:00:00`,
            start_time: editForm.startTime || null,
            end_time: editForm.endTime || null,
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
        prev.map((e) => (e.id === editingEvent.id ? toEvent(data as Activity) : e)),
      );
      setEditingEvent(null);
    } finally {
      setEditSubmitting(false);
    }
  }

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error || !trip)
    return <p className='text-slate-600'>{error || 'Trip not found.'}</p>;

  const startDateLabel = new Date(trip.start_date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });
  const endDateLabel = new Date(trip.end_date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });

  const hours = Array.from({ length: TOTAL_HOURS }, (_, i) => START_HOUR + i);
  const totalHeight = TOTAL_HOURS * HOUR_HEIGHT;
  const nowTop = minutesToPx(now.getHours() * 60 + now.getMinutes());

  return (
    <div className='text-black'>
      <Link href={`/trips/${tripId}`} className='hover:underline'>
        <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
          {trip.name}
        </h1>
      </Link>
      <h2 className='text-lg font-bold text-slate-800 mb-1'>Itinerary Details</h2>
      <p className='text-sm text-slate-500 mb-8'>
        {startDateLabel} – {endDateLabel}
      </p>

      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
        {}
        <div className='flex items-center gap-3 mb-6'>
          <span className='flex-1 text-sm text-slate-400 border border-gray-200 rounded-lg px-3 py-2'>
            {userRole === 'leader'
              ? 'Create New Event'
              : userRole === 'member'
              ? 'Want to suggest an activity?'
              : 'You are viewing this itinerary'}
          </span>
          {userRole === 'leader' && (
            <button
              type='button'
              onClick={() => setShowModal(true)}
              className='rounded-lg border border-gray-200 px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 transition'
            >
              Add
            </button>
          )}
          {userRole === 'member' && (
            <Link
              href={`/trips/${tripId}/polling`}
              className='rounded-lg border border-gray-200 px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 transition'
            >
              Suggest
            </Link>
          )}
        </div>

        <div
          ref={scrollRef}
          className='overflow-auto rounded-xl border border-gray-200'
          style={{ maxHeight: '70vh' }}
        >
          <div
            className='sticky top-0 z-20 flex bg-white border-b border-gray-200'
            style={{
              minWidth: TIME_COL_WIDTH + tripDates.length * DAY_COL_WIDTH,
            }}
          >
            <div style={{ width: TIME_COL_WIDTH, minWidth: TIME_COL_WIDTH }} />
            {tripDates.map((date, i) => {
              const isToday = date === today;
              const d = new Date(date + 'T00:00:00');
              const label = d.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              });
              return (
                <div
                  key={date}
                  style={{ width: DAY_COL_WIDTH, minWidth: DAY_COL_WIDTH }}
                  className={`flex flex-col items-center py-2 border-l border-gray-200 text-xs font-semibold select-none ${
                    isToday ? 'bg-[#e6faf8] text-[#00c8b3]' : 'text-slate-600'
                  }`}
                >
                  <span>Day {i + 1}</span>
                  <span className='font-normal text-slate-400'>{label}</span>
                </div>
              );
            })}
          </div>

          <div
            className='relative flex'
            style={{
              height: totalHeight,
              minWidth: TIME_COL_WIDTH + tripDates.length * DAY_COL_WIDTH,
            }}
          >
            <div
              className='sticky left-0 z-10 bg-white border-r border-gray-200 shrink-0'
              style={{ width: TIME_COL_WIDTH, minWidth: TIME_COL_WIDTH }}
            >
              {hours.map((h) => (
                <div
                  key={h}
                  className='absolute w-full flex items-start justify-end pr-2 pt-0.5'
                  style={{ top: (h - START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                >
                  <span className='text-[10px] text-slate-400 leading-none'>
                    {formatHour(h)}
                  </span>
                </div>
              ))}
            </div>

            {tripDates.map((date) => {
              const isToday = date === today;
              const dayEvents = events.filter((e) => e.date === date);
              const positioned = layoutDayEvents(dayEvents);

              return (
                <div
                  key={date}
                  className={`relative border-l border-gray-200 shrink-0 ${
                    isToday ? 'bg-[#f0fdfb]' : ''
                  }`}
                  style={{ width: DAY_COL_WIDTH, height: totalHeight }}
                >
                  {hours.map((h) => (
                    <div
                      key={h}
                      className='absolute w-full border-t border-gray-100'
                      style={{ top: (h - START_HOUR) * HOUR_HEIGHT }}
                    />
                  ))}

                  {isToday && (
                    <div
                      className='absolute w-full z-10 flex items-center pointer-events-none'
                      style={{ top: nowTop }}
                    >
                      <div className='h-2.5 w-2.5 rounded-full bg-red-400 -ml-1.5 shrink-0' />
                      <div className='flex-1 border-t-2 border-red-400' />
                    </div>
                  )}

                  {positioned.map((ev) => (
                    <button
                      key={ev.id}
                      type='button'
                      className={`absolute rounded-lg px-2 py-1 overflow-hidden transition text-white text-left text-xs focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                        userRole === 'leader'
                          ? 'cursor-pointer hover:opacity-90 hover:brightness-95'
                          : 'cursor-default'
                      }`}
                      style={{
                        top: ev.top + 1,
                        height: ev.height - 2,
                        left: `calc(${ev.left * 100}% + 3px)`,
                        width: `calc(${ev.width * 100}% - 6px)`,
                        backgroundColor: ev.color,
                      }}
                      onClick={() => {
                        if (userRole !== 'leader') return;
                        setEditingEvent(ev);
                        setEditForm({
                          name: ev.name,
                          startTime: ev.startTime,
                          endTime: ev.endTime,
                        });
                        setEditError('');
                      }}
                    >
                      <p className='font-semibold leading-tight truncate'>
                        {ev.name}
                      </p>
                      {ev.startTime && (
                        <p className='opacity-80 leading-tight truncate'>
                          {ev.startTime}
                          {ev.endTime ? ` – ${ev.endTime}` : ''}
                        </p>
                      )}
                      {ev.location && ev.height >= 56 && (
                        <p className='opacity-70 leading-tight truncate text-[10px]'>
                          {ev.location}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {}
      {eventPendingDelete && userRole === 'leader' ? (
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

      {}
      {editingEvent && userRole === 'leader' ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setEditingEvent(null)}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between mb-2'>
              <h3 className='text-xl font-bold text-slate-900'>Edit Activity</h3>
              <button
                type='button'
                onClick={() => setEditingEvent(null)}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'
              >
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>
            <p className='text-sm text-slate-700 mb-5'>{editingEvent.date}</p>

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
              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-sm font-medium text-slate-800 mb-1'>
                    Start Time
                  </label>
                  <input
                    type='time'
                    value={editForm.startTime}
                    onChange={(e) =>
                      setEditForm({ ...editForm, startTime: e.target.value })
                    }
                    className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-slate-800 mb-1'>
                    End Time
                  </label>
                  <input
                    type='time'
                    value={editForm.endTime}
                    onChange={(e) =>
                      setEditForm({ ...editForm, endTime: e.target.value })
                    }
                    className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  />
                </div>
              </div>
            </div>

            <div className='mt-6 flex items-center gap-2'>
              <button
                type='button'
                onClick={() => {
                  const toDelete = editingEvent;
                  setEditingEvent(null);
                  setEventPendingDelete(toDelete);
                }}
                className='text-rose-400 hover:text-rose-600 transition p-1'
                title='Delete activity'
              >
                <TrashIcon className='h-4 w-4' />
              </button>
              <div className='flex-1' />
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

      {}
      {showModal && userRole === 'leader' ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={handleClose}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[80vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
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

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block text-sm font-medium text-slate-800 mb-1'>
                    Start Time
                  </label>
                  <input
                    type='time'
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                    className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-slate-800 mb-1'>
                    End Time
                  </label>
                  <input
                    type='time'
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                    className='w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  />
                </div>
              </div>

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
