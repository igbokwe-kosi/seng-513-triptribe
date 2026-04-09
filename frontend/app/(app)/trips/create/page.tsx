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
  const [role, setRole] = useState<'leader' | 'member' | 'viewer'>('member');
  const [friendSearch, setFriendSearch] = useState('');
  const [groupSearch, setGroupSearch] = useState('');
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [tripNameError, setTripNameError] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const [locationInvalid, setLocationInvalid] = useState(false);
  const [locationValidating, setLocationValidating] = useState(false);
  const [startDateError, setStartDateError] = useState(false);
  const [endDateError, setEndDateError] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [background, setBackground] = useState('City Escape');
  const [backgroundOpen, setBackgroundOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [userFriends, setUserFriends] = useState<{ id: string; username: string; name?: string;}[]>([]);
  const [userGroups, setUserGroups] = useState<{ id: string; name: string }[]>([]);
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const friendsRef = useRef<HTMLDivElement>(null);
  const groupsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        friendsRef.current && !friendsRef.current.contains(e.target as Node)
      ) {
        setFriendsOpen(false);
      }
      if (groupsRef.current && !groupsRef.current.contains(e.target as Node)) {
        setGroupsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredFriends = userFriends.filter((f) =>
   (f.name || f.username).toLowerCase().includes(friendSearch.toLowerCase()),
  );

  const filteredGroups = userGroups.filter((g) =>
  g.name.toLowerCase().includes(groupSearch.toLowerCase()),
  );

  const toggleFriend = (id: string) => {
    setSelectedFriends(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };
  
  const toggleGroup = (id: string) => {
    setSelectedGroups(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const handleEmailBlur = () => {
    if (inviteEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) {
      setEmailError(true);
    } else {
      setEmailError(false);
    }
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

  const addEmail = () => {
    const email = inviteEmail.trim();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError(true);
      return;
    }
    setInvitedEmails((prev) => [...prev, email]);
    setInviteEmail('');
    setEmailError(false);
  };

  const handleSubmit = async () => {
  console.log('submit clicked');
  const nameErr = !tripName.trim();
  const locErr = !location.trim();
  const startErr = !startDate;
  const endErr = !endDate;
  setTripNameError(nameErr);
  setLocationError(locErr);
  setStartDateError(startErr);
  setEndDateError(endErr);
  if (nameErr || locErr || startErr || endErr) return;

  setSubmitting(true);
  setSubmitError('');

  try {
    let photoUrl = '';
    if (photoFile) {
      photoUrl = await uploadFile('trip-photos', photoFile);
    }

    const res = await fetch('http://localhost:8000/api/trips/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
      body: JSON.stringify({
        name: tripName.trim(),
        location: location.trim(),
        start_date: `${startDate}T12:00:00Z`,
        end_date: `${endDate}T12:00:00Z`,
        background: BACKGROUND_KEY[background] ?? 'none',
        photo: photoUrl,
        member_ids: selectedFriends.map(id => parseInt(id)),
        group_ids: selectedGroups.map(id => parseInt(id)),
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

  const updateFriends = async (inviteCode: string) => {
    for (const friendId of selectedFriends) {
      const friend = userFriends.find(f => f.id === friendId)
      try {
        const res = await fetch('http://localhost:8000/api/trips/share_trip/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
          body: JSON.stringify({ invite_code: inviteCode, username: friend?.username }),
        });
        const data = await res.json();
        if (!res.ok) {
          alert(`Could not add user ${friend}: ${JSON.stringify(data)}`);
        }
      } catch (err) {
        alert(`Could not add user ${friend}: ${err}`);
      }
    }
  }

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const groupRes = await fetch('http://localhost:8000/api/groups/', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });
        if (groupRes.ok) {
          const groupsData = await groupRes.json();
          setUserGroups(groupsData);
        }
  
        const friendsRes = await fetch('http://localhost:8000/api/users/friends/', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });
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
        {/* Trip Name */}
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

        {/* Trip Location */}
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
                if (!location.trim()) { setLocationError(true); return; }
                setLocationValidating(true);
                const valid = await validateAddress(location.trim());
                setLocationValidating(false);
                setLocationInvalid(!valid);
              }}
              className={locationError || locationInvalid ? inputErrorClass : inputClass}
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

        {/* Start Date */}
        <div>
          <label className={labelClass}>Trip Start Date</label>
          <div className='relative'>
            <input
              type='date'
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (startDateError) setStartDateError(false);
              }}
              onBlur={() => setStartDateError(!startDate)}
              className={startDateError ? inputErrorClass : inputClass}
            />
            {startDateError && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
          </div>
          {startDateError && (
            <p className='mt-1 text-xs text-red-500'>
              Error please enter a start date
            </p>
          )}
        </div>

        {/* End Date */}
        <div>
          <label className={labelClass}>Trip End Date</label>
          <div className='relative'>
            <input
              type='date'
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                if (endDateError) setEndDateError(false);
              }}
              onBlur={() => setEndDateError(!endDate)}
              className={endDateError ? inputErrorClass : inputClass}
            />
            {endDateError && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
          </div>
          {endDateError && (
            <p className='mt-1 text-xs text-red-500'>
              Error please enter an end date
            </p>
          )}
        </div>

        {/* Trip Roles */}
        <div>
          <label className={labelClass}>Your Trip Roles</label>
          <div className='space-y-2 mt-1'>
            {(
              [
                {
                  value: 'leader',
                  label: 'Leader (Approve Planning Decisions)',
                },
                { value: 'member', label: 'Member (Contribute to Planning)' },
                { value: 'viewer', label: 'Viewer (View Only)' },
              ] as const
            ).map((option) => (
              <label
                key={option.value}
                className='flex items-center gap-2 cursor-pointer'
              >
                <input
                  type='radio'
                  name='role'
                  value={option.value}
                  checked={role === option.value}
                  onChange={() => setRole(option.value)}
                  className='accent-teal-500'
                />
                <span className='text-sm text-slate-800'>{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Add Friends */}
        <div>
          <label className={labelClass}>Add Friends as Trip Members</label>
          <div className='relative' ref={friendsRef}>
            {/* Selected chips + search input combined container */}
            <div
              className='flex flex-wrap gap-2 min-h-13 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-200 cursor-text'
              onClick={() => setFriendsOpen(true)}
            >
              {selectedFriends.map((id) => {
                const friend = userFriends.find((f) => f.id === id);
                if (!friend) return null;
                return (
                  <span
                    key={id}
                    className='inline-flex items-center gap-1.5 rounded-full bg-[#00C7BE] px-3 py-1 text-sm font-medium text-white'
                  >
                    {(friend.name || friend.username)}
                    <button
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFriend(id);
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
                placeholder={selectedFriends.length === 0 ? 'Search' : ''}
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                onFocus={() => setFriendsOpen(true)}
                className='flex-1 min-w-20 text-sm text-slate-900 outline-none placeholder:text-slate-400 bg-transparent'
              />
            </div>

            {friendsOpen && (
              <div className='absolute z-10 w-full mt-0.5 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden'>
                {filteredFriends.map((friend) => (
                  <button
                    key={friend.id}
                    type='button'
                    onClick={() => toggleFriend(friend.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm transition ${
                      selectedFriends.includes(friend.id)
                        ? 'bg-[#00c8b3] text-white font-medium'
                        : 'text-slate-700 hover:bg-[#02ADA6] hover:text-white'
                    }`}
                  >
                    {(friend.name || friend.username)}
                  </button>
                ))}
                {filteredFriends.length === 0 && (
                  <p className='px-4 py-2.5 text-sm text-slate-400'>
                    No results
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Invite by Email */}
        <div>
          <label className={labelClass}>Invite Trip Members By Email</label>
          <div className='relative'>
            <input
              type='text'
              placeholder='Enter email address'
              value={inviteEmail}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addEmail();
                }
              }}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                if (emailError) setEmailError(false);
              }}
              onBlur={handleEmailBlur}
              className={emailError ? inputErrorClass : inputClass}
            />
            {emailError && (
              <span className='absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold'>
                !
              </span>
            )}
            <div className='flex flex-wrap gap-2 mt-1'>
              {invitedEmails.map((email, idx) => (
                <span
                  key={idx}
                  className='inline-flex items-center gap-1.5 rounded-full bg-[#00C7BE] px-3 py-1 text-sm font-medium text-white'
                >
                  {email}
                  <button
                    type='button'
                    onClick={() =>
                      setInvitedEmails((prev) => prev.filter((e) => e !== email))
                    }
                    className='flex items-center justify-center hover:text-white/70 transition'
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
          {emailError && (
            <p className='mt-1 text-xs text-red-500'>
              Error please enter a valid email address
            </p>
          )}
        </div>

        {/* Add By Group */}
        <div>
          <label className={labelClass}>Add By Group</label>
          <div className="relative" ref={groupsRef}>
            {/* Display selected groups inside button */}
            <button
              type="button"
              onClick={() => setGroupsOpen((o) => !o)}
              className={`${inputClass} flex flex-wrap gap-1 items-center justify-start`}
            >
              {selectedGroups.length === 0 ? (
                <span className="text-slate-400">Select groups</span>
              ) : (
                selectedGroups.map((id) => {
                  const group = userGroups.find((g) => g.id === id);
                  if (!group) return null;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00C7BE] px-2 py-1 text-sm font-medium text-white"
                    >
                      {group.name}
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleGroup(id);
                        }}
                        className="flex items-center justify-center hover:text-white/70 cursor-pointer"
                      >
                        ×
                      </span>
                    </span>
                  );
                })
              )}
              <span className="ml-auto">
                {groupsOpen ? (
                  <ChevronUpIcon className="h-4 w-4 text-slate-500" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 text-slate-500" />
                )}
              </span>
            </button>

            {groupsOpen && (
              <div className="absolute z-10 w-full mt-0.5 bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden">
                <input
                  type="text"
                  placeholder="Search groups"
                  value={groupSearch}
                  onChange={(e) => setGroupSearch(e.target.value)}
                  className="w-full px-4 py-2 text-sm border-b border-slate-200 outline-none"
                />
                {filteredGroups.length > 0 ? (
                  filteredGroups.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition ${
                        selectedGroups.includes(group.id)
                          ? 'bg-[#00c8b3] text-white font-medium'
                          : 'text-slate-700 hover:bg-[#02ADA6] hover:text-white'
                      }`}
                    >
                      {group.name}
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-2.5 text-sm text-slate-400">No results</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Photo Upload */}
        <div>
          <label className={labelClass}>Upload Trip Display Photo</label>
          {photoPreview ? (
            <div className='rounded-2xl mt-2 border-4 border-[#00C7BE] bg-[#00C7BE] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] flex items-center justify-center p-3 '>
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
              className={`max-w-80 max-h-64 mx-auto flex flex-col items-center justify-center gap-3 rounded-2xl py-12 shadow-[0_4px_4px_0_rgba(0,0,0,0.25)] transition ${
                isDragging ? 'bg-[#02ADA6]' : 'bg-[#00C7BE]'
              }`}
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

        {/* Background */}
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
                    className={`w-full text-left px-4 py-2.5 text-sm transition ${
                      background === opt
                        ? 'bg-[#00c8b3] text-slate-900 font-medium'
                        : 'text-slate-700 hover:bg-[#02ADA6] hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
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
            className='rounded-full bg-[#00c8b3] px-6 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-[#33d3c2]'
          >
            Submit
          </button>
        </div>
      </div>
    </main>
  );
}
