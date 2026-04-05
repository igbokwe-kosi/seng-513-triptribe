'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/20/solid';
type Role = 'Leader' | 'Member' | 'Viewer';

type Member = {
  id: string;
  name: string;
  username: string;
  role: Role;
};

const MOCK_TRIPS: Record<string, { title: string; members: Member[] }> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    members: [
      { id: '1', name: 'John Doe', username: 'johndoey', role: 'Leader' },
      { id: '2', name: 'Jane Smith', username: 'janesmithy', role: 'Member' },
      { id: '3', name: 'Bob Johnson', username: 'bjohnson', role: 'Member' },
      {
        id: '4',
        name: 'Alice Williams',
        username: 'awilliams1',
        role: 'Member',
      },
    ],
  },
  '2': {
    title: 'Summer Family Trip',
    members: [
      { id: '1', name: 'John Doe', username: 'johndoey', role: 'Leader' },
      { id: '2', name: 'Jane Smith', username: 'janesmithy', role: 'Member' },
    ],
  },
  '3': {
    title: 'Toronto Long Weekend',
    members: [
      { id: '1', name: 'John Doe', username: 'johndoey', role: 'Leader' },
      { id: '3', name: 'Bob Johnson', username: 'bjohnson', role: 'Member' },
    ],
  },
};

