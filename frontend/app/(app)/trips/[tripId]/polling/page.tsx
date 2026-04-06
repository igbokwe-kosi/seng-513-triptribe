'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ChevronDownIcon, TrashIcon, XMarkIcon } from '@heroicons/react/20/solid';

// Simulated logged-in user
const CURRENT_USER_ID = '1'; // johndoey — Leader for all mock trips

type Role = 'Leader' | 'Member' | 'Viewer';
type PollStatus = 'Pending' | 'Approved' | 'Rejected';
type PollType = 'Yes/No' | '2 Options' | '4 Options';

const EMPTY_NEW_POLL = {
  pollType: 'Yes/No' as PollType,
  question: '',
  details: '',
  pollOptions: ['', '', '', ''] as string[],
  isItineraryEvent: 'No' as 'Yes' | 'No',
  eventDate: '',
  eventName: '',
  eventTime: '',
  eventLocation: '',
  additionalDetails: '',
};

type Poll = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  status: PollStatus;
  yesVotes: number;
  noVotes: number;
  unanswered: number;
  userVote: 'yes' | 'no' | null;
};

const MOCK_TRIPS: Record<
  string,
  {
    title: string;
    dates: string[];
    members: { id: string; role: Role }[];
  }
> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    dates: ['March 5', 'March 6', 'March 7', 'March 8', 'March 9', 'March 10', 'March 11', 'March 12'],
    members: [
      { id: '1', role: 'Leader' },
      { id: '2', role: 'Member' },
      { id: '3', role: 'Member' },
      { id: '4', role: 'Member' },
    ],
  },
  '2': {
    title: 'Summer Family Trip',
    dates: ['July 1', 'July 2', 'July 3', 'July 4', 'July 5'],
    members: [
      { id: '1', role: 'Leader' },
      { id: '2', role: 'Member' },
    ],
  },
  '3': {
    title: 'Toronto Long Weekend',
    dates: ['May 17', 'May 18', 'May 19', 'May 20'],
    members: [
      { id: '1', role: 'Leader' },
      { id: '3', role: 'Member' },
    ],
  },
};

const MOCK_POLLS: Record<string, Poll[]> = {
  '1': [
    {
      id: '1',
      title: 'Visit the Tower',
      description: 'Amazing views of the city! We should go during sunset for the best experience.',
      date: '3/9/2026',
      time: '17:00',
      status: 'Pending',
      yesVotes: 3,
      noVotes: 0,
      unanswered: 2,
      userVote: null,
    },
    {
      id: '2',
      title: 'Day Trip to Mountain',
      description: 'Take a day trip to see Mountain',
      date: '3/10/2026',
      time: '08:00',
      status: 'Approved',
      yesVotes: 2,
      noVotes: 1,
      unanswered: 0,
      userVote: 'yes',
    },
  ],
  '2': [],
  '3': [],
};

