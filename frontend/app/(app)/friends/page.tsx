'use client';

// Still need implementation of new backend / frontend connections!

import Image from 'next/image';
import { useEffect, useState } from 'react';
import {
  PaperAirplaneIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/20/solid';

type Friend = {
  name: string;
  username: string;
  initial: string;
  profilePictureUrl?: string;
};


export default function FriendsPage() {
  const [friendList, setFriendList] = useState<Friend[]>([]);
  const [friendPendingDelete, setFriendPendingDelete] = useState<Friend | null>(null);
  const [friendRequests, setFriendRequests] = useState<Friend[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadFriends() {
      try {
        const res = await fetch('http://localhost:8000/api/auth/profile/', {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          }
        });
        const data = await res.json();


        const friends = Array.isArray(data)
          ? data.map((f:any) => ({
            name: f.name,
            username: f.username,
            initial: f.name[0] ?? '',
            profilePictureUrl: f.profile_picture ?? undefined,
        })) : [];

        setFriendList(friends);
      } catch (err) {
      console.error(err);
      setFriendList([]);
      }
    }
    loadFriends();
  }, []);

  useEffect(() => {
    async function loadFriendRequests() {
      try {
        const res = await fetch("http://localhost:8000/api/users/friends/pending/", {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          }
        });
        const data = await res.json()
        const requests = Array.isArray(data) ? data.map((r: any) => ({
          id: r.id,
          name: r.from_name,
          username: r.from_username,
          initial: r.from_name?.[0] ?? '',
        })) : [];
        setFriendRequests(requests)
      } catch (err) {
        setFriendRequests([]);
      }
    }
    loadFriendRequests();
  });

  const sendFriendRequest = async () => {
    try {
      const searchRes = await fetch(
        `http://localhost:8000/api/users/search/?q=${searchQuery}`,{
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        }
      );
      const users = await searchRes.json();
      if (!Array.isArray(users) || users.length === 0) {
        alert('User not found');
        return;
      }
      const userId = users[0].id;
      const res = await fetch(
        'http://localhost:8000/api/users/friends/send/',
        {
          method:'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
          body: JSON.stringify({ user_id: userId}),
        }
      );
      const data = await res.json()

      if (!res.ok) {
        alert(data.error || 'Failed to send requests');
        return;
      }
      alert('Friend request send!');
      setSearchQuery('');
    } catch (err) {
      console.log("")
    }
  }

  const openDeletePopup = (friend: Friend) => {
    setFriendPendingDelete(friend);
  };

  const closeDeletePopup = () => {
    setFriendPendingDelete(null);
  };

  const confirmDeleteFriend = () => {
    if (!friendPendingDelete) {
      return;
    }

    setFriendList((current) =>
      current.filter(
        ({ username }) => username !== friendPendingDelete.username,
      ),
    );
    closeDeletePopup();
  };

  return (
    <section className='mx-auto w-full max-w-400 pb-20'>
      <h1 className='font-[Ibarra_Real_Nova,serif] text-5xl font-bold tracking-[-0.075em] text-slate-900'>
        My Friends
      </h1>

      <div className='mx-auto mt-8 max-w-260 rounded-3xl border border-slate-200 bg-[#e9f3f5] p-4 sm:p-5'>
        <article className='rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            New Friend Requests
          </h2>
          <div className='mt-3 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
            You do not have any requests.
          </div>
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            Current Friends
          </h2>

          <div className='mt-2 space-y-2'>
            {friendList.map((friend) => (
              <div
                key={friend.username}
                className='flex items-center justify-between gap-3'
              >
                <div className='flex min-w-0 items-center gap-3'>
                  {friend.profilePictureUrl ? (
                    <Image
                      src={friend.profilePictureUrl}
                      alt={`${friend.name} profile picture`}
                      width={32}
                      height={32}
                      className='h-8 w-8 shrink-0 rounded-full object-cover'
                    />
                  ) : (
                    <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c8d8f0] text-xs font-semibold text-[#1c63f0]'>
                      {friend.initial}
                    </span>
                  )}

                  <div className='min-w-0'>
                    <p className='truncate text-sm font-semibold text-slate-900'>
                      {friend.name}
                    </p>
                    <p className='truncate text-xs text-slate-500'>
                      {friend.username}
                    </p>
                  </div>
                </div>

                <button
                  type='button'
                  onClick={() => openDeletePopup(friend)}
                  aria-label={`Remove ${friend.name}`}
                  className='inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 hover:text-rose-600'
                >
                  <TrashIcon className='h-4 w-4' aria-hidden='true' />
                </button>
              </div>
            ))}
          </div>

          {friendList.length === 0 ? (
            <div className='mt-3 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
              You do not have any friends yet.
            </div>
          ) : null}
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            Add New Friends
          </h2>

          <div className='mt-3 flex flex-col gap-2 sm:flex-row'>
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Send by username or email address'
              className='w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]/40'
            />
            <button
              type='button'
              onClick={sendFriendRequest}
              className='inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
            >
              Send Invite
              <PaperAirplaneIcon className='h-3.5 w-3.5' aria-hidden='true' />
            </button>
          </div>
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>Groups</h2>

          <div className='mt-3 flex flex-col gap-2 sm:flex-row'>
            <div className='w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
              You do not have any groups
            </div>
            <button
              type='button'
              className='inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
            >
              Create Group
              <PaperAirplaneIcon className='h-3.5 w-3.5' aria-hidden='true' />
            </button>
          </div>
        </article>
      </div>

      {friendPendingDelete ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {friendPendingDelete.name}?
              </h3>
              <button
                type='button'
                onClick={closeDeletePopup}
                aria-label='Close delete confirmation'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5 hover:text-slate-900'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>

            <p className='mt-4 text-sm text-slate-700'>
              If you remove this friend you cannot undo changes.
            </p>

            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={closeDeletePopup}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmDeleteFriend}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
