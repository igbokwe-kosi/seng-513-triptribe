'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/20/solid';

type EntryType = 'Flight' | 'Hotels and Accommodation' | 'Car Rental';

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

const EMPTY_FLIGHT = {
  flightName: '',
  flightCode: '',
  date: '',
  departureTime: '',
  airport: '',
  additionalDetails: '',
};

const EMPTY_ACCOMMODATION = {
  name: '',
  location: '',
  startDate: '',
  endDate: '',
  checkInTime: '',
  checkOutTime: '',
  additionalDetails: '',
};

const EMPTY_CAR = {
  carType: '',
  startDate: '',
  endDate: '',
  pickUpTime: '',
  pickUpLocation: '',
  additionalDetails: '',
};

export default function FlightsAndAccommodationsPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  const [entries, setEntries] = useState<Entry[]>(MOCK_ENTRIES[tripId] ?? []);
  const [showModal, setShowModal] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [entryType, setEntryType] = useState<EntryType>('Flight');

  const [flightForm, setFlightForm] = useState(EMPTY_FLIGHT);
  const [accommodationForm, setAccommodationForm] = useState(EMPTY_ACCOMMODATION);
  const [carForm, setCarForm] = useState(EMPTY_CAR);

  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [editForm, setEditForm] = useState({ name: '', details: '', time: '', date: '', location: '' });
  const [entryPendingDelete, setEntryPendingDelete] = useState<Entry | null>(null);

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  function handleSubmit() {
    let entry: Omit<Entry, 'id'> | null = null;

    if (entryType === 'Flight') {
      if (!flightForm.flightName.trim()) return;
      entry = {
        name: flightForm.flightName,
        details: flightForm.flightCode,
        time: flightForm.departureTime,
        date: flightForm.date,
        location: flightForm.airport,
      };
    } else if (entryType === 'Hotels and Accommodation') {
      if (!accommodationForm.name.trim()) return;
      const dateRange =
        accommodationForm.startDate && accommodationForm.endDate
          ? `${accommodationForm.startDate} - ${accommodationForm.endDate}`
          : accommodationForm.startDate || accommodationForm.endDate;
      entry = {
        name: accommodationForm.name,
        details: accommodationForm.additionalDetails,
        time: accommodationForm.checkInTime,
        date: dateRange,
        location: accommodationForm.location,
      };
    } else {
      if (!carForm.carType.trim()) return;
      const dateRange =
        carForm.startDate && carForm.endDate
          ? `${carForm.startDate} - ${carForm.endDate}`
          : carForm.startDate || carForm.endDate;
      entry = {
        name: 'Car Rental',
        details: carForm.carType,
        time: carForm.pickUpTime,
        date: dateRange,
        location: carForm.pickUpLocation,
      };
    }

    if (!entry) return;
    setEntries((prev) => [...prev, { id: crypto.randomUUID(), ...entry! }]);
    handleClose();
  }

  function handleClose() {
    setFlightForm(EMPTY_FLIGHT);
    setAccommodationForm(EMPTY_ACCOMMODATION);
    setCarForm(EMPTY_CAR);
    setEntryType('Flight');
    setTypeOpen(false);
    setShowModal(false);
  }

  function confirmDelete() {
    if (!entryPendingDelete) return;
    setEntries((prev) => prev.filter((e) => e.id !== entryPendingDelete.id));
    setEntryPendingDelete(null);
  }

  function openEdit(entry: Entry) {
    setEditingEntry(entry);
    setEditForm({
      name: entry.name,
      details: entry.details,
      time: entry.time,
      date: entry.date,
      location: entry.location,
    });
  }

  function confirmEdit() {
    if (!editingEntry || !editForm.name.trim()) return;
    setEntries((prev) =>
      prev.map((e) => (e.id === editingEntry.id ? { ...e, ...editForm } : e)),
    );
    setEditingEntry(null);
  }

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
            onClick={() => setShowModal(true)}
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
                    onClick={() => openEdit(entry)}
                    className='text-slate-400 hover:text-slate-600 transition'
                  >
                    <PencilIcon className='h-4 w-4' />
                  </button>
                  <button
                    type='button'
                    onClick={() => setEntryPendingDelete(entry)}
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

      {/* Delete Confirmation */}
      {entryPendingDelete ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setEntryPendingDelete(null)}
        >
          <div
            className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {entryPendingDelete.name}?
              </h3>
              <button
                type='button'
                onClick={() => setEntryPendingDelete(null)}
                aria-label='Close'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>
              If you remove this entry you cannot undo changes.
            </p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setEntryPendingDelete(null)}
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

      {/* Edit Modal */}
      {editingEntry ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setEditingEntry(null)}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>Edit Entry</h3>
              <button
                type='button'
                onClick={() => setEditingEntry(null)}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'
              >
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            <div className='space-y-4'>
              <Field label='Name'>
                <input
                  type='text'
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder='Enter name'
                  className={inputCls}
                />
              </Field>
              <Field label='Details'>
                <input
                  type='text'
                  value={editForm.details}
                  onChange={(e) => setEditForm({ ...editForm, details: e.target.value })}
                  placeholder='Enter details'
                  className={inputCls}
                />
              </Field>
              <Field label='Time'>
                <input
                  type='text'
                  value={editForm.time}
                  onChange={(e) => setEditForm({ ...editForm, time: e.target.value })}
                  placeholder='Enter time'
                  className={inputCls}
                />
              </Field>
              <Field label='Date'>
                <input
                  type='text'
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  placeholder='Enter date'
                  className={inputCls}
                />
              </Field>
              <Field label='Location'>
                <input
                  type='text'
                  value={editForm.location}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  placeholder='Enter location'
                  className={inputCls}
                />
              </Field>
            </div>

            <div className='mt-6 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setEditingEntry(null)}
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

      {/* Add Modal */}
      {showModal ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={handleClose}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>
                New Event Entry
              </h3>
              <button
                type='button'
                onClick={handleClose}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'
              >
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            <div className='space-y-4'>
              {/* Type dropdown */}
              <Field label='Flight and Accommodation Type'>
                <div className='relative'>
                  <button
                    type='button'
                    onClick={() => setTypeOpen((v) => !v)}
                    className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  >
                    {entryType}
                    <ChevronDownIcon
                      className={`h-4 w-4 text-slate-500 transition-transform ${typeOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {typeOpen && (
                    <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10'>
                      {(['Flight', 'Hotels and Accommodation', 'Car Rental'] as EntryType[]).map(
                        (opt) => (
                          <button
                            key={opt}
                            type='button'
                            onClick={() => {
                              setEntryType(opt);
                              setTypeOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm transition ${
                              entryType === opt
                                ? 'bg-[#00c8b3] text-white'
                                : 'text-slate-700 hover:bg-gray-50'
                            }`}
                          >
                            {opt}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </Field>

              {/* Flight fields */}
              {entryType === 'Flight' && (
                <>
                  <Field label='Flight Name'>
                    <input
                      type='text'
                      value={flightForm.flightName}
                      onChange={(e) =>
                        setFlightForm({ ...flightForm, flightName: e.target.value })
                      }
                      placeholder='e.g. Departing Flight'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Flight Code'>
                    <input
                      type='text'
                      value={flightForm.flightCode}
                      onChange={(e) =>
                        setFlightForm({ ...flightForm, flightCode: e.target.value })
                      }
                      placeholder='e.g. AC:567'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Flight Date'>
                    <input
                      type='text'
                      value={flightForm.date}
                      onChange={(e) =>
                        setFlightForm({ ...flightForm, date: e.target.value })
                      }
                      placeholder='Enter Date'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Departure Time'>
                    <input
                      type='text'
                      value={flightForm.departureTime}
                      onChange={(e) =>
                        setFlightForm({ ...flightForm, departureTime: e.target.value })
                      }
                      placeholder='Enter Time'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Airport'>
                    <input
                      type='text'
                      value={flightForm.airport}
                      onChange={(e) =>
                        setFlightForm({ ...flightForm, airport: e.target.value })
                      }
                      placeholder='Enter Airport'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Additional Details'>
                    <input
                      type='text'
                      value={flightForm.additionalDetails}
                      onChange={(e) =>
                        setFlightForm({ ...flightForm, additionalDetails: e.target.value })
                      }
                      placeholder='Enter Event Details'
                      className={inputCls}
                    />
                  </Field>
                </>
              )}

              {/* Accommodation fields */}
              {entryType === 'Hotels and Accommodation' && (
                <>
                  <Field label='Accommodation Name'>
                    <input
                      type='text'
                      value={accommodationForm.name}
                      onChange={(e) =>
                        setAccommodationForm({ ...accommodationForm, name: e.target.value })
                      }
                      placeholder='Enter Accommodation Name'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Accommodation Location'>
                    <input
                      type='text'
                      value={accommodationForm.location}
                      onChange={(e) =>
                        setAccommodationForm({ ...accommodationForm, location: e.target.value })
                      }
                      placeholder='Enter Location'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Accommodation Date'>
                    <div className='space-y-2'>
                      <input
                        type='text'
                        value={accommodationForm.startDate}
                        onChange={(e) =>
                          setAccommodationForm({ ...accommodationForm, startDate: e.target.value })
                        }
                        placeholder='Enter Event Start Date'
                        className={inputCls}
                      />
                      <input
                        type='text'
                        value={accommodationForm.endDate}
                        onChange={(e) =>
                          setAccommodationForm({ ...accommodationForm, endDate: e.target.value })
                        }
                        placeholder='Enter Event End Date'
                        className={inputCls}
                      />
                    </div>
                  </Field>
                  <Field label='Accommodation Time'>
                    <div className='space-y-2'>
                      <input
                        type='text'
                        value={accommodationForm.checkInTime}
                        onChange={(e) =>
                          setAccommodationForm({ ...accommodationForm, checkInTime: e.target.value })
                        }
                        placeholder='Enter Check-in Time'
                        className={inputCls}
                      />
                      <input
                        type='text'
                        value={accommodationForm.checkOutTime}
                        onChange={(e) =>
                          setAccommodationForm({ ...accommodationForm, checkOutTime: e.target.value })
                        }
                        placeholder='Enter Check-out Time'
                        className={inputCls}
                      />
                    </div>
                  </Field>
                  <Field label='Additional Details'>
                    <input
                      type='text'
                      value={accommodationForm.additionalDetails}
                      onChange={(e) =>
                        setAccommodationForm({ ...accommodationForm, additionalDetails: e.target.value })
                      }
                      placeholder='Enter Event Details'
                      className={inputCls}
                    />
                  </Field>
                </>
              )}

              {/* Car rental fields */}
              {entryType === 'Car Rental' && (
                <>
                  <Field label='Vehicle Details'>
                    <input
                      type='text'
                      value={carForm.carType}
                      onChange={(e) =>
                        setCarForm({ ...carForm, carType: e.target.value })
                      }
                      placeholder='e.g. 2026 Jeep 5 Seater'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Rental Date'>
                    <div className='space-y-2'>
                      <input
                        type='text'
                        value={carForm.startDate}
                        onChange={(e) =>
                          setCarForm({ ...carForm, startDate: e.target.value })
                        }
                        placeholder='Enter Start Date'
                        className={inputCls}
                      />
                      <input
                        type='text'
                        value={carForm.endDate}
                        onChange={(e) =>
                          setCarForm({ ...carForm, endDate: e.target.value })
                        }
                        placeholder='Enter End Date'
                        className={inputCls}
                      />
                    </div>
                  </Field>
                  <Field label='Pick-up Time'>
                    <input
                      type='text'
                      value={carForm.pickUpTime}
                      onChange={(e) =>
                        setCarForm({ ...carForm, pickUpTime: e.target.value })
                      }
                      placeholder='Enter Pick-up Time'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Pick-up Location'>
                    <input
                      type='text'
                      value={carForm.pickUpLocation}
                      onChange={(e) =>
                        setCarForm({ ...carForm, pickUpLocation: e.target.value })
                      }
                      placeholder='Enter Pick-up Location'
                      className={inputCls}
                    />
                  </Field>
                  <Field label='Additional Details'>
                    <input
                      type='text'
                      value={carForm.additionalDetails}
                      onChange={(e) =>
                        setCarForm({ ...carForm, additionalDetails: e.target.value })
                      }
                      placeholder='Enter Event Details'
                      className={inputCls}
                    />
                  </Field>
                </>
              )}
            </div>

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

const inputCls =
  'w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]';

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className='block text-sm font-medium text-slate-800 mb-1'>
        {label}
      </label>
      {children}
    </div>
  );
}