export default function PollingPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  const [polls, setPolls] = useState<Poll[]>(MOCK_POLLS[tripId] ?? []);
  const [showNewPoll, setShowNewPoll] = useState(false);
  const [newPoll, setNewPoll] = useState(EMPTY_NEW_POLL);
  const [pollTypeOpen, setPollTypeOpen] = useState(false);
  const [itineraryOpen, setItineraryOpen] = useState(false);
  const [eventDateOpen, setEventDateOpen] = useState(false);
  const [pollPendingDelete, setPollPendingDelete] = useState<Poll | null>(null);

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  const isLeader =
    trip.members.find((m) => m.id === CURRENT_USER_ID)?.role === 'Leader';

  function confirmDelete() {
    if (!pollPendingDelete) return;
    setPolls((prev) => prev.filter((p) => p.id !== pollPendingDelete.id));
    setPollPendingDelete(null);
  }

  function handleSubmitNewPoll() {
    if (!newPoll.question.trim()) return;
    setPolls((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: newPoll.question,
        description: newPoll.details,
        date: newPoll.eventDate || '',
        time: newPoll.eventTime || '',
        status: 'Pending',
        yesVotes: 0,
        noVotes: 0,
        unanswered: trip.members.length,
        userVote: null,
      },
    ]);
    setNewPoll(EMPTY_NEW_POLL);
    setPollTypeOpen(false);
    setItineraryOpen(false);
    setEventDateOpen(false);
    setShowNewPoll(false);
  }

  function handleCloseNewPoll() {
    setNewPoll(EMPTY_NEW_POLL);
    setPollTypeOpen(false);
    setItineraryOpen(false);
    setEventDateOpen(false);
    setShowNewPoll(false);
  }

  function handleStatusChange(pollId: string, status: 'Approved' | 'Rejected') {
    setPolls((prev) =>
      prev.map((p) => (p.id === pollId ? { ...p, status } : p)),
    );
  }

  function handleVote(pollId: string, vote: 'yes' | 'no') {
    setPolls((prev) =>
      prev.map((p) => {
        if (p.id !== pollId || p.userVote !== null) return p;
        return {
          ...p,
          userVote: vote,
          yesVotes: vote === 'yes' ? p.yesVotes + 1 : p.yesVotes,
          noVotes: vote === 'no' ? p.noVotes + 1 : p.noVotes,
          unanswered: Math.max(0, p.unanswered - 1),
        };
      }),
    );
  }

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
        {trip.title}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Polling</h2>

      {/* Leader Moderation Panel */}
      {isLeader && (
        <div className='flex items-start gap-3 rounded-xl border border-[#b2dbd7] bg-[#f0fafa] px-5 py-4 mb-6'>
          <span className='text-yellow-500 text-lg leading-none mt-0.5'>👑</span>
          <div>
            <p className='text-sm font-semibold text-[#2a9d8f]'>
              Leader Moderation Panel
            </p>
            <p className='text-sm text-[#2a9d8f] mt-0.5'>
              You have final authority to approve or reject proposals. Use
              tie-break voting when votes are tied.
            </p>
          </div>
        </div>
      )}

      {/* Main card */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6'>
        <div className='flex items-center justify-between mb-6'>
          <p className='text-base font-semibold text-slate-800'>
            Create a New Poll
          </p>
          <button
            type='button'
            onClick={() => setShowNewPoll(true)}
            className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#00b5a2]'
          >
            <span className='text-lg leading-none'>+</span>
            Create Poll
          </button>
        </div>

        {/* Poll list */}
        {polls.length === 0 ? (
          <p className='text-sm text-slate-500'>
            There are currently no polls.
          </p>
        ) : (
          <div className='space-y-4'>
            {polls.map((poll) => (
              <div
                key={poll.id}
                className='rounded-xl border border-gray-200 p-5'
              >
                {/* Title row */}
                <div className='flex items-start justify-between gap-4 mb-1'>
                  <h3 className='text-base font-bold text-slate-900'>
                    {poll.title}
                  </h3>
                  <div className='flex items-center gap-2 shrink-0'>
                    <StatusBadge status={poll.status} />
                    <button
                      type='button'
                      onClick={() => setPollPendingDelete(poll)}
                      className='text-slate-400 hover:text-rose-500 transition'
                    >
                      <TrashIcon className='h-4 w-4' />
                    </button>
                  </div>
                </div>

                {/* Description */}
                <p className='text-sm text-slate-500 mb-3'>
                  {poll.description}
                </p>

                {/* Date + Time */}
                <div className='flex items-center gap-4 text-sm text-slate-500 mb-4'>
                  <span className='flex items-center gap-1'>
                    <CalendarIcon className='h-4 w-4' />
                    {poll.date}
                  </span>
                  <span className='flex items-center gap-1'>
                    <ClockIcon className='h-4 w-4' />
                    {poll.time}
                  </span>
                </div>

                {/* Votes */}
                <div className='border-t border-gray-100 pt-4'>
                  <div className='flex items-center gap-4 text-sm font-medium'>
                    <span className='flex items-center gap-1.5 text-slate-700'>
                      <ThumbUpIcon className='h-5 w-5 text-[#00c8b3]' />
                      {poll.yesVotes}
                    </span>
                    <span className='flex items-center gap-1.5 text-slate-700'>
                      <ThumbDownIcon className='h-5 w-5 text-rose-400' />
                      {poll.noVotes}
                    </span>
                    {poll.unanswered > 0 && (
                      <span className='text-slate-500'>
                        Unanswered{' '}
                        <span className='font-semibold text-slate-700'>
                          {poll.unanswered}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Voting buttons — Pending polls not yet voted on */}
                  {poll.status === 'Pending' && poll.userVote === null && (
                    <div className='flex items-center gap-3 mt-4'>
                      <button
                        type='button'
                        onClick={() => handleVote(poll.id, 'yes')}
                        className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#00b5a2]'
                      >
                        <CheckCircleIcon className='h-4 w-4' />
                        Yes
                      </button>
                      <button
                        type='button'
                        onClick={() => handleVote(poll.id, 'no')}
                        className='flex items-center gap-1.5 rounded-lg bg-rose-400 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500'
                      >
                        <XCircleIcon className='h-4 w-4' />
                        No
                      </button>
                    </div>
                  )}
                  {/* Leader controls — Pending polls only */}
                  {isLeader && poll.status === 'Pending' && (
                    <div className='mt-4'>
                      <p className='text-xs font-semibold text-slate-600 mb-2'>
                        Leader Controls
                      </p>
                      <div className='flex items-center gap-3'>
                        <button
                          type='button'
                          onClick={() => handleStatusChange(poll.id, 'Approved')}
                          className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#00b5a2]'
                        >
                          <CheckCircleIcon className='h-4 w-4' />
                          Approve
                        </button>
                        <button
                          type='button'
                          onClick={() => handleStatusChange(poll.id, 'Rejected')}
                          className='flex items-center gap-1.5 rounded-lg bg-rose-400 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500'
                        >
                          <XCircleIcon className='h-4 w-4' />
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {pollPendingDelete ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={() => setPollPendingDelete(null)}
        >
          <div
            className='w-full max-w-sm rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-6 shadow-xl'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-start justify-between gap-4 mb-3'>
              <h3 className='text-lg font-bold text-slate-900'>
                Are you sure you want to delete?
              </h3>
              <button
                type='button'
                onClick={() => setPollPendingDelete(null)}
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5'
              >
                <XMarkIcon className='h-4 w-4' />
              </button>
            </div>
            <p className='text-sm text-slate-700 mb-5'>
              If you delete you cannot undo changes.
            </p>
            <div className='flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={() => setPollPendingDelete(null)}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmDelete}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* New Poll Modal */}
      {showNewPoll ? (
        <div
          className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'
          onClick={handleCloseNewPoll}
        >
          <div
            className='w-full max-w-md rounded-2xl bg-[#AED6D2] p-6 shadow-xl max-h-[90vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between mb-5'>
              <h3 className='text-xl font-bold text-slate-900'>New Poll</h3>
              <button
                type='button'
                onClick={handleCloseNewPoll}
                className='inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/10'
              >
                <XMarkIcon className='h-5 w-5' />
              </button>
            </div>

            <div className='space-y-4'>
              {/* Poll Type */}
              <Field label='Poll Type'>
                <div className='relative'>
                  <button
                    type='button'
                    onClick={() => setPollTypeOpen((v) => !v)}
                    className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  >
                    {newPoll.pollType}
                    <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform ${pollTypeOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {pollTypeOpen && (
                    <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10'>
                      {(['Yes/No', '2 Options', '4 Options'] as PollType[]).map((opt) => (
                        <button
                          key={opt}
                          type='button'
                          onClick={() => { setNewPoll({ ...newPoll, pollType: opt, pollOptions: ['', '', '', ''] }); setPollTypeOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition ${newPoll.pollType === opt ? 'bg-[#00c8b3] text-white' : 'text-slate-700 hover:bg-gray-50'}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </Field>

              {/* Poll Question */}
              <Field label='Poll Question'>
                <input
                  type='text'
                  value={newPoll.question}
                  onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                  placeholder='Enter Poll Question'
                  className={inputCls}
                />
              </Field>

              {/* Poll Details */}
              <Field label='Poll Details'>
                <input
                  type='text'
                  value={newPoll.details}
                  onChange={(e) => setNewPoll({ ...newPoll, details: e.target.value })}
                  placeholder='Enter Event Details'
                  className={inputCls}
                />
              </Field>

              {/* Options for 2 Options / 4 Options poll types */}
              {(newPoll.pollType === '2 Options' ? [0, 1] : newPoll.pollType === '4 Options' ? [0, 1, 2, 3] : []).map((i) => (
                <Field key={i} label={`Option ${i + 1}`}>
                  <input
                    type='text'
                    value={newPoll.pollOptions[i]}
                    onChange={(e) => {
                      const updated = [...newPoll.pollOptions];
                      updated[i] = e.target.value;
                      setNewPoll({ ...newPoll, pollOptions: updated });
                    }}
                    placeholder={`Enter Option ${i + 1}`}
                    className={inputCls}
                  />
                </Field>
              ))}

              {/* Related to itinerary? */}
              <Field label='Is the Poll related to an itinerary event?'>
                <div className='relative'>
                  <button
                    type='button'
                    onClick={() => setItineraryOpen((v) => !v)}
                    className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                  >
                    {newPoll.isItineraryEvent}
                    <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform ${itineraryOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {itineraryOpen && (
                    <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10'>
                      {(['No', 'Yes'] as const).map((opt) => (
                        <button
                          key={opt}
                          type='button'
                          onClick={() => { setNewPoll({ ...newPoll, isItineraryEvent: opt }); setItineraryOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm transition ${newPoll.isItineraryEvent === opt ? 'bg-[#00c8b3] text-white' : 'text-slate-700 hover:bg-gray-50'}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </Field>

              {/* Itinerary fields */}
              {newPoll.isItineraryEvent === 'Yes' && (
                <>
                  <div>
                    <p className='text-sm font-semibold text-slate-800 mb-0.5'>Itinerary Details</p>
                    <p className='text-xs text-slate-600'>Event will be automatically added to itinerary if all members agree.</p>
                  </div>

                  <Field label='Choose Event Date'>
                    <div className='relative'>
                      <button
                        type='button'
                        onClick={() => setEventDateOpen((v) => !v)}
                        className='w-full flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]'
                      >
                        {newPoll.eventDate || 'Select a date'}
                        <ChevronDownIcon className={`h-4 w-4 text-slate-500 transition-transform ${eventDateOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {eventDateOpen && (
                        <div className='absolute left-0 right-0 mt-1 rounded-xl bg-white shadow-lg overflow-hidden z-10 max-h-40 overflow-y-auto'>
                          {trip.dates.map((d) => (
                            <button
                              key={d}
                              type='button'
                              onClick={() => { setNewPoll({ ...newPoll, eventDate: d }); setEventDateOpen(false); }}
                              className={`w-full text-left px-4 py-2.5 text-sm transition ${newPoll.eventDate === d ? 'bg-[#00c8b3] text-white' : 'text-slate-700 hover:bg-gray-50'}`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </Field>

                  <Field label='Event Name'>
                    <input type='text' value={newPoll.eventName} onChange={(e) => setNewPoll({ ...newPoll, eventName: e.target.value })} placeholder='Enter Event Name' className={inputCls} />
                  </Field>
                  <Field label='Time'>
                    <input type='text' value={newPoll.eventTime} onChange={(e) => setNewPoll({ ...newPoll, eventTime: e.target.value })} placeholder='Enter Time' className={inputCls} />
                  </Field>
                  <Field label='Event Location'>
                    <input type='text' value={newPoll.eventLocation} onChange={(e) => setNewPoll({ ...newPoll, eventLocation: e.target.value })} placeholder='Enter Location' className={inputCls} />
                  </Field>
                  <Field label='Additional Details'>
                    <input type='text' value={newPoll.additionalDetails} onChange={(e) => setNewPoll({ ...newPoll, additionalDetails: e.target.value })} placeholder='Enter Event Details' className={inputCls} />
                  </Field>
                </>
              )}
            </div>

            <div className='mt-6 flex items-center justify-end gap-2'>
              <button type='button' onClick={handleCloseNewPoll} className='rounded-lg bg-[#a07878] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#8f6868]'>
                Cancel
              </button>
              <button type='button' onClick={handleSubmitNewPoll} className='rounded-lg bg-[#00c8b3] px-5 py-2 text-sm font-medium text-slate-900 transition hover:bg-[#00b5a2]'>
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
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
    Pending: 'border-yellow-300 text-yellow-600',
    Approved: 'border-green-300 text-green-600',
    Rejected: 'border-rose-300 text-rose-500',
  };
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {status}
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
