'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/20/solid';
import Link from 'next/link';
import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';

type PollStatus = 'open' | 'approved' | 'vetoed';

type Poll = {
  id: number;
  name: string;
  desc: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  status: PollStatus;
  tied_to_activity: boolean;
  yes_count: number;
  no_count: number;
  creator: number;
};

const EMPTY_NEW_POLL = {
  name: '',
  desc: '',
  tied: false,
  date: '',
  start_time: '',
  end_time: '',
};

function getCurrentUserId(): number | null {
  try {
    const token = localStorage.getItem('access_token');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.user_id ?? null;
  } catch {
    return null;
  }
}

function generateTripDates(start: string, end: string): string[] {
  const dates: string[] = [];
  const current = new Date(start);
  const last = new Date(end);
  while (current <= last) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

export default function PollingPage() {
  const { toasts, showToast, dismissToast } = useToast();
  const { tripId } = useParams<{ tripId: string }>();
  const [tripName, setTripName] = useState('');
  const [tripDates, setTripDates] = useState<string[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const activePolls = polls.filter((p) => p.status === 'open');
  const acceptedPolls = polls.filter((p) => p.status === 'approved');
  const vetoedPolls = polls.filter((p) => p.status === 'vetoed');
  const [userVotes, setUserVotes] = useState<Record<number, boolean>>({});
  const [memberCount, setMemberCount] = useState(0);
  const [isLeader, setIsLeader] = useState(false);
  const [isViewer, setIsViewer] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNewPoll, setShowNewPoll] = useState(false);
  const [newPoll, setNewPoll] = useState(EMPTY_NEW_POLL);
  const [dateOpen, setDateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const headers = { Authorization: `Bearer ${token}` };
    const uid = getCurrentUserId();
    setCurrentUserId(uid);

    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/polls/`, { headers }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/members/`, { headers }),
    ])
      .then(async ([tripRes, pollsRes, membersRes]) => {
        if (!tripRes.ok) throw new Error('Trip not found');
        const tripData = await tripRes.json();
        const pollsData: Poll[] = pollsRes.ok ? await pollsRes.json() : [];
        const membersData = membersRes.ok ? await membersRes.json() : [];

        setTripName(tripData.name);
        setTripDates(generateTripDates(tripData.start_date, tripData.end_date));
        setPolls(pollsData);
        setMemberCount(membersData.length);

        const me = membersData.find((m: { user_id: number; role: string }) => m.user_id === Number(uid));
        setIsLeader(me?.role === 'leader');
        setIsViewer(me?.role === 'viewer');

        // fetch votes for each poll to determine current user's vote
        const voteMap: Record<number, boolean> = {};
        await Promise.all(
          pollsData.map(async (poll) => {
            const vRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/polls/${poll.id}/votes/`, { headers });
            if (vRes.ok) {
              const votes = await vRes.json();
              const myVote = votes.find((v: { user: number; choice: boolean }) => v.user === Number(uid));
              if (myVote !== undefined) voteMap[poll.id] = myVote.choice;
            }
          })
        );
        setUserVotes(voteMap);
      })
      .catch(() => setError('Could not load polls.'))
      .finally(() => setLoading(false));
  }, [tripId]);

  async function handleVote(pollId: number, choice: boolean) {
    const token = localStorage.getItem('access_token');
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/polls/${pollId}/votes/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ user: currentUserId, choice }),
    });
    if (res.ok) {
      setUserVotes((prev) => ({ ...prev, [pollId]: choice }));
      setPolls((prev) =>
        prev.map((p) =>
          p.id === pollId
            ? { ...p, yes_count: choice ? p.yes_count + 1 : p.yes_count, no_count: !choice ? p.no_count + 1 : p.no_count }
            : p
        )
      );
    }
  }

  async function handleDecide(pollId: number, decision: 'approved' | 'vetoed') {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/polls/${pollId}/decide/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ decision }),
      });
      if (res.ok) {
          if (decision === 'vetoed') {
              setPolls((prev) => prev.filter((p) => p.id !== pollId));
              showToast('Poll rejected and deleted.');
          } else {
              setPolls((prev) => prev.map((p) => p.id === pollId ? { ...p, status: decision } : p));
              showToast('Poll approved!');
          }
      } else {
          showToast('Failed to update poll.', 'error');
      }
  }

  async function handleSubmitNewPoll() {
      if (!newPoll.name.trim() || !newPoll.date) return;

      if (newPoll.tied) {
          if (!newPoll.start_time || !newPoll.end_time) {
              showToast('Start time and end time are required for activity-tied polls.', 'error');
              return;
          }
          if (newPoll.start_time >= newPoll.end_time) {
              showToast('Start time must be before end time.', 'error');
              return;
          }
      }

      setSubmitting(true);
      const token = localStorage.getItem('access_token');
      const body: Record<string, string | number | boolean | null> = {
          name: newPoll.name.trim(),
          desc: newPoll.desc.trim(),
          tied_to_activity: newPoll.tied,
          date: newPoll.date,
          creator: currentUserId,
          start_time: newPoll.start_time || null,
          end_time: newPoll.end_time || null,
      };
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/polls/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
      });
        if (res.ok) {
            const created: Poll = await res.json();
            setPolls((prev) => [...prev, created]);
            setNewPoll(EMPTY_NEW_POLL);
            setShowNewPoll(false);
            showToast('Poll created successfully!');
        } else {
            const json = await res.json();
            showToast(json.error || 'Failed to create poll.', 'error');
        }
      setSubmitting(false);
  }

  const [pollPendingDelete, setPollPendingDelete] = useState<number | null>(null);

  async function handleDeletePoll(pollId: number) {
    const token = localStorage.getItem('access_token');
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${tripId}/polls/${pollId}/delete/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
        setPolls((prev) => prev.filter((p) => p.id !== pollId));
    }
    setPollPendingDelete(null);
  }


  function handleCloseNewPoll() {
    setNewPoll(EMPTY_NEW_POLL);
    setDateOpen(false);
    setShowNewPoll(false);
  }

  if (loading) return <p className='text-slate-600'>Loading...</p>;
  if (error) return <p className='text-slate-600'>{error}</p>;


  return (
    <>
    <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    <div className='text-black'>
      <Link href={`/trips/${tripId}`} className='hover:underline'>
        <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
          {tripName}
        </h1>
      </Link>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Polling</h2>

      {/* Leader panel */}
      {isLeader && (
        <div className='flex items-start gap-3 rounded-xl border border-[#b2dbd7] bg-[#f0fafa] px-5 py-4 mb-6'>
          <span className='text-yellow-500 text-lg leading-none mt-0.5'>👑</span>
          <div>
            <p className='text-sm font-semibold text-[#2a9d8f]'>Leader Moderation Panel</p>
            <p className='text-sm text-[#2a9d8f] mt-0.5'>
              You have final authority to approve or veto proposals.
            </p>
          </div>
        </div>
      )}

      {/* Active Polls Display */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>        <div className='flex items-center justify-between mb-6'>
          <p className='text-base font-semibold text-slate-800'>Create a New Poll</p>
          {!isViewer && (
            <button
              type='button'
              onClick={() => setShowNewPoll(true)}
              className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#00b5a2]'
            >
              <span className='text-lg leading-none'>+</span>
              Create Poll
            </button>
          )}
        </div>

        {polls.length === 0 ? (
          <p className='text-sm text-slate-500'>There are currently no polls.</p>
        ) : (
          <div className='space-y-4'>
            {activePolls.map((poll) => {
              const unanswered = Math.max(0, memberCount - poll.yes_count - poll.no_count);
              const myVote = userVotes[poll.id];
              const hasVoted = poll.id in userVotes;

              return (
                <div key={poll.id} className='rounded-xl border border-gray-200 p-5'>
                  <div className='flex items-start justify-between gap-4 mb-1'>
                    <h3 className='text-base font-bold text-slate-900'>{poll.name}</h3>
                    <StatusBadge status={poll.status} />
                  </div>

                  <p className='text-sm text-slate-500 mb-3'>{poll.desc}</p>

                  <div className='flex items-center gap-4 text-sm text-slate-500 mb-4'>
                    <span className='flex items-center gap-1'>
                      <CalendarIcon className='h-4 w-4' />
                      {poll.date}
                    </span>
                    {poll.start_time && (
                      <span className='flex items-center gap-1'>
                        <ClockIcon className='h-4 w-4' />
                        {poll.start_time}
                      </span>
                    )}
                  </div>

                  <div className='border-t border-gray-100 pt-4'>
                    <div className='flex items-center gap-4 text-sm font-medium'>
                      <span className='flex items-center gap-1.5 text-slate-700'>
                        <ThumbUpIcon className='h-5 w-5 text-[#00c8b3]' />
                        {poll.yes_count}
                      </span>
                      <span className='flex items-center gap-1.5 text-slate-700'>
                        <ThumbDownIcon className='h-5 w-5 text-rose-400' />
                        {poll.no_count}
                      </span>
                      {unanswered > 0 && (
                        <span className='text-slate-500'>
                          Unanswered <span className='font-semibold text-slate-700'>{unanswered}</span>
                        </span>
                      )}
                    </div>

                    {/* Voting buttons */}
                    {poll.status === 'open' && !hasVoted && !isViewer &&(
                      <div className='flex items-center gap-3 mt-4'>
                        <button type='button' onClick={() => handleVote(poll.id, true)}
                          className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#00b5a2]'>
                          <CheckCircleIcon className='h-4 w-4' /> Yes
                        </button>
                        <button type='button' onClick={() => handleVote(poll.id, false)}
                          className='flex items-center gap-1.5 rounded-lg bg-rose-400 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500'>
                          <XCircleIcon className='h-4 w-4' /> No
                        </button>
                      </div>
                    )}
                    {poll.status === 'open' && hasVoted && (
                      <p className='mt-3 text-sm text-slate-500'>
                        You voted <span className='font-semibold'>{myVote ? 'Yes' : 'No'}</span>
                      </p>
                    )}

                    {/* Leader controls */}
                    {isLeader && poll.status === 'open' && (
                        <div className='mt-4'>
                            <p className='text-xs font-semibold text-slate-600 mb-2'>Leader Controls</p>
                            <div className='flex items-center gap-3'>
                                <button
                                    type='button'
                                    onClick={() => handleDecide(poll.id, 'approved')}
                                    className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#00b5a2]'>
                                    <CheckCircleIcon className='h-4 w-4' /> Approve
                                </button>
                                <button
                                    type='button'
                                    onClick={() => setPollPendingDelete(poll.id)}
                                    className='flex items-center gap-1.5 rounded-lg bg-rose-400 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500'>
                                    <XCircleIcon className='h-4 w-4' /> Reject
                                </button>
                            </div>
                        </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Display accepted trips*/}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
        <div className='flex items-center justify-between mb-6'>
          <p className='text-base font-semibold text-slate-800'>View Accepted Polls</p>
        </div>

        {acceptedPolls.length === 0 ? (
          <p className='text-sm text-slate-500'>There are currently no polls.</p>
        ) : (
          <div className='space-y-4'>
            {acceptedPolls.map((poll) => {
              const myVote = userVotes[poll.id];
              const hasVoted = poll.id in userVotes;

              return (
                <div key={poll.id} className='rounded-xl border border-gray-200 p-5'>
                  <div className='flex items-start justify-between gap-4 mb-1'>
                    <h3 className='text-base font-bold text-slate-900'>{poll.name}</h3>
                  </div>

                  <p className='text-sm text-slate-500 mb-3'>{poll.desc}</p>

                  <div className='flex items-center gap-4 text-sm text-slate-500 mb-4'>
                    <span className='flex items-center gap-1'>
                      <CalendarIcon className='h-4 w-4' />
                      {poll.date}
                    </span>
                    {poll.start_time && (
                      <span className='flex items-center gap-1'>
                        <ClockIcon className='h-4 w-4' />
                        {poll.start_time}
                      </span>
                    )}
                  </div>

                  <div className='border-t border-gray-100 pt-4'>
                    <div className='flex items-center gap-4 text-sm font-medium'>
                      <span className='flex items-center gap-1.5 text-slate-700'>
                        <ThumbUpIcon className='h-5 w-5 text-[#00c8b3]' />
                        {poll.yes_count}
                      </span>
                      <span className='flex items-center gap-1.5 text-slate-700'>
                        <ThumbDownIcon className='h-5 w-5 text-rose-400' />
                        {poll.no_count}
                      </span>
                    </div>
                    {poll.status === 'open' && hasVoted && (
                      <p className='mt-3 text-sm text-slate-500'>
                        You voted <span className='font-semibold'>{myVote ? 'Yes' : 'No'}</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Poll Modal */}
      {showNewPoll && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4' onClick={handleCloseNewPoll}>
          <div className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto' onClick={(e) => e.stopPropagation()}>
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>New Poll</h3>
              <button type='button' onClick={handleCloseNewPoll}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'>
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            <div className='space-y-4'>
              <Field label='Poll Question'>
                <input type='text' value={newPoll.name}
                  onChange={(e) => setNewPoll({ ...newPoll, name: e.target.value })}
                  placeholder='Enter Poll Question' className={inputCls} />
              </Field>

              <Field label='Poll Details'>
                <input type='text' value={newPoll.desc}
                  onChange={(e) => setNewPoll({ ...newPoll, desc: e.target.value })}
                  placeholder='Enter Details' className={inputCls} />
              </Field>

              <Field label='Is this activity tied to an activity?'>
                <div className='space-y-4'>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="tied" checked={newPoll.tied === true}
                    onChange={() => setNewPoll({ ...newPoll, tied: true})} />
                    Yes
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="tied" checked={newPoll.tied === false}
                    onChange={() => setNewPoll({ ...newPoll, tied: false})} />
                    No
                  </label>
                </div>
              </Field>

              <Field label='Event Date'>
                <div className='relative'>
                  <button type='button' onClick={() => setDateOpen((v) => !v)}
                    className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'>
                    {newPoll.date || 'Select a date'}
                    <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform ${dateOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {dateOpen && (
                    <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10 max-h-40 overflow-y-auto'>
                      {tripDates.map((d) => (
                        <button key={d} type='button'
                          onClick={() => { setNewPoll({ ...newPoll, date: d }); setDateOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition ${newPoll.date === d ? 'bg-[#00c8b3] text-white' : 'text-slate-700 hover:bg-gray-50'}`}>
                          {d}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </Field>

              <Field label='Start Time (optional if not tied to activity)'>
                  <input
                      type='time'
                      value={newPoll.start_time}
                      onChange={(e) => setNewPoll({ ...newPoll, start_time: e.target.value })}
                      required={newPoll.tied}
                      className={inputCls}
                  />
                  {newPoll.tied && !newPoll.start_time && (
                      <p className='text-xs text-red-500 mt-1'>Required for activity-tied polls</p>
                  )}
              </Field>

              <Field label='End Time (optional if not tied to activity)'>
                  <input
                      type='time'
                      value={newPoll.end_time}
                      onChange={(e) => setNewPoll({ ...newPoll, end_time: e.target.value })}
                      required={newPoll.tied}
                      className={inputCls}
                  />
                  {newPoll.tied && !newPoll.end_time && (
                      <p className='text-xs text-red-500 mt-1'>Required for activity-tied polls</p>
                  )}
              </Field>
            </div>

            <div className='mt-6 flex items-center justify-end gap-2'>
              <button type='button' onClick={handleCloseNewPoll}
                className='rounded-lg bg-[#a07878] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#8f6868]'>
                Cancel
              </button>
              <button type='button' onClick={handleSubmitNewPoll} disabled={submitting}
                className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2] disabled:opacity-50'>
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {pollPendingDelete !== null && (
          <div
              className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
              onClick={() => setPollPendingDelete(null)}
          >
              <div
                  className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'
                  onClick={(e) => e.stopPropagation()}
              >
                  <div className='flex items-start justify-between gap-4'>
                      <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                          Are you sure you want to reject this poll?
                      </h3>
                      <button
                          type='button'
                          onClick={() => setPollPendingDelete(null)}
                          className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'
                      >
                          <XMarkIcon className='h-4 w-4' />
                      </button>
                  </div>
                  <p className='mt-4 text-sm text-slate-700'>
                      This poll will be permanently deleted and cannot be undone.
                  </p>
                  <div className='mt-5 flex items-center justify-end gap-2'>
                      <button
                          type='button'
                          onClick={() => setPollPendingDelete(null)}
                          className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
                      >
                          Cancel
                      </button>
                      <button
                          type='button'
                          onClick={() => handleDeletePoll(pollPendingDelete)}
                          className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
                      >
                          Yes, delete it
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
    </>
  );
}

const inputCls = 'w-full rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className='block text-sm font-medium text-slate-800 mb-1'>{label}</label>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: PollStatus }) {
  const styles: Record<PollStatus, string> = {
    open: 'border-yellow-300 text-yellow-600',
    approved: 'border-green-300 text-green-600',
    vetoed: 'border-rose-300 text-rose-500',
  };
  const labels: Record<PollStatus, string> = { open: 'Open', approved: 'Approved', vetoed: 'Vetoed' };
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={1.5}>
      <path strokeLinecap='round' strokeLinejoin='round' d='M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5' />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={1.5}>
      <path strokeLinecap='round' strokeLinejoin='round' d='M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' />
    </svg>
  );
}

function ThumbUpIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={1.5}>
      <path strokeLinecap='round' strokeLinejoin='round' d='M6.633 10.5c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 012.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 00.322-1.672V3a.75.75 0 01.75-.75A2.25 2.25 0 0116.5 4.5c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 01-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 00-1.423-.23H5.904M14.25 9h2.25M5.904 18.75c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 01-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 10.203 4.167 9.75 5 9.75h1.053c.472 0 .745.556.5.96a8.958 8.958 0 00-1.302 4.665c0 1.194.232 2.333.654 3.375z' />
    </svg>
  );
}

function ThumbDownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={1.5}>
      <path strokeLinecap='round' strokeLinejoin='round' d='M7.5 15h2.25m8.024-9.75c.011.05.028.1.052.148.591 1.2.924 2.55.924 3.977a8.96 8.96 0 01-.999 4.125m.023-8.25c-.076-.365.183-.75.575-.75h.908c.889 0 1.713.518 1.972 1.368.339 1.11.521 2.287.521 3.507 0 1.553-.295 3.036-.831 4.398C20.613 14.547 19.833 15 19 15h-1.053c-.472 0-.745-.556-.5-.96a8.95 8.95 0 00.303-.54m.023-8.25H16.48a4.5 4.5 0 01-1.423-.23l-3.114-1.04a4.5 4.5 0 00-1.423-.23H6.504c-.618 0-1.217.247-1.605.729A11.95 11.95 0 002.25 12c0 .434.023.863.068 1.285C2.427 14.306 3.346 15 4.372 15h3.126c.618 0 .991.724.725 1.282A7.471 7.471 0 007.5 19.5a2.25 2.25 0 002.25 2.25.75.75 0 00.75-.75v-.633c0-.573.11-1.14.322-1.672.304-.76.93-1.33 1.653-1.715a9.04 9.04 0 002.861-2.4c.498-.634 1.226-1.08 2.032-1.08h.384' />
    </svg>
  );
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
      <path strokeLinecap='round' strokeLinejoin='round' d='M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
    </svg>
  );
}

function XCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
      <path strokeLinecap='round' strokeLinejoin='round' d='M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
    </svg>
  );
}
