"use client";
import Image from 'next/image';
import { PencilSquareIcon, ArrowUpCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';
import Head from 'next/head';
import { useRouter } from 'next/navigation';
import { uploadFile } from '@/lib/uploadFile';

type ProfileData = {
  name: string;
  email: string;
  username: string;
  location?: string;
  profileImageUrl?: string;
};

export default function SettingsPage() {
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const { toasts, showToast, dismissToast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });

        if (!res.ok) throw new Error('Failed to fetch profile');
        const data = await res.json();

        setProfileData({
          name: data.name || '',
          email: data.email || '',
          username: data.username || '',
          location: data.location || '',
          profileImageUrl: data.profile_picture,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading || !profileData) {
    return (
      <section className="mx-auto w-full max-w-400 pb-20">
        <h1 className="font-[Ibarra_Real_Nova,serif] text-5xl font-bold tracking-[-0.075em] text-slate-900">
          Loading Profile...
        </h1>
      </section>
    );
  }

  const initials = (profileData.name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleFieldChange = (field: keyof ProfileData, value: string) => {
    if (!profileData) return;
    setProfileData({ ...profileData, [field]: value });
  }

  const handleSaveChanges = async () => {
    if (!profileData) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/update/`, {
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
      if (!res.ok) {
        console.error('Backend error.', json);
        showToast(json.error || 'Failed to save profile', 'error');
        return;
      }

      setProfileData({
        name: json.name,
        email: json.email,
        username: json.username,
        location: json.location,
        profileImageUrl: json.profile_picture,
      });

      showToast('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      showToast('Error saving profile. Try again.', 'error');
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError('New passwords do not match.');
      return;
    }
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/change-password/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          old_password: passwordData.old_password,
          new_password: passwordData.new_password,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setPasswordError(json.error || 'Failed to change password.');
        return;
      }

      showToast('Password changed successfully!');
      setShowPasswordModal(false);
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setPasswordError('Error changing password. Try again.');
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

  const handlePhotoSave = async () => {
    if (!photoFile) return;
    setPhotoUploading(true);
    setPhotoError('');
    try {
      const publicUrl = await uploadFile('profile-pictures', photoFile);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/update/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ profile_picture: publicUrl }),
      });

      if (!res.ok) throw new Error('Failed to save profile picture');

      setProfileData((prev) => prev ? { ...prev, profileImageUrl: publicUrl } : prev);
      closePhotoModal();
    } catch (err) {
      console.error(err);
      setPhotoError('Upload failed. Please try again.');
    } finally {
      setPhotoUploading(false);
    }
  };

  const closePhotoModal = () => {
    setShowPhotoModal(false);
    setPhotoFile(null);
    setPhotoPreview(null);
    setIsDragging(false);
    setPhotoError('');
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setDeleteError('Please enter your password.');
      return;
    }
    try {
      const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: profileData!.username,
          password: deletePassword,
        }),
      });

      if (!verifyRes.ok) {
        setDeleteError('Incorrect password.');
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/delete-account/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!res.ok) {
        setDeleteError('Failed to delete account. Try again.');
        return;
      }

      localStorage.clear();
      router.push('/login');
    } catch (err) {
      console.error(err);
      setDeleteError('Error deleting account. Try again.');
    }
  };

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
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
                  onClick={() => setShowPhotoModal(true)}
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
            </div>
            <div className='mt-6'>
              {['name', 'username', 'location'].map((key) => (
                <div key={key} className='flex items-center justify-between border-t border-slate-200 py-5 text-slate-700'>
                  <span className='text-md font-medium'>{key[0].toUpperCase() + key.slice(1)}</span>
                  <input
                    type='text'
                    value={profileData[key as keyof ProfileData] || ''}
                    onChange={(e) => handleFieldChange(key as keyof ProfileData, e.target.value)}
                    className='border rounded px-2 py-1 text-md w-56 sm:w72'
                  />
                </div>
              ))}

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
                onClick={() => setShowPasswordModal(true)}
              >
                Change Password
              </button>

              <button
                type='button'
                className='rounded-2xl bg-red-600 px-3 py-1 text-sm font-semibold text-black transition hover:bg-red-500'
                onClick={() => setShowDeleteModal(true)}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Photo Upload Modal */}
      {showPhotoModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl p-8 w-full max-w-md shadow-xl'>
            <div className='flex items-center justify-between mb-6'>
              <h2 className='text-xl font-semibold text-slate-900'>Change Profile Picture</h2>
              <button
                type='button'
                onClick={closePhotoModal}
                className='text-slate-400 hover:text-slate-600 transition'
                aria-label='Close'
              >
                <XMarkIcon className='h-6 w-6' />
              </button>
            </div>

            {photoPreview ? (
              <div className='rounded-2xl border-4 border-[#00C7BE] bg-[#00C7BE] shadow-md p-3 mb-6'>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt='Profile picture preview'
                  className='w-full h-52 object-cover rounded-xl'
                />
              </div>
            ) : (
              <div
                onDrop={handleFileDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                className={`flex flex-col items-center justify-center gap-3 rounded-2xl py-14 mb-6 shadow-md transition ${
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
              accept='image/jpeg,image/png,image/webp'
              className='hidden'
              onChange={handleFileChange}
            />

            {photoError && (
              <p className='text-red-500 text-sm mb-4'>{photoError}</p>
            )}

            <div className='flex gap-3'>
              <button
                type='button'
                onClick={handlePhotoSave}
                disabled={!photoFile || photoUploading}
                className='rounded-2xl bg-[#00c8b3] px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-[#33d3c2] disabled:opacity-40 disabled:cursor-not-allowed'
              >
                {photoUploading ? 'Uploading...' : 'Save Photo'}
              </button>
              {photoPreview && (
                <button
                  type='button'
                  onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                  className='rounded-2xl bg-slate-100 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200'
                >
                  Choose Different
                </button>
              )}
              <button
                type='button'
                onClick={closePhotoModal}
                className='rounded-2xl bg-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-300'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl p-8 w-full max-w-md'>
            <h2 className='text-xl font-semibold mb-6'>Change Password</h2>

            {passwordError && (
              <p className='text-red-500 text-sm mb-4'>{passwordError}</p>
            )}

            <div className='flex flex-col gap-4'>
              <div>
                <label className='block text-sm font-medium text-slate-700 mb-1'>Current Password</label>
                <input
                  type='password'
                  value={passwordData.old_password}
                  onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                  className='w-full border rounded-xl px-3 py-2 text-sm'
                  placeholder='Enter current password'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-700 mb-1'>New Password</label>
                <input
                  type='password'
                  value={passwordData.new_password}
                  onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                  className='w-full border rounded-xl px-3 py-2 text-sm'
                  placeholder='Enter new password'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-slate-700 mb-1'>Confirm New Password</label>
                <input
                  type='password'
                  value={passwordData.confirm_password}
                  onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                  className='w-full border rounded-xl px-3 py-2 text-sm'
                  placeholder='Confirm new password'
                />
              </div>
            </div>

            <div className='flex gap-3 mt-6'>
              <button
                type='button'
                onClick={handleChangePassword}
                className='rounded-2xl bg-[#00c8b3] px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
              >
                Save
              </button>
              <button
                type='button'
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordError('');
                  setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
                }}
                className='rounded-2xl bg-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-300'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {}
      {showDeleteModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl p-8 w-full max-w-md'>
            <h2 className='text-xl font-semibold mb-4'>Delete Account</h2>
            <p className='text-slate-600 text-sm mb-4'>Are you sure you want to delete your account? This cannot be undone. Please enter your password to confirm.</p>

            {deleteError && (
              <p className='text-red-500 text-sm mb-4'>{deleteError}</p>
            )}

            <input
              type='password'
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className='w-full border rounded-xl px-3 py-2 text-sm mb-6'
              placeholder='Enter your password to confirm'
            />

            <div className='flex gap-3'>
              <button
                type='button'
                onClick={handleDeleteAccount}
                className='rounded-2xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500'
              >
                Yes, Delete
              </button>
              <button
                type='button'
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePassword('');
                  setDeleteError('');
                }}
                className='rounded-2xl bg-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-300'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}