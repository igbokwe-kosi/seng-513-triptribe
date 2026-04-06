"use client";
import type { Metadata } from 'next';
import Image from 'next/image';
import { PencilSquareIcon } from '@heroicons/react/24/outline';
import { useState, useEffect} from 'react';
import Head from 'next/head';
import { profile } from 'console';

type ProfileData = {
  name: string;
  email: string;
  username: string;
  location: string;
  profileImageUrl?: string;
};

//export const metadata: Metadata = {
//  title: 'Settings | TripTribe',
//};

export default function SettingsPage() {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/auth/profile/', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
      });
      
        if (!res.ok) throw new Error('Failed to fetch profile');
        const data = await res.json();
  
        setProfileData({
          name: data.name,
          email: data.email,
          username: data.username,
          location: data.location,
          profileImageUrl: data.profile_picture,
        });
      } catch (err) {
        console.error(err);
      }
    };
  
    fetchProfile();
  }, []);

  if (!profileData) return <p>Loading profile...</p>

  const initials = profileData.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const profileFields = [
    { label: 'Email', value: profileData.email },
    { label: 'Name', value: profileData.name },
    { label: 'Username', value: profileData.username },
    { label: 'Location', value: profileData.location },
  ];

  const handleFieldChange = (field: keyof ProfileData, value: string) => {
    if (!profileData) return;
    setProfileData({ ...profileData, [field]: value });
  }

  const handleSaveChanges = async () => {
    if (!profileData) return;
    try {
      const res = await fetch('http://localhost:8000/api/auth/profile/update/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          name: profileData.name,
          email: profileData.email,
          username: profileData.username,
          location: profileData.location,
        }),
      });
  
      const json = await res.json()
      if(!res.ok) {
        console.error('Backend error.', json);
        alert(json.error || 'Failed to save profile');
        return;
      }
  
      setProfileData({
        ...profileData,
        ...json,
      });
  
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Error saving profile. Try again.');
    }
  };

  return (
    <>
      <Head>
        <title>Settings | TripTribe</title>
      </Head>
      <section className='mx-auto w-full max-w-400 pb-20'>
        <h1 className='font-[Ibarra_Real_Nova,serif] text-5xl font-bold tracking-[-0.075em] text-slate-900'>
          My Profile
        </h1>

        <div className='mx-auto mt-8 max-w-190 rounded-3xl border border-slate-200 bg-[#e9f3f5] p-5'>
          <div className='rounded-2xl bg-[#f7f7f7] p-6 sm:p-8'>
            <div className='flex items-center gap-4'>
              <div className='relative h-16 w-16 shrink-0'>
                {profileData.profileImageUrl ? (
                  <Image
                    src={profileData.profileImageUrl}
                    alt={`${profileData.name} profile picture`}
                    width={64}
                    height={64}
                    className='h-16 w-16 rounded-full object-cover'
                  />
                ) : (
                  <span className='flex h-16 w-16 items-center justify-center rounded-full bg-[#c8d8f0] text-lg font-semibold text-[#1c63f0]'>
                    {initials}
                  </span>
                )}

                <button
                  type='button'
                  aria-label='Edit profile image'
                  className='absolute -bottom-1 -right-1 rounded-full border border-slate-200 bg-white p-1 text-slate-900 shadow-sm transition hover:bg-slate-100'
                >
                  <PencilSquareIcon className='h-4 w-4' />
                </button>
              </div>

              <div>
                <p className='text-lg font-medium text-slate-800'>
                  {profileData.name}
                </p>
                <p className='text-lg text-slate-500'>{profileData.email}</p>
              </div>
            </div>

            <div className='mt-6'>
              {profileFields.map((field) => (
                <div
                  key={field.label}
                  className='flex items-center justify-between border-t border-slate-200 py-5 text-slate-700'
                >
                  <span className='text-md font-medium'>{field.label}</span>
                  <input type="text" value={profileData[field.label.toLowerCase() as keyof ProfileData] || ''}
                  onChange={(e) => handleFieldChange(field.label.toLowerCase() as keyof ProfileData, e.target.value)}
                  className="border rounded px-2 py-1 text-md w-56 sm:w72" />
                </div>
              ))}
            </div>

            <div className='mt-8 flex flex-col items-start gap-4'>
              <button
                type='button'
                className='rounded-2xl bg-[#00c8b3] px-6 py-2.5 text-lg font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
                onClick={handleSaveChanges}
              >
                Save Changes
              </button>
              
              <button
                type='button'
                className='rounded-2xl bg-[#00c8b3] px-6 py-2.5 text-lg font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
              >
                Change Password
              </button>

              <button
                type='button'
                className='rounded-2xl bg-red-600 px-3 py-1 text-sm font-semibold text-black transition hover:bg-red-500'
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
