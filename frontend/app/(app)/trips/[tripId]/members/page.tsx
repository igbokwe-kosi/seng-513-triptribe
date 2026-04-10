'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';
import Link from 'next/link';

type Role = 'leader' | 'member' | 'viewer';

type Member = {
  user_id: number;
  name: string;
  username: string;
  profile_picture: string;
  role: Role;
};

function getRoleLabel(role: Role) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function getCurrentUserId(): number | null {
  try {
    const token = localStorage.getItem('access_token');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Number(payload.user_id) ?? null;
  } catch {
    return null;
  }
}

function RoleBadge({
  member,
  isCurrentUser,
  onRoleChange,
  onRemove,
}: {
  member: Member;
  isCurrentUser: boolean;
  onRoleChange: (userId: number, role: Role) => void;
  onRemove: (member: Member) => void;
}) {
  const [open, setOpen] = useState(false);
  const isLeader = member.role === 'leader';

  return (
    <div className='relative'>
      <button
        type='button'
        onClick={() => !isLeader && setOpen((v) => !v)}
        disabled={isLeader}
        className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1 transition ${
          isLeader
            ? 'bg-yellow-400 cursor-default'
            : 'bg-[#00c8b3] hover:bg-[#00b5a2]'
        }`}
      >
        {getRoleLabel(member.role)}
        {!isLeader && (
          <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
              d={open ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
          </svg>
        )}
      </button>
      {open && (
        <div className='absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-lg border border-gray-100 z-10 py-1'>
          {(['leader', 'member', 'viewer'] as Role[]).map((r) => (
            <button
              key={r}
              type='button'
              onClick={() => { onRoleChange(member.user_id, r); setOpen(false); }}
              className='w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-gray-50 flex items-center gap-2'
            >
              {member.role === r ? (
                <svg className='w-4 h-4 text-slate-700' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                </svg>
              ) : <span className='w-4' />}
              {getRoleLabel(r)}
            </button>
          ))}
          {!isCurrentUser && (
            <div className='border-t border-gray-100 mt-1 pt-1'>
              <button
                type='button'
                onClick={() => { onRemove(member); setOpen(false); }}
                className='w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-50 flex items-center gap-2'
              >
                <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
                    d='M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' />
                </svg>
                Remove
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MembersPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const router = useRouter();
  const [tripName, setTripName] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<Role | null>(null);
  const [isLeader, setIsLeader] = useState(false);
  const [inviteCode, setInviteCode] = useState('');

  const [memberPendingDelete, setMemberPendingDelete] = useState<Member | null>(null);
  const [roleSwitchPending, setRoleSwitchPending] = useState<{ member: Member; newRole: Role } | null>(null);
  const [leavePending, setLeavePending] = useState(false);
  const [invite, setInvite] = useState('');
  const { toasts, showToast, dismissToast } = useToast();
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const headers = { Authorization: `Bearer ${token}` };
    const uid = getCurrentUserId();
    setCurrentUserId(uid);

    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/invite-code/`, { headers }),
    ])
      .then(async ([tripRes, membersRes, inviteRes]) => {
        if (!tripRes.ok) throw new Error('Trip not found');
        const tripData = await tripRes.json();
        const membersData: Member[] = membersRes.ok ? await membersRes.json() : [];
        const inviteData = inviteRes.ok ? await inviteRes.json() : {};
        setTripName(tripData.name);
        setMembers(membersData);
        setInviteCode(inviteData.invite_code ?? '');
        const me = membersData.find((m) => m.user_id === uid);
        setCurrentUserRole(me?.role ?? null);
        setIsLeader(me?.role === 'leader');
      })
      .catch(() => setError('Could not load members.'))
      .finally(() => setLoading(false));
  }, [tripId]);

  function handleRoleChange(userId: number, role: Role) {
    const member = members.find((m) => m.user_id === userId);
    if (!member) return;
    setRoleSwitchPending({ member, newRole: role });
  }

  async function confirmRoleSwitch() {
    if (!roleSwitchPending) return;
    const { member, newRole } = roleSwitchPending;
    const token = localStorage.getItem('access_token');
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/${member.user_id}/role/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ role: newRole }),
    });
    if (res.ok) {
      setMembers((prev) => prev.map((m) => {
        if (m.user_id === member.user_id) return { ...m, role: newRole };
        if (newRole === 'leader' && m.user_id === currentUserId) return { ...m, role: 'member' };
        return m;
      }));
      if (newRole === 'leader') {
        setIsLeader(false);
        setCurrentUserRole('member');
      }
    }
    setRoleSwitchPending(null);
  }

  function handleRemove(member: Member) {
    setMemberPendingDelete(member);
  }

  async function confirmRemove() {
    if (!memberPendingDelete) return;
    const token = localStorage.getItem('access_token');
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/${memberPendingDelete.user_id}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setMembers((prev) => prev.filter((m) => m.user_id !== memberPendingDelete.user_id));
    }
    setMemberPendingDelete(null);
  }

  async function handleInvite() {
    setInviteError('');
    setInviteSuccess('');
    if (!invite.trim()) {
      setInviteError('Please enter a username.');
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('${process.env.NEXT_PUBLIC_API_URL}/api/trips/share_trip/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ invite_code: inviteCode, username: invite.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInviteError(data.error || 'Failed to send invite.');
        return;
      }
      setInviteSuccess(`${invite.trim()} has been added to the trip!`);
      setInvite('');
      const membersRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (membersRes.ok) {
        const membersData = await membersRes.json();
        setMembers(membersData);
      }
    } catch {
      setInviteError('Something went wrong. Try again.');
    }
  }

  async function confirmLeave() {
    setLeavePending(false);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/leave/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to leave trip.', 'error');
        return;
      }
      router.push('/trips');
    } catch {
      showToast('Something went wrong.', 'error');
    }
  }

  const initials = (name: string) => (name || '?').charAt(0).toUpperCase();

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error) return <p className='text-slate-600'>{error}</p>;

  return (
    <div className='text-black'>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <Link href={`/trips/${tripId}`} className='hover:underline'>
        <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
          {tripName}
        </h1>
      </Link>
      <h2 className='text-lg font-bold text-slate-800 mb-8'>Members Details</h2>

      <div className='max-w-xl mx-auto bg-[#F5FEFD] flex flex-col gap-4 rounded-2xl shadow-sm border border-gray-100 p-6'>
        <div className='bg-white p-4 rounded-xl'>
          <p className='text-sm text-slate-700 tracking-wide mb-4'>Current Members</p>
          <ul className='space-y-4 mb-8'>
            {members.map((member) => (
              <li key={member.user_id} className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <div className='w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600 shrink-0'>
                    {initials(member.name || member.username)}
                  </div>
                  <div>
                    <p className='text-sm font-semibold text-slate-900 flex items-center gap-1'>
                      {member.name || member.username}
                      {member.role === 'leader' && <span>👑</span>}
                    </p>
                    <p className='text-xs text-slate-400'>{member.username}</p>
                  </div>
                </div>
                {isLeader ? (
                  <RoleBadge
                    member={member}
                    isCurrentUser={member.user_id === currentUserId}
                    onRoleChange={handleRoleChange}
                    onRemove={handleRemove}
                  />
                ) : (
                  <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                    member.role === 'leader' ? 'bg-yellow-400' : 'bg-[#00c8b3]'
                  }`}>
                    {getRoleLabel(member.role)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {currentUserRole !== 'viewer' && (
          <div className='bg-white p-4 rounded-xl'>
            <p className='text-sm text-slate-700 tracking-wide mb-4'>Invite new members</p>
            <div className='flex gap-2'>
              <input
                type='text'
                value={invite}
                onChange={(e) => setInvite(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleInvite(); }}
                placeholder='Enter username'
                className='flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
              />
              <button
                type='button'
                onClick={handleInvite}
                className='rounded-xl bg-[#00c8b3] px-4 py-2.5 text-sm font-bold hover:bg-[#00b5a2] transition flex items-center gap-1.5'
              >
                Send Invite
                <PaperAirplaneIcon className='w-4 h-4' />
              </button>
            </div>
            {inviteError && <p className='mt-2 text-xs text-red-500'>{inviteError}</p>}
            {inviteSuccess && <p className='mt-2 text-xs text-green-600'>{inviteSuccess}</p>}
          </div>
        )}

        {currentUserRole !== 'viewer' && (
          <div className='bg-white p-4 rounded-xl'>
            <button
              type='button'
              onClick={() => setLeavePending(true)}
              className='w-full rounded-xl bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-200 transition'
            >
              Leave Trip
            </button>
          </div>
        )}
      </div>

      {roleSwitchPending && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Change {roleSwitchPending.member.name}&apos;s role to {getRoleLabel(roleSwitchPending.newRole)}?
              </h3>
              <button type='button' onClick={() => setRoleSwitchPending(null)}
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'>
                <XMarkIcon className='h-4 w-4' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>This will update their access level in the trip.</p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button type='button' onClick={() => setRoleSwitchPending(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'>
                Cancel
              </button>
              <button type='button' onClick={confirmRoleSwitch}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {leavePending && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>Leave this trip?</h3>
              <button type='button' onClick={() => setLeavePending(false)}
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'>
                <XMarkIcon className='h-4 w-4' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>You will be removed from the trip and cannot undo this action.</p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button type='button' onClick={() => setLeavePending(false)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'>
                Cancel
              </button>
              <button type='button' onClick={confirmLeave}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'>
                Leave Trip
              </button>
            </div>
          </div>
        </div>
      )}

      {memberPendingDelete && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {memberPendingDelete.name || memberPendingDelete.username}?
              </h3>
              <button type='button' onClick={() => setMemberPendingDelete(null)}
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'>
                <XMarkIcon className='h-4 w-4' />
              </button>
            </div>
            <p className='mt-4 text-sm text-slate-700'>If you remove this member you cannot undo changes.</p>
            <div className='mt-5 flex items-center justify-end gap-2'>
              <button type='button' onClick={() => setMemberPendingDelete(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'>
                Cancel
              </button>
              <button type='button' onClick={confirmRemove}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}