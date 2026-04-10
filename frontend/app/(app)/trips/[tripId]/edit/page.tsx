'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { uploadFile } from '@/lib/uploadFile';
import { validateAddress } from '@/lib/validateAddress';
import { ArrowUpCircleIcon } from '@heroicons/react/24/outline';

const BACKGROUNDS = [
  { label: 'City Escape', value: 'city_escape' },
  { label: 'Tropical Getaway', value: 'tropical_getaway' },
  { label: 'Nature & Adventure', value: 'nature_adventure' },
  { label: 'None', value: 'none' },
];

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-200';
const labelClass = 'block text-xs font-medium text-slate-600 mb-1';

export default function EditTripPage() {
  const router = useRouter();
  const { tripId } = useParams<{ tripId: string }>();

  const [loading, setLoading] = useState(true);
  const [tripName, setTripName] = useState('');
  const [isLeader, setIsLeader] = useState(false);
  const [form, setForm] = useState({
    name: '',
    location: '',
    start_date: '',
    end_date: '',
    background: 'none',
    photo: '',
  });

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [locationInvalid, setLocationInvalid] = useState(false);
  const [locationValidating, setLocationValidating] = useState(false);
  const [endBeforeStartError, setEndBeforeStartError] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const headers = { Authorization: `Bearer ${token}` };

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, { headers });
        if (!res.ok) throw new Error('Failed to fetch trip');
        const data = await res.json();

        setTripName(data.name);
        setForm({
          name: data.name,
          location: data.location,
          start_date: data.start_date ? data.start_date.slice(0, 10) : '',
          end_date: data.end_date ? data.end_date.slice(0, 10) : '',
          background: data.background ?? 'none',
          photo: data.photo ?? '',
        });
        if (data.photo) setPhotoPreview(data.photo);

        const membersRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/`, { headers });
        if (membersRes.ok) {
          const membersData = await membersRes.json();
          const payload = JSON.parse(atob(token!.split('.')[1]));
          const currentUserId = Number(payload.user_id);
          const me = membersData.find((m: any) => m.user_id === currentUserId);
          setIsLeader(me?.role === 'leader');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  const handleDelete = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (!res.ok) throw new Error('Failed to delete trip');
      setShowDeleteModal(false);
      router.push('/trips');
    } catch (err) {
      console.error(err);
      setSubmitError('Failed to delete trip. Please try again.');
    }
  };

  const handleSubmit = async () => {
    if (locationInvalid) return;
    const endBeforeErr = !!form.start_date && !!form.end_date && form.end_date < form.start_date;
    setEndBeforeStartError(endBeforeErr);
    if (endBeforeErr) return;
    setSubmitError('');
    try {
      let photoUrl = form.photo ?? '';
      if (photoFile) {
        photoUrl = await uploadFile('trip-photos', photoFile);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          name: form.name,
          location: form.location,
          start_date: `${form.start_date}T12:00:00Z`,
          end_date: `${form.end_date}T12:00:00Z`,
          background: form.background,
          photo: photoUrl,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error || json.detail || 'Failed to update trip. Please check your inputs.');
        return;
      }

      router.push(`/trips/${tripId}`);
    } catch (err) {
      console.error(err);
      setSubmitError('Something went wrong. Please try again.');
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  if (loading) return <p className='p-8 text-slate-500'>Loading trip...</p>;

  return (
    <main className='max-w-2xl mx-auto py-10 px-4'>
      <h1 className='font-[Ibarra_Real_Nova,serif] text-4xl font-bold text-slate-900 mb-1'>
        Edit Trip
      </h1>
      <p className='text-slate-500 text-sm mb-8'>{tripName}</p>

      <div className='bg-[#f0faf9] rounded-2xl shadow-md p-8 space-y-5'>

        <div>
          <label className={labelClass}>Trip Name</label>
          <input
            type='text'
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
            placeholder='Enter trip name'
          />
        </div>

        <div>
          <label className={labelClass}>Trip Location</label>
          <input
            type='text'
            value={form.location}
            onChange={(e) => {
              setForm({ ...form, location: e.target.value });
              if (locationInvalid) setLocationInvalid(false);
            }}
            onBlur={async () => {
              if (!form.location.trim()) return;
              setLocationValidating(true);
              const valid = await validateAddress(form.location.trim());
              setLocationValidating(false);
              setLocationInvalid(!valid);
            }}
            className={locationInvalid ? 'w-full rounded-xl border border-red-500 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' : inputClass}
            placeholder='Enter location'
          />
          {locationValidating && <p className='mt-1 text-xs text-slate-400'>Checking location…</p>}
          {locationInvalid && <p className='mt-1 text-xs text-red-500'>Location not found. Try a more specific name.</p>}
        </div>

        <div>
          <label className={labelClass}>Trip Start Date</label>
          <input
            type='date'
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Trip End Date</label>
          <input
            type='date'
            value={form.end_date}
            onChange={(e) => { setForm({ ...form, end_date: e.target.value }); setEndBeforeStartError(false); }}
            onBlur={() => {
              if (form.end_date && form.start_date) setEndBeforeStartError(form.end_date < form.start_date);
            }}
            className={endBeforeStartError ? 'w-full rounded-xl border border-red-500 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' : inputClass}
          />
          {endBeforeStartError && <p className='mt-1 text-xs text-red-500'>End date must be after the start date.</p>}
        </div>

        <div>
          <label className={labelClass}>Upload Trip Display Photo</label>
          {photoPreview ? (
            <div className='rounded-2xl border-4 border-[#00C7BE] bg-[#00C7BE] shadow-md p-3'>
              <img
                src={photoPreview}
                alt='Trip photo preview'
                className='w-full h-48 object-cover rounded-xl'
              />
              <button
                type='button'
                onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                className='mt-2 text-xs text-white/80 underline hover:text-white transition'
              >
                Remove photo
              </button>
            </div>
          ) : (
            <div
              onDrop={handleFileDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl py-12 shadow-md transition ${
                isDragging ? 'bg-[#02ADA6]' : 'bg-[#00C7BE]'
              }`}
            >
              <label className='flex items-center gap-2 rounded-full bg-[#02ADA6] px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#009990] transition cursor-pointer'>
                <ArrowUpCircleIcon className='h-5 w-5' />
                Select a file
                <input
                  type='file'
                  accept='image/jpeg,image/png,image/webp'
                  className='hidden'
                  onChange={handleFileChange}
                />
              </label>
              <p className='text-sm text-white/70'>or</p>
              <p className='text-sm text-white'>Drag and drop a file here</p>
            </div>
          )}
        </div>

        <div>
          <label className={labelClass}>Trip Page Background</label>
          <select
            value={form.background}
            onChange={(e) => setForm({ ...form, background: e.target.value })}
            className={inputClass}
          >
            {BACKGROUNDS.map((bg) => (
              <option key={bg.value} value={bg.value}>{bg.label}</option>
            ))}
          </select>
        </div>

        {submitError && <p className='text-red-500 text-sm'>{submitError}</p>}

        <div className='flex items-center justify-between pt-2'>
          <button
            type='button'
            onClick={() => router.back()}
            className='rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition'
          >
            Cancel
          </button>
          <button
            type='button'
            onClick={handleSubmit}
            className='rounded-xl bg-[#00c8b3] px-6 py-2.5 text-sm font-semibold text-slate-900 hover:bg-[#33d3c2] transition'
          >
            Submit
          </button>
        </div>

        {isLeader && (
          <button
            type='button'
            onClick={() => setShowDeleteModal(true)}
            className='rounded-xl bg-red-100 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-200 transition'
          >
            Delete Trip
          </button>
        )}
      </div>
      {showDeleteModal && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6 w-[90%] max-w-sm shadow-lg">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">
            Delete Trip
          </h2>
          <p className="text-sm text-slate-600 mb-4">
            Are you sure you want to delete this trip? This cannot be undone.
          </p>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="px-4 py-2 text-sm rounded-xl border border-slate-300 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              onClick={handleDelete}
              className="px-4 py-2 text-sm rounded-xl bg-red-500 text-white hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    )}
    </main>
  );
}