function RoleBadge({
  member,
  onRoleChange,
  onRemove,
}: {
  member: Member;
  onRoleChange: (id: string, role: Role) => void;
  onRemove: (member: Member) => void;
}) {
  const [open, setOpen] = useState(false);

  const isLeader = member.role === 'Leader';

  return (
    <div className='relative'>
      <button
        type='button'
        onClick={() => setOpen((v) => !v)}
        className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1 transition ${
          isLeader
            ? 'bg-yellow-400  hover:bg-yellow-300'
            : 'bg-[#00c8b3]  hover:bg-[#00b5a2]'
        }`}
      >
        {member.role}
        <svg
          className='w-4 h-4'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d={open ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'}
          />
        </svg>
      </button>
      {open && (
        <div className='absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-lg border border-gray-100 z-10 py-1'>
          {(isLeader ? (['Leader', 'Member', 'Viewer'] as Role[]) : (['Member', 'Viewer'] as Role[])).map((r) => (
            <button
              key={r}
              type='button'
              onClick={() => {
                onRoleChange(member.id, r);
                setOpen(false);
              }}
              className='w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 flex items-center gap-2'
            >
              {member.role === r && (
                <svg
                  className='w-4 h-4 text-slate-700'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M5 13l4 4L19 7'
                  />
                </svg>
              )}
              {member.role !== r && <span className='w-4' />}
              {r}
            </button>
          ))}
          <div className='border-t border-gray-100 mt-1 pt-1'>
            <button
              type='button'
              onClick={() => {
                onRemove(member);
                setOpen(false);
              }}
              className='w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-50 flex items-center gap-2'
            >
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                />
              </svg>
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MembersPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];
  const [members, setMembers] = useState<Member[]>(trip?.members ?? []);
  const [memberPendingDelete, setMemberPendingDelete] = useState<Member | null>(
    null,
  );
  const [roleSwitchPending, setRoleSwitchPending] = useState<{
    member: Member;
    newRole: Role;
  } | null>(null);
  const [leaderWarning, setLeaderWarning] = useState<{
    member: Member;
    action: 'roleChange' | 'remove';
    newRole?: Role;
  } | null>(null);
  const [newLeaderInput, setNewLeaderInput] = useState('');
  const [invite, setInvite] = useState('');

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  function handleRoleChange(id: string, role: Role) {
    const member = members.find((m) => m.id === id);
    if (!member) return;
    if (member.role === 'Leader' && role !== 'Leader') {
      setLeaderWarning({ member, action: 'roleChange', newRole: role });
      return;
    }
    setRoleSwitchPending({ member, newRole: role });
  }

  function confirmRoleSwitch() {
    if (!roleSwitchPending) return;
    const { member, newRole } = roleSwitchPending;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === member.id) return { ...m, role: newRole };
        if (newRole === 'Leader' && m.role === 'Leader')
          return { ...m, role: 'Member' };
        return m;
      }),
    );
    setRoleSwitchPending(null);
  }

  function handleRemove(member: Member) {
    if (member.role === 'Leader') {
      setLeaderWarning({ member, action: 'remove' });
      return;
    }
    setMemberPendingDelete(member);
  }

  function confirmRemove() {
    if (!memberPendingDelete) return;
    setMembers((prev) => prev.filter((m) => m.id !== memberPendingDelete.id));
    setMemberPendingDelete(null);
  }

  function confirmLeaderWarning() {
    if (!leaderWarning) return;
    setMembers((prev) => {
      let updated = prev.map((m) => {
        const matchesInput =
          m.name.toLowerCase() === newLeaderInput.toLowerCase() ||
          m.username.toLowerCase() === newLeaderInput.toLowerCase();
        return matchesInput ? { ...m, role: 'Leader' as Role } : m;
      });
      if (leaderWarning.action === 'roleChange') {
        updated = updated.map((m) =>
          m.id === leaderWarning.member.id
            ? { ...m, role: leaderWarning.newRole! }
            : m,
        );
      } else {
        updated = updated.filter((m) => m.id !== leaderWarning.member.id);
      }
      return updated;
    });
    setLeaderWarning(null);
    setNewLeaderInput('');
  }

  const initials = (name: string) => name.charAt(0).toUpperCase();

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2'>
        {trip.title}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-8'>Members Details</h2>

      <div className='max-w-xl mx-auto bg-[#F5FEFD] flex flex-col gap-4 rounded-2xl shadow-sm border border-gray-100 p-6'>
        {/* Current Members */}
        <div className='bg-white p-4 rounded-xl'>
          <p className='text-sm text-slate-700 tracking-wide mb-4 '>
            Current Members
          </p>
          <ul className='space-y-4 mb-8'>
            {members.map((member) => (
              <li key={member.id} className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <div className='w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600 shrink-0'>
                    {initials(member.name)}
                  </div>
                  <div>
                    <p className='text-sm font-semibold text-slate-900 flex items-center gap-1'>
                      {member.name}
                      {member.role === 'Leader' && <span>👑</span>}
                    </p>
                    <p className='text-xs text-slate-400'>{member.username}</p>
                  </div>
                </div>
                <RoleBadge
                  member={member}
                  onRoleChange={handleRoleChange}
                  onRemove={handleRemove}
                />
              </li>
            ))}
          </ul>
        </div>
        {/* Invite */}
        <div className='bg-white p-4 rounded-xl '>
          <p className='text-sm text-slate-700 tracking-wide mb-4'>
            Invite new members
          </p>
          <div className='flex gap-2'>
            <input
              type='text'
              value={invite}
              onChange={(e) => setInvite(e.target.value)}
              placeholder='Search by username or email addresss'
              className='flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
            />
            <button
              type='button'
              className='rounded-xl bg-[#00c8b3] px-4 py-2.5 text-sm font-bold hover:bg-[#00b5a2] transition flex items-center gap-1.5'
            >
              Send Invite
              <PaperAirplaneIcon className='w-4 h-4' />
            </button>
          </div>
        </div>
      </div>

      {roleSwitchPending ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Change {roleSwitchPending.member.name}&apos;s role to{' '}
                {roleSwitchPending.newRole}?
              </h3>
              <button
                type='button'
                onClick={() => setRoleSwitchPending(null)}
                aria-label='Close confirmation'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5 hover:text-slate-900'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>
              This will update their access level in the trip.
            </p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setRoleSwitchPending(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmRoleSwitch}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {leaderWarning ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-bold text-slate-900'>Warning</h3>
              <button
                type='button'
                onClick={() => {
                  setLeaderWarning(null);
                  setNewLeaderInput('');
                }}
                aria-label='Close warning'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5 hover:text-slate-900'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>
              Are you sure you want to remove yourself as leader? You will lose
              all leadership privileges.
            </p>
            <p className='mt-4 text-sm text-slate-700'>
              You will have to choose a new leader to continue
            </p>
            <input
              type='text'
              value={newLeaderInput}
              onChange={(e) => setNewLeaderInput(e.target.value)}
              placeholder='New Leader'
              className='mt-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
            />
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => {
                  setLeaderWarning(null);
                  setNewLeaderInput('');
                }}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmLeaderWarning}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {memberPendingDelete ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {memberPendingDelete.name}?
              </h3>
              <button
                type='button'
                onClick={() => setMemberPendingDelete(null)}
                aria-label='Close delete confirmation'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5 hover:text-slate-900'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>
              If you remove this member you cannot undo changes.
            </p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setMemberPendingDelete(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmRemove}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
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
