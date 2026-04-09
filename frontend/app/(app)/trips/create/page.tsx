'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { uploadFile } from '@/lib/uploadFile';
import { validateAddress } from '@/lib/validateAddress';
import {
  ArrowUpCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/20/solid';

const BACKGROUNDS = [
  'City Escape',
  'Tropical Getaway',
  'Nature & Adventure',
  'None',
];

const BACKGROUND_KEY: Record<string, string> = {
  'City Escape': 'city_escape',
  'Tropical Getaway': 'tropical_getaway',
  'Nature & Adventure': 'nature_adventure',
  None: 'none',
};

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-4 text-md text-slate-900 outline-none placeholder:text-slate-700 focus:border-teal-500 focus:ring-2 focus:ring-teal-200';
const inputErrorClass =
  'w-full rounded-xl border border-red-500 bg-white px-4 py-4 text-md text-slate-900 outline-none placeholder:text-slate-700 focus:border-red-500 focus:ring-2 focus:ring-red-200 pr-9';
const labelClass = 'block text-xs font-medium text-slate-700 mb-1';

export default function CreateTripPage() {
  const router = useRouter();
  const [tripName, setTripName] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [viewerSearch, setViewerSearch] = useState('');
  const [groupSearch, setGroupSearch] = useState('');
  const [membersOpen, setMembersOpen] = useState(false);
  const [viewersOpen, setViewersOpen] = useState(false);
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [selectedViewers, setSelectedViewers] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [tripNameError, setTripNameError] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const [locationInvalid, setLocationInvalid] = useState(false);
  const [locationValidating, setLocationValidating] = useState(false);
  const [startDateError, setStartDateError] = useState(false);
  const [startDatePastError, setStartDatePastError] = useState(false);
  const [endDateError, setEndDateError] = useState(false);
  const [endBeforeStartError, setEndBeforeStartError] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [background, setBackground] = useState('City Escape');
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [userFriends, setUserFriends] = useState<
    { id: string; username: string; name?: string }[]
  >([]);
  const [userGroups, setUserGroups] = useState<{ id: string; name: string }[]>(
    [],
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const membersRef = useRef<HTMLDivElement>(null);
  const viewersRef = useRef<HTMLDivElement>(null);
  const groupsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (membersRef.current && !membersRef.current.contains(e.target as Node))
        setMembersOpen(false);
      if (viewersRef.current && !viewersRef.current.contains(e.target as Node))
        setViewersOpen(false);
      if (groupsRef.current && !groupsRef.current.contains(e.target as Node))
        setGroupsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredMembers = userFriends.filter(
    (f) =>
      !selectedViewers.includes(f.id) &&
      (f.name || f.username).toLowerCase().includes(memberSearch.toLowerCase()),
  );

  const filteredViewers = userFriends.filter(
    (f) =>
      !selectedMembers.includes(f.id) &&
      (f.name || f.username).toLowerCase().includes(viewerSearch.toLowerCase()),
  );

  const filteredGroups = userGroups.filter((g) =>
    g.name.toLowerCase().includes(groupSearch.toLowerCase()),
  );

  const toggleMember = (id: string) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    );
  };

  const toggleViewer = (id: string) => {
    setSelectedViewers((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    );
  };

  const toggleGroup = (id: string) => {
    setSelectedGroups((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      setPhotoLoadError(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      setPhotoLoadError(false);
    }
  };

  const handleSubmit = async () => {
    const nameErr = !tripName.trim();
    const locErr = !location.trim();
    const startErr = !startDate;
    const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
    const startPastErr = !!startDate && startDate < todayStr;
    const endErr = !endDate;
    const endBeforeErr =
      !!startDate && !!endDate && new Date(endDate) < new Date(startDate);
    setTripNameError(nameErr);
    setLocationError(locErr);
    setStartDateError(startErr);
    setStartDatePastError(startPastErr);
    setEndDateError(endErr);
    setEndBeforeStartError(endBeforeErr);
    if (nameErr || locErr || startErr || startPastErr || endErr || endBeforeErr)
      return;

    setSubmitting(true);
    setSubmitError('');

    try {
      let photoUrl = '';
      if (photoFile) {
        photoUrl = await uploadFile('trip-photos', photoFile);
      }

      const members = [
        ...selectedMembers.map((id) => ({
          user_id: parseInt(id),
          role: 'member',
        })),
        ...selectedViewers.map((id) => ({
          user_id: parseInt(id),
          role: 'viewer',
        })),
      ];

      const res = await fetch('http://localhost:8000/api/trips/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          name: tripName.trim(),
          location: location.trim(),
          start_date: `${startDate}T12:00:00Z`,
          end_date: `${endDate}T12:00:00Z`,
          background: BACKGROUND_KEY[background] ?? 'none',
          photo: photoUrl,
          members: members,
          group_ids: selectedGroups.map((id) => parseInt(id)),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(
          typeof data === 'object'
            ? Object.values(data).flat().join(' ')
            : 'Failed to create trip.',
        );
        return;
      }
      router.push(`/trips/${data.id}`);
    } catch {
      setSubmitError('Could not connect to server.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const groupRes = await fetch('http://localhost:8000/api/groups/', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        });
        if (groupRes.ok) {
          const groupsData = await groupRes.json();
          setUserGroups(groupsData);
        }

        const friendsRes = await fetch(
          'http://localhost:8000/api/users/friends/',
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('access_token')}`,
            },
          },
        );
        if (friendsRes.ok) {
          const friendsData = await friendsRes.json();
          setUserFriends(friendsData);
        }
      } catch (err) {
        console.error('Failed to fetch user groups/friends', err);
      }
    };
    fetchUserData();
  }, []);

  return (
    <main>
      <h1 className='font-[Ibarra_Real_Nova,serif] text-5xl font-bold tracking-[-0.075em] text-slate-900'>
        Create a New Trip
      </h1>
      <p className='text-slate-700 text-md mb-8'>
        Ready to start a new adventure
      </p>

      <div className='max-w-3xl mx-auto bg-[#f5fefd] rounded-2xl shadow-md p-8 space-y-5'>
        <div>
          <label className={labelClass}>Trip Name</label>
          <div className='relative'>
            <input
              type='text'
              placeholder='Enter Trip Name'
              value={tripName}
              onChange={(e) => {
                setTripName(e.target.value);
                if (tripNameError) setTripNameError(false);
              }}
              onBlur={() => setTripNameError(!tripName.trim())}
              className={tripNameError ? inputErrorClass : inputClass}
            />
            {tripNameError && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
          </div>
          {tripNameError && (
            <p className='mt-1 text-xs text-red-500'>
              Error please enter a trip name
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Trip Location</label>
          <div className='relative'>
            <input
              type='text'
              placeholder='Enter Location'
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (locationError) setLocationError(false);
                if (locationInvalid) setLocationInvalid(false);
              }}
              onBlur={async () => {
                if (!location.trim()) {
                  setLocationError(true);
                  return;
                }
                setLocationValidating(true);
                const valid = await validateAddress(location.trim());
                setLocationValidating(false);
                setLocationInvalid(!valid);
              }}
              className={
                locationError || locationInvalid ? inputErrorClass : inputClass
              }
            />
            {(locationError || locationInvalid) && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
          </div>
          {locationValidating && (
            <p className='mt-1 text-xs text-slate-400'>Checking location…</p>
          )}
          {locationError && (
            <p className='mt-1 text-xs text-red-500'>
              Error please enter a trip location
            </p>
          )}
          {locationInvalid && !locationError && (
            <p className='mt-1 text-xs text-red-500'>
              Location not found. Try a more specific name.
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Trip Start Date</label>
          <div className='relative'>
            <input
              type='date'
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setStartDateError(false);
                setStartDatePastError(false);
                setEndBeforeStartError(false);
              }}
              onBlur={() => {
                setStartDateError(!startDate);
                if (startDate) {
                  const todayStr = new Date().toLocaleDateString('en-CA');
                  setStartDatePastError(startDate < todayStr);
                }
              }}
              className={
                startDateError || startDatePastError
                  ? inputErrorClass
                  : inputClass
              }
            />
            {(startDateError || startDatePastError) && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
          </div>
          {startDateError && (
            <p className='mt-1 text-xs text-red-500'>
              Please enter a start date.
            </p>
          )}
          {startDatePastError && (
            <p className='mt-1 text-xs text-red-500'>
              Start date cannot be in the past.
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Trip End Date</label>
          <div className='relative'>
            <input
              type='date'
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setEndDateError(false);
                setEndBeforeStartError(false);
              }}
              onBlur={() => {
                setEndDateError(!endDate);
                if (endDate && startDate)
                  setEndBeforeStartError(
                    new Date(endDate) < new Date(startDate),
                  );
              }}
              className={
                endDateError || endBeforeStartError
                  ? inputErrorClass
                  : inputClass
              }
            />
            {(endDateError || endBeforeStartError) && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
          </div>
          {endDateError && (
            <p className='mt-1 text-xs text-red-500'>
              Please enter an end date.
            </p>
          )}
          {endBeforeStartError && (
            <p className='mt-1 text-xs text-red-500'>
              End date must be after the start date.
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>Add Friends as Members</label>
          <div className='relative' ref={membersRef}>
            <div
              className='flex flex-wrap gap-2 min-h-13 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-200 cursor-text'
              onClick={() => setMembersOpen(true)}
            >
              {selectedMembers.map((id) => {
                const friend = userFriends.find((f) => f.id === id);
                if (!friend) return null;
                return (
                  <span
                    key={id}
                    className='inline-flex items-center gap-1.5 rounded-full bg-[#00C7BE] px-3 py-1 text-sm font-medium text-white'
                  >
                    {friend.name || friend.username}
                    <button
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMember(id);
                      }}
                      className='flex items-center justify-center hover:text-white/70 transition'
                    >
                      ×
                    </button>
                  </span>
                );
              })}
              <input
                type='text'
                placeholder={
                  selectedMembers.length === 0 ? 'Search friends' : ''
                }
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                onFocus={() => setMembersOpen(true)}
                className='flex-1 min-w-20 text-sm text-slate-900 outline-none placeholder:text-slate-400 bg-transparent'
              />
            </div>
            {membersOpen && (
              <div className='absolute z-10 w-full mt-0.5 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden'>
                {filteredMembers.map((friend) => (
                  <button
                    key={friend.id}
                    type='button'
                    onClick={() => toggleMember(friend.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm transition ${selectedMembers.includes(friend.id) ? 'bg-[#00c8b3] text-white font-medium' : 'text-slate-700 hover:bg-[#02ADA6] hover:text-white'}`}
                  >
                    {friend.name || friend.username}
                  </button>
                ))}
                {filteredMembers.length === 0 && (
                  <p className='px-4 py-2.5 text-sm text-slate-400'>
                    No results
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className={labelClass}>Add Friends as Viewers</label>
          <div className='relative' ref={viewersRef}>
            <div
              className='flex flex-wrap gap-2 min-h-13 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-200 cursor-text'
              onClick={() => setViewersOpen(true)}
            >
              {selectedViewers.map((id) => {
                const friend = userFriends.find((f) => f.id === id);
                if (!friend) return null;
                return (
                  <span
                    key={id}
                    className='inline-flex items-center gap-1.5 rounded-full bg-slate-400 px-3 py-1 text-sm font-medium text-white'
                  >
                    {friend.name || friend.username}
                    <button
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleViewer(id);
                      }}
                      className='flex items-center justify-center hover:text-white/70 transition'
                    >
                      ×
                    </button>
                  </span>
                );
              })}
              <input
                type='text'
                placeholder={
                  selectedViewers.length === 0 ? 'Search friends' : ''
                }
                value={viewerSearch}
                onChange={(e) => setViewerSearch(e.target.value)}
                onFocus={() => setViewersOpen(true)}
                className='flex-1 min-w-20 text-sm text-slate-900 outline-none placeholder:text-slate-400 bg-transparent'
              />
            </div>
            {viewersOpen && (
              <div className='absolute z-10 w-full mt-0.5 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden'>
                {filteredViewers.map((friend) => (
                  <button
                    key={friend.id}
                    type='button'
                    onClick={() => toggleViewer(friend.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm transition ${selectedViewers.includes(friend.id) ? 'bg-slate-400 text-white font-medium' : 'text-slate-700 hover:bg-slate-300'}`}
                  >
                    {friend.name || friend.username}
                  </button>
                ))}
                {filteredViewers.length === 0 && (
                  <p className='px-4 py-2.5 text-sm text-slate-400'>
                    No results
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className={labelClass}>Add By Group</label>
          <div className='relative' ref={groupsRef}>
            <button
              type='button'
              onClick={() => setGroupsOpen((o) => !o)}
              className={`${inputClass} flex flex-wrap gap-1 items-center justify-start`}
            >
              {selectedGroups.length === 0 ? (
                <span className='text-slate-400'>Select groups</span>
              ) : (
                selectedGroups.map((id) => {
                  const group = userGroups.find((g) => g.id === id);
                  if (!group) return null;
                  return (
                    <span
                      key={id}
                      className='inline-flex items-center gap-1.5 rounded-full bg-[#00C7BE] px-2 py-1 text-sm font-medium text-white'
                    >
                      {group.name}
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleGroup(id);
                        }}
                        className='flex items-center justify-center hover:text-white/70 cursor-pointer'
                      >
                        ×
                      </span>
                    </span>
                  );
                })
              )}
              <span className='ml-auto'>
                {groupsOpen ? (
                  <ChevronUpIcon className='h-4 w-4 text-slate-500' />
                ) : (
                  <ChevronDownIcon className='h-4 w-4 text-slate-500' />
                )}
              </span>
            </button>
            {groupsOpen && (
              <div className='absolute z-10 w-full mt-0.5 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden'>
                <input
                  type='text'
                  placeholder='Search groups'
                  value={groupSearch}
                  onChange={(e) => setGroupSearch(e.target.value)}
                  className='w-full px-4 py-2 text-sm border-b border-slate-200 outline-none'
                />
                {filteredGroups.length > 0 ? (
                  filteredGroups.map((group) => (
                    <button
                      key={group.id}
                      type='button'
                      onClick={() => toggleGroup(group.id)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition ${selectedGroups.includes(group.id) ? 'bg-[#00c8b3] text-white font-medium' : 'text-slate-700 hover:bg-[#02ADA6] hover:text-white'}`}
                    >
                      {group.name}
                    </button>
                  ))
                ) : (
                  <p className='px-4 py-2.5 text-sm text-slate-400'>
                    No results
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className={labelClass}>Upload Trip Display Photo</label>
          {photoPreview ? (
            <div className='rounded-2xl mt-2 border-4 border-[#00C7BE] bg-[#00C7BE] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] flex items-center justify-center p-3'>
              {photoLoadError ? (
                <div className='flex flex-col items-center justify-center gap-2 h-52 w-full rounded-xl bg-[#e6f9f7]'>
                  <p className='text-sm font-medium text-slate-700'>
                    {photoFile?.name}
                  </p>
                  <p className='text-xs text-slate-400'>
                    Preview not available for this format
                  </p>
                  <button
                    type='button'
                    onClick={() => fileInputRef.current?.click()}
                    className='mt-1 text-xs text-[#00C7BE] underline hover:text-[#02ADA6] transition'
                  >
                    Choose a different file
                  </button>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoPreview!}
                  alt='Trip photo preview'
                  onError={() => setPhotoLoadError(true)}
                  style={{
                    display: 'block',
                    width: '100%',
                    height: '208px',
                    objectFit: 'cover',
                  }}
                />
              )}
            </div>
          ) : (
            <div
              onDrop={handleFileDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              className={`max-w-80 max-h-64 mx-auto flex flex-col items-center justify-center gap-3 rounded-2xl py-12 shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] transition ${isDragging ? 'bg-[#02ADA6]' : 'bg-[#00C7BE]'}`}
            >
              <button
                type='button'
                onClick={() => fileInputRef.current?.click()}
                className='flex items-center gap-2 rounded-full bg-[#02ADA6] px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#009990] transition'
              >
                <ArrowUpCircleIcon className='h-5 w-5' />
                Select a file
              </button>
              <p className='text-sm text-white/70'>or</p>
              <p className='text-sm text-white'>Drag and drop a file here</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type='file'
            accept='image/*'
            className='hidden'
            onChange={handleFileChange}
          />
        </div>

        <div>
          <label className={labelClass}>Trip Page Background</label>
          <div className='relative'>
            <button
              type='button'
              onClick={() => setBackgroundOpen((o) => !o)}
              className={`${inputClass} flex items-center justify-between`}
            >
              <span>{background}</span>
              {backgroundOpen ? (
                <ChevronUpIcon className='h-4 w-4 text-slate-500' />
              ) : (
                <ChevronDownIcon className='h-4 w-4 text-slate-500' />
              )}
            </button>
            {backgroundOpen && (
              <div className='absolute z-10 w-full mt-0.5 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden'>
                {BACKGROUNDS.map((opt) => (
                  <button
                    key={opt}
                    type='button'
                    onClick={() => {
                      setBackground(opt);
                      setBackgroundOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition ${background === opt ? 'bg-[#00c8b3] text-slate-900 font-medium' : 'text-slate-700 hover:bg-[#02ADA6] hover:text-white'}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {submitError && <p className='text-red-500 text-sm'>{submitError}</p>}

        <div className='flex justify-between pt-2'>
          <Link
            href='/trips'
            className='rounded-full border border-[#00c8b3] px-6 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-teal-50'
          >
            Cancel
          </Link>
          <button
            type='button'
            onClick={handleSubmit}
            disabled={submitting}
            className='rounded-full bg-[#00c8b3] px-6 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-[#33d3c2] disabled:opacity-50'
          >
            {submitting ? 'Creating...' : 'Submit'}
          </button>
        </div>
      </div>
    </main>
  );
}
