'use client';

import { useParams } from 'next/navigation';

// Simulated logged-in user
const CURRENT_USER_ID = '1'; // johndoey — Leader for all mock trips

type Role = 'Leader' | 'Member' | 'Viewer';

const MOCK_TRIPS: Record<
  string,
  {
    title: string;
    members: { id: string; role: Role }[];
  }
> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    members: [
      { id: '1', role: 'Leader' },
      { id: '2', role: 'Member' },
      { id: '3', role: 'Member' },
      { id: '4', role: 'Member' },
    ],
  },
  '2': {
    title: 'Summer Family Trip',
    members: [
      { id: '1', role: 'Leader' },
      { id: '2', role: 'Member' },
    ],
  },
  '3': {
    title: 'Toronto Long Weekend',
    members: [
      { id: '1', role: 'Leader' },
      { id: '3', role: 'Member' },
    ],
  },
};

export default function PollingPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  if (!trip) return <p className='text-slate-600'>Trip not found.</p>;

  const isLeader =
    trip.members.find((m) => m.id === CURRENT_USER_ID)?.role === 'Leader';

  return (
    <div className='text-black'>
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-2 tracking-[-8%]'>
        {trip.title}
      </h1>
      <h2 className='text-lg font-bold text-slate-800 mb-6'>Polling</h2>

      {/* Leader Moderation Panel — only visible to the trip leader */}
      {isLeader && (
        <div className='flex items-start gap-3 rounded-xl border border-[#b2dbd7] bg-[#f0fafa] px-5 py-4 mb-6'>
          <span className='text-yellow-500 text-lg leading-none mt-0.5'>
            👑
          </span>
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
        <div className='flex items-center justify-between'>
          <p className='text-base font-semibold text-slate-800'>
            Create a New Poll
          </p>
          <button
            type='button'
            className='flex items-center gap-1.5 rounded-lg bg-[#00c8b3] px-4 py-2 text-sm font-semibold text-white  transition hover:bg-[#00b5a2]'
          >
            <span className='text-lg leading-none'>+</span>
            Create Poll
          </button>
        </div>
      </div>
    </div>
  );
}
