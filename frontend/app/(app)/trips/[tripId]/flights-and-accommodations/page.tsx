'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { validateAddress } from '@/lib/validateAddress';
import Link from 'next/link';
import {
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/20/solid';

type EntryKind = 'flight' | 'accommodation' | 'rental';
type EntryType = 'Flight' | 'Hotels and Accommodation' | 'Car Rental';

type UnifiedEntry = {
  id: number;
  kind: EntryKind;
  name: string;
  details: string;
  time: string;
  date: string;
  location: string;
};

// Raw backend shapes
type Flight = { id: number; carrier: string; flight_number: string; date: string; departing: boolean; departure_location?: string;arrival_location?: string; };
type Accommodation = { id: number; name: string; address: string; check_in: string; check_out: string };
type Rental = { id: number; type: string; company: string; pickup_date: string; return_date: string; pickup_location: string };

function toEntry(kind: EntryKind, raw: Flight | Accommodation | Rental): UnifiedEntry {
  if (kind === 'flight') {
    const f = raw as Flight;
    console.log("FLIGHT DATA:", f);
    const dt = new Date(f.date);
    return {
      id: f.id, kind,
      name: `${f.departing ? 'Departing' : 'Return'} — ${f.carrier}`,
      details: `Flight #${f.flight_number}`,
      time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: dt.toLocaleDateString(),
     location: f.arrival_location || f.departure_location || '—',
    };
  }
  if (kind === 'accommodation') {
    const a = raw as Accommodation;
    return {
      id: a.id, kind,
      name: a.name,
      details: a.address,
      time: new Date(a.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: `${new Date(a.check_in).toLocaleDateString()} – ${new Date(a.check_out).toLocaleDateString()}`,
      location: a.address,
    };
  }
  const r = raw as Rental;
  return {
    id: r.id, kind,
    name: r.type,
    details: r.company,
    time: new Date(r.pickup_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: `${new Date(r.pickup_date).toLocaleDateString()} – ${new Date(r.return_date).toLocaleDateString()}`,
    location: r.pickup_location,
  };
}

const EMPTY_FLIGHT = { carrier: '', flight_number: '', date: '', departing: true, departure_location: '', arrival_location: '' };
const EMPTY_ACCOMMODATION = { name: '', address: '', check_in: '', check_out: '' };
const EMPTY_RENTAL = { type: '', company: '', pickup_date: '', return_date: '', pickup_location: '' };

export default function FlightsAndAccommodationsPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const [tripName, setTripName] = useState('');
  const [tripDates, setTripDates] = useState<{ start: string; end: string } | null>(null);
  const [entries, setEntries] = useState<UnifiedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLeader, setIsLeader] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [entryType, setEntryType] = useState<EntryType>('Flight');
  const [flightForm, setFlightForm] = useState(EMPTY_FLIGHT);
  const [accommodationForm, setAccommodationForm] = useState(EMPTY_ACCOMMODATION);
  const [rentalForm, setRentalForm] = useState(EMPTY_RENTAL);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [editingEntry, setEditingEntry] = useState<UnifiedEntry | null>(null);
  const [editFlightForm, setEditFlightForm] = useState(EMPTY_FLIGHT);
  const [editAccommodationForm, setEditAccommodationForm] = useState(EMPTY_ACCOMMODATION);
  const [editRentalForm, setEditRentalForm] = useState(EMPTY_RENTAL);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  // Address validation state — add modal
  const [addAccAddressError, setAddAccAddressError] = useState(false);
  const [addRentalPickupError, setAddRentalPickupError] = useState(false);
  // Address validation state — edit modal
  const [editAccAddressError, setEditAccAddressError] = useState(false);
  const [editRentalPickupError, setEditRentalPickupError] = useState(false);
  // Date order errors — add modal
  const [addAccDateError, setAddAccDateError] = useState(false);
  const [addRentalDateError, setAddRentalDateError] = useState(false);
  // Date order errors — edit modal
  const [editAccDateError, setEditAccDateError] = useState(false);
  const [editRentalDateError, setEditRentalDateError] = useState(false);

  const [entryPendingDelete, setEntryPendingDelete] = useState<UnifiedEntry | null>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/flights/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/accommodations/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/rentals/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/`, { headers }),
    ])
      .then(async ([tripRes, flightsRes, accRes, rentalsRes, membersRes]) => {
        if (!tripRes.ok) throw new Error('Trip not found');
        const tripData = await tripRes.json();
        const flights: Flight[] = flightsRes.ok ? await flightsRes.json() : [];
        const accommodations: Accommodation[] = accRes.ok ? await accRes.json() : [];
        const rentals: Rental[] = rentalsRes.ok ? await rentalsRes.json() : [];

        const membersData = membersRes.ok ? await membersRes.json() : [];
        const token = localStorage.getItem('access_token');
        const payload = JSON.parse(atob(token!.split('.')[1]));
        const uid = payload.user_id;
        const me = membersData.find((m: { user_id: number; role: string }) => m.user_id === Number(uid));
        setIsLeader(me?.role === 'leader');

        setTripName(tripData.name);
        if (tripData.start_date && tripData.end_date) {
          setTripDates({
            start: new Date(tripData.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            end: new Date(tripData.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          });
        }
        setEntries([
          ...flights.map((f) => toEntry('flight', f)),
          ...accommodations.map((a) => toEntry('accommodation', a)),
          ...rentals.map((r) => toEntry('rental', r)),
        ]);
      })
      .catch(() => setError('Could not load data.'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId]);

  function handleClose() {
    setFlightForm(EMPTY_FLIGHT);
    setAccommodationForm(EMPTY_ACCOMMODATION);
    setRentalForm(EMPTY_RENTAL);
    setEntryType('Flight');
    setTypeOpen(false);
    setShowModal(false);
    setSubmitError('');
    setAddAccAddressError(false);
    setAddRentalPickupError(false);
    setAddAccDateError(false);
    setAddRentalDateError(false);
  }

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError('');
    try {
      let url = '';
      let body: Record<string, unknown> = {};
      let kind: EntryKind = 'flight';

      if (entryType === 'Flight') {
        if (!flightForm.carrier.trim() || !flightForm.flight_number.trim() || !flightForm.date) return;
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/flights/`;
        body = { carrier: flightForm.carrier, flight_number: flightForm.flight_number, date: flightForm.date, departing: flightForm.departing, departure_location: flightForm.departure_location, arrival_location: flightForm.arrival_location };
        kind = 'flight';
      } else if (entryType === 'Hotels and Accommodation') {
        if (!accommodationForm.name.trim() || !accommodationForm.check_in || !accommodationForm.check_out) return;
        if (addAccAddressError) { setSubmitError('Please enter a valid address.'); return; }
        if (new Date(accommodationForm.check_in) < new Date()) {
          setSubmitError("Check-in cannot be in the past.");
          return;
        }
        if (accommodationForm.check_in && accommodationForm.check_out && new Date(accommodationForm.check_out) <= new Date(accommodationForm.check_in)) {
          setAddAccDateError(true); return;
        }
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/accommodations/`;
        body = { name: accommodationForm.name, address: accommodationForm.address, check_in: accommodationForm.check_in, check_out: accommodationForm.check_out };
        kind = 'accommodation';
      } else {
        if (!rentalForm.type.trim() || !rentalForm.pickup_date || !rentalForm.return_date) return;
        if (addRentalPickupError) { setSubmitError('Please enter a valid pickup location.'); return; }
        if (rentalForm.pickup_date && rentalForm.return_date && new Date(rentalForm.return_date) <= new Date(rentalForm.pickup_date)) {
          setAddRentalDateError(true); return;
        }
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/rentals/`;
        body = { type: rentalForm.type, company: rentalForm.company, pickup_date: rentalForm.pickup_date, return_date: rentalForm.return_date, pickup_location: rentalForm.pickup_location };
        kind = 'rental';
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        const raw = typeof data === 'object' ? Object.values(data).flat().join(' ') : 'Failed to add entry.';
        const friendly = tripDates && (raw.includes('within trip dates') || raw.includes('check_in') || raw.includes('Pickup'))
          ? `Dates must be within the trip: ${tripDates.start} – ${tripDates.end}.`
          : raw;
        setSubmitError(friendly);
        return;
      }
      setEntries((prev) => [...prev, toEntry(kind, data)]);
      handleClose();
    } finally {
      setSubmitting(false);
    }
  }

  function openEdit(entry: UnifiedEntry) {
    setEditingEntry(entry);
    setEditError('');
    setEditAccAddressError(false);
    setEditRentalPickupError(false);
    setEditAccDateError(false);
    setEditRentalDateError(false);
  }

  async function confirmEdit() {
    if (!editingEntry) return;
    setEditSubmitting(true);
    setEditError('');
    try {
      let url = '';
      let body: Record<string, unknown> = {};

      if (editingEntry.kind === 'flight') {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/flights/${editingEntry.id}/`;
        body = { carrier: editFlightForm.carrier, flight_number: editFlightForm.flight_number, date: editFlightForm.date, departing: editFlightForm.departing };
      } else if (editingEntry.kind === 'accommodation') {
        if (editAccAddressError) { setEditError('Please enter a valid address.'); return; }
        if (editAccommodationForm.check_in && editAccommodationForm.check_out && new Date(editAccommodationForm.check_out) <= new Date(editAccommodationForm.check_in)) {
          setEditAccDateError(true); return;
        }
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/accommodations/${editingEntry.id}/`;
        body = { name: editAccommodationForm.name, address: editAccommodationForm.address, check_in: editAccommodationForm.check_in, check_out: editAccommodationForm.check_out };
      } else {
        if (editRentalPickupError) { setEditError('Please enter a valid pickup location.'); return; }
        if (editRentalForm.pickup_date && editRentalForm.return_date && new Date(editRentalForm.return_date) <= new Date(editRentalForm.pickup_date)) {
          setEditRentalDateError(true); return;
        }
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/rentals/${editingEntry.id}/`;
        body = { type: editRentalForm.type, company: editRentalForm.company, pickup_date: editRentalForm.pickup_date, return_date: editRentalForm.return_date, pickup_location: editRentalForm.pickup_location };
      }

      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        const raw = typeof data === 'object' ? Object.values(data).flat().join(' ') : 'Failed to update.';
        const friendly = tripDates && (raw.includes('within trip dates') || raw.includes('check_in') || raw.includes('Pickup'))
          ? `Dates must be within the trip: ${tripDates.start} – ${tripDates.end}.`
          : raw;
        setEditError(friendly);
        return;
      }
      setEntries((prev) => prev.map((e) => e.id === editingEntry.id && e.kind === editingEntry.kind ? toEntry(editingEntry.kind, data) : e));
      setEditingEntry(null);
    } finally {
      setEditSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!entryPendingDelete) return;
    const { id, kind } = entryPendingDelete;
    const urlMap: Record<EntryKind, string> = {
      flight: `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/flights/${id}/`,
      accommodation: `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/accommodations/${id}/`,
      rental: `${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/rentals/${id}/`,
    };
    const res = await fetch(urlMap[kind], { method: 'DELETE', headers });
    if (res.ok) {
      setEntries((prev) => prev.filter((e) => !(e.id === id && e.kind === kind)));
    }
    setEntryPendingDelete(null);
  }

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error) return <p className='text-slate-600'>{error}</p>;

  return (
    <div className='text-black'>
      <Link href={`/trips/${tripId}`} className='hover:underline'>
        <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
          {tripName}
        </h1>
      </Link>
      <h2 className='text-lg font-bold text-slate-800 mb-8'>Flights and Accommodations</h2>

      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
        <div className='flex items-center gap-3 border-b border-gray-100 pb-4 mb-2'>
          <span className='flex-1 text-sm text-slate-400'>Add Entry of Flight and Accommodations Details</span>
          {isLeader && (
            <button type='button' onClick={() => setShowModal(true)}
              className='rounded-lg border border-gray-200 px-4 py-1.5 text-sm text-slate-700 hover:bg-gray-50 transition'>
              Add
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <p className='text-sm text-slate-500 pt-4'>There are currently no flight and accommodations details.</p>
        ) : (
          <ul className='divide-y divide-gray-100'>
            {entries.map((entry) => (
              <li key={`${entry.kind}-${entry.id}`} className='grid grid-cols-[1fr_1fr_auto_1fr_1fr_auto] items-center gap-6 py-4'>
                <span className='text-sm text-slate-700'>{entry.name}</span>
                <span className='text-sm text-slate-500'>{entry.details}</span>
                <span className='flex items-center gap-1 text-sm text-slate-500'>
                  <ClockIcon className='h-4 w-4 shrink-0 text-slate-400' />
                  {entry.time}
                </span>
                <span className='text-sm text-slate-500'>{entry.date}</span>
                <span className='flex items-center gap-1 text-sm text-slate-500'>
                  <MapPinIcon className='h-4 w-4 shrink-0 text-slate-400' />
                  {entry.location || '—'}
                </span>
                {isLeader && (
                  <div className='flex items-center gap-2'>
                    <button type='button' onClick={() => openEdit(entry)}
                      className='text-slate-400 hover:text-slate-600 transition'>
                      <PencilIcon className='h-4 w-4' />
                    </button>
                    <button type='button' onClick={() => setEntryPendingDelete(entry)}
                      className='text-slate-400 hover:text-rose-500 transition'>
                      <TrashIcon className='h-4 w-4' />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Delete Confirmation */}
      {entryPendingDelete && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={() => setEntryPendingDelete(null)}>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl' onClick={(e) => e.stopPropagation()}>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {entryPendingDelete.name}?
              </h3>
              <button type='button' onClick={() => setEntryPendingDelete(null)}
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'>
                <XMarkIcon className='h-4 w-4' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>If you remove this entry you cannot undo changes.</p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button type='button' onClick={() => setEntryPendingDelete(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'>
                Cancel
              </button>
              <button type='button' onClick={confirmDelete}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingEntry && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={() => setEditingEntry(null)}>
          <div className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto' onClick={(e) => e.stopPropagation()}>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>Edit Entry</h3>
              <button type='button' onClick={() => setEditingEntry(null)}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'>
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            {editError && <p className='text-xs text-red-600 mb-3'>{editError}</p>}

            <div className='space-y-4'>
              {editingEntry.kind === 'flight' && (
                <FlightFields form={editFlightForm} onChange={setEditFlightForm} />
              )}
              {editingEntry.kind === 'accommodation' && (
                <AccommodationFields
                  form={editAccommodationForm}
                  onChange={(f) => { if (f.address !== editAccommodationForm.address) setEditAccAddressError(false); if (f.check_out !== editAccommodationForm.check_out) setEditAccDateError(false); setEditAccommodationForm(f); }}
                  addressError={editAccAddressError}
                  onAddressBlur={async () => { if (!editAccommodationForm.address.trim()) return; setEditAccAddressError(!(await validateAddress(editAccommodationForm.address))); }}
                  dateError={editAccDateError}
                />
              )}
              {editingEntry.kind === 'rental' && (
                <RentalFields
                  form={editRentalForm}
                  onChange={(f) => { if (f.pickup_location !== editRentalForm.pickup_location) setEditRentalPickupError(false); if (f.return_date !== editRentalForm.return_date) setEditRentalDateError(false); setEditRentalForm(f); }}
                  pickupError={editRentalPickupError}
                  onPickupBlur={async () => { if (!editRentalForm.pickup_location.trim()) return; setEditRentalPickupError(!(await validateAddress(editRentalForm.pickup_location))); }}
                  dateError={editRentalDateError}
                />
              )}
            </div>

            <div className='mt-6 flex items-center justify-end gap-2'>
              <button type='button' onClick={() => setEditingEntry(null)}
                className='rounded-lg bg-[#a07878] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#8f6868]'>
                Cancel
              </button>
              <button type='button' onClick={confirmEdit} disabled={editSubmitting}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2] disabled:opacity-50'>
                {editSubmitting ? 'Saving...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={handleClose}>
          <div className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto' onClick={(e) => e.stopPropagation()}>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>New Event Entry</h3>
              <button type='button' onClick={handleClose}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'>
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            {submitError && <p className='text-xs text-red-600 mb-3'>{submitError}</p>}

            <div className='space-y-4'>
              {/* Type dropdown */}
              <Field label='Flight and Accommodation Type'>
                <div className='relative'>
                  <button type='button' onClick={() => setTypeOpen((v) => !v)}
                    className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'>
                    {entryType}
                    <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform ${typeOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {typeOpen && (
                    <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10'>
                      {(['Flight', 'Hotels and Accommodation', 'Car Rental'] as EntryType[]).map((opt) => (
                        <button key={opt} type='button'
                          onClick={() => { setEntryType(opt); setTypeOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition ${entryType === opt ? 'bg-[#00c8b3] text-white' : 'text-slate-700 hover:bg-gray-50'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </Field>

              {entryType === 'Flight' && <FlightFields form={flightForm} onChange={setFlightForm} />}
              {entryType === 'Hotels and Accommodation' && (
                <AccommodationFields
                  form={accommodationForm}
                  onChange={(f) => { if (f.address !== accommodationForm.address) setAddAccAddressError(false); if (f.check_out !== accommodationForm.check_out) setAddAccDateError(false); setAccommodationForm(f); }}
                  addressError={addAccAddressError}
                  onAddressBlur={async () => { if (!accommodationForm.address.trim()) return; setAddAccAddressError(!(await validateAddress(accommodationForm.address))); }}
                  dateError={addAccDateError}
                />
              )}
              {entryType === 'Car Rental' && (
                <RentalFields
                  form={rentalForm}
                  onChange={(f) => { if (f.pickup_location !== rentalForm.pickup_location) setAddRentalPickupError(false); if (f.return_date !== rentalForm.return_date) setAddRentalDateError(false); setRentalForm(f); }}
                  pickupError={addRentalPickupError}
                  onPickupBlur={async () => { if (!rentalForm.pickup_location.trim()) return; setAddRentalPickupError(!(await validateAddress(rentalForm.pickup_location))); }}
                  dateError={addRentalDateError}
                />
              )}
            </div>

            <div className='mt-6 flex items-center justify-end gap-2'>
              <button type='button' onClick={handleClose}
                className='rounded-lg bg-[#a07878] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#8f6868]'>
                Cancel
              </button>
              <button type='button' onClick={handleSubmit} disabled={submitting}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2] disabled:opacity-50'>
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-forms

function FlightFields({ form, onChange }: { form: typeof EMPTY_FLIGHT; onChange: (f: typeof EMPTY_FLIGHT) => void }) {
  return (
    <>
      <Field label='Airline / Carrier'>
        <input type='text' value={form.carrier} onChange={(e) => onChange({ ...form, carrier: e.target.value })} placeholder='e.g. Air Canada' className={inputCls} />
      </Field>
      <Field label='Flight Number (max 6 chars)'>
        <input type='text' value={form.flight_number} maxLength={6} onChange={(e) => onChange({ ...form, flight_number: e.target.value })} placeholder='e.g. AC567' className={inputCls} />
      </Field>
      <Field label='Departure Location'>
        <input
          type='text'
          value={form.departure_location}
          onChange={(e) => onChange({ ...form, departure_location: e.target.value })}
          placeholder='e.g. Calgary'
          className={inputCls}
        />
      </Field>

      <Field label='Arrival Location'>
        <input
          type='text'
          value={form.arrival_location}
          onChange={(e) => onChange({ ...form, arrival_location: e.target.value })}
          placeholder='e.g. Paris'
          className={inputCls}
        />
      </Field>
      <Field label='Date & Time'>
        <input type='datetime-local' value={form.date} onChange={(e) => onChange({ ...form, date: e.target.value })} className={inputCls} />
      </Field>
      <Field label='Direction'>
        <div className='flex gap-4'>
          {[{ label: 'Departing', value: true }, { label: 'Return', value: false }].map((opt) => (
            <label key={opt.label} className='flex items-center gap-2 text-sm text-slate-700 cursor-pointer'>
              <input type='radio' name='departing' checked={form.departing === opt.value}
                onChange={() => onChange({ ...form, departing: opt.value })} className='accent-[#00c8b3]' />
              {opt.label}
            </label>
          ))}
        </div>
      </Field>
    </>
  );
}

function AccommodationFields({ form, onChange, addressError, onAddressBlur, dateError }: { form: typeof EMPTY_ACCOMMODATION; onChange: (f: typeof EMPTY_ACCOMMODATION) => void; addressError?: boolean; onAddressBlur?: () => void; dateError?: boolean }) {
  return (
    <>
      <Field label='Accommodation Name'>
        <input type='text' value={form.name} onChange={(e) => onChange({ ...form, name: e.target.value })} placeholder='e.g. Marriott Hotel' className={inputCls} />
      </Field>
      <Field label='Address' error={addressError ? 'Address not found. Try a more specific search.' : undefined}>
        <input type='text' value={form.address} onChange={(e) => onChange({ ...form, address: e.target.value })} onBlur={onAddressBlur} placeholder='Enter address' className={addressError ? inputErrorCls : inputCls} />
      </Field>
      <Field label='Check-in'>
        <input type='datetime-local' value={form.check_in} onChange={(e) => onChange({ ...form, check_in: e.target.value })} className={inputCls} />
      </Field>
      <Field label='Check-out' error={dateError ? 'Check-out must be after check-in.' : undefined}>
        <input type='datetime-local' value={form.check_out} onChange={(e) => onChange({ ...form, check_out: e.target.value })} className={dateError ? inputErrorCls : inputCls} />
      </Field>
    </>
  );
}

function RentalFields({ form, onChange, pickupError, onPickupBlur, dateError }: { form: typeof EMPTY_RENTAL; onChange: (f: typeof EMPTY_RENTAL) => void; pickupError?: boolean; onPickupBlur?: () => void; dateError?: boolean }) {
  return (
    <>
      <Field label='Vehicle Type'>
        <input type='text' value={form.type} onChange={(e) => onChange({ ...form, type: e.target.value })} placeholder='e.g. 2026 Jeep 5 Seater' className={inputCls} />
      </Field>
      <Field label='Company'>
        <input type='text' value={form.company} onChange={(e) => onChange({ ...form, company: e.target.value })} placeholder='e.g. Budget' className={inputCls} />
      </Field>
      <Field label='Pick-up Date & Time'>
        <input type='datetime-local' value={form.pickup_date} onChange={(e) => onChange({ ...form, pickup_date: e.target.value })} className={inputCls} />
      </Field>
      <Field label='Return Date & Time' error={dateError ? 'Return date must be after pick-up date.' : undefined}>
        <input type='datetime-local' value={form.return_date} onChange={(e) => onChange({ ...form, return_date: e.target.value })} className={dateError ? inputErrorCls : inputCls} />
      </Field>
      <Field label='Pick-up Location' error={pickupError ? 'Location not found. Try a more specific search.' : undefined}>
        <input type='text' value={form.pickup_location} onChange={(e) => onChange({ ...form, pickup_location: e.target.value })} onBlur={onPickupBlur} placeholder='Enter pick-up location' className={pickupError ? inputErrorCls : inputCls} />
      </Field>
    </>
  );
}

const inputCls = 'w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]';
const inputErrorCls = 'w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none border border-red-400 focus:ring-2 focus:ring-red-200';

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className='block text-sm font-medium text-slate-800 mb-1'>{label}</label>
      {children}
      {error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
    </div>
  );
}
