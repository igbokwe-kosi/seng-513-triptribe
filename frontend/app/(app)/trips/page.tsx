'use client';

import Image from 'next/image';
import { useState } from 'react';

interface Trip {
  id: number;
  title: string;
  image: string;
}

const trips: Trip[] = [
  {
    id: 1,
    title: 'Spring Break Beach Vacation',
    image: '/trips/trip-image--1.png',
  },
  {
    id: 2,
    title: 'Summer Family Trip',
    image: '/trips/trip-image--2.png',
  },
  {
    id: 3,
    title: 'Toronto Long Weekend',
    image: '/trips/trip-image--3.png',
  },
];

export default function TripsPage() {
  const [joinCode, setJoinCode] = useState('');

  return (
    <main className=''>
      <div className='flex justify-between items-start mb-8'>
        <div>
          <h1
            className='text-4xl font-bold mb-1 font-serif'
          >
            Trips
          </h1>
          <p className='text-gray-600 text-sm'>
            Explore current planned trips or create a new trip
          </p>
          <button className='mt-4 bg-cyan-500 hover:bg-cyan-600 text-white font-medium py-2 px-5 rounded-full text-sm'>
            Create Trip
          </button>
        </div>
        <div className='ml-auto'>
          <p className='text-xs font-semibold mb-2 text-gray-700'>
            Have a Join Code? Enter it here
          </p>
          <div className='relative'>
            <input
              type='text'
              placeholder='Value'
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  console.log('Search with code:', joinCode);
                }
              }}
              className='w-52 pl-4 pr-10 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm'
            />
            <svg
              className='absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Outer bordered container */}
      <div className='border border-gray-200 rounded-xl bg-white/50 p-4'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {trips.map((trip) => (
            <div
              key={trip.id}
              className='bg-white border border-gray-200 rounded-xl overflow-hidden cursor-pointer hover:shadow-md transition-shadow'
            >
              <div className='relative w-full h-56 overflow-hidden'>
                <Image
                  src={trip.image}
                  alt={trip.title}
                  fill
                  className='object-cover'
                />
              </div>
              <div className='py-4 px-3'>
                <h3
                  className='text-base font-semibold text-center text-gray-800 font-serif'
                >
                  {trip.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
