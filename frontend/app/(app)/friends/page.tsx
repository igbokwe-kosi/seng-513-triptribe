'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  CheckIcon,
  ChevronDownIcon,
  PaperAirplaneIcon,
  TrashIcon,
} from '@heroicons/react/20/solid';

type Friend = {
  name: string;
  username: string;
  action: string;
  initial: string;
  profilePictureUrl?: string;
};

const friends: Friend[] = [
  { name: 'John Doe', username: 'johndoey', action: 'Friend', initial: 'J' },
  {
    name: 'Jane Smith',
    username: 'janesmithy',
    action: 'Friend',
    initial: 'J',
  },
  { name: 'Bob Johnson', username: 'bjohnson', action: 'Friend', initial: 'B' },
  {
    name: 'Alice Williams',
    username: 'awilliams1',
    action: 'Can Edit',
    initial: 'A',
  },
  {
    name: 'Tracy Williams',
    username: 'twilliams1',
    action: 'Friend',
    initial: 'A',
  },
  { name: 'Kim Williams', username: 'kimmyw1', action: 'Friend', initial: 'A' },
];

export default function FriendsPage() {
  const [openMenuFor, setOpenMenuFor] = useState<string | null>(null);

  const toggleMenu = (username: string) => {
    setOpenMenuFor((current) => (current === username ? null : username));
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
            {friends.map((friend) => (
              <div
                key={friend.username}
                className='relative flex items-center justify-between gap-3'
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
                  onClick={() => toggleMenu(friend.username)}
                  className='inline-flex items-center gap-1 rounded-lg bg-[#00c8b3] px-3 py-1.5 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
                >
                  {friend.action}
                  <ChevronDownIcon className='h-3.5 w-3.5' aria-hidden='true' />
                </button>

                {openMenuFor === friend.username ? (
                  <div className='absolute right-0 top-9 z-10 w-24 rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-lg'>
                    <button
                      type='button'
                      className='flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-slate-700 hover:bg-slate-100'
                    >
                      <CheckIcon className='h-3.5 w-3.5' aria-hidden='true' />
                      {friend.action}
                    </button>
                    <button
                      type='button'
                      className='flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-rose-500 hover:bg-rose-50'
                    >
                      <TrashIcon className='h-3.5 w-3.5' aria-hidden='true' />
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            Add New Friends
          </h2>

          <div className='mt-3 flex flex-col gap-2 sm:flex-row'>
            <input
              type='text'
              placeholder='Search by username or email address'
              className='w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]/40'
            />
            <button
              type='button'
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
    </section>
  );
}
