'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const MOCK_TRIPS: Record<
  string,
  {
    title: string;
    startDate: string;
    endDate: string;
    location: string;
    image: string;
    travelers: string[];
  }
> = {
  '1': {
    title: 'Spring Break Beach Vacation Planning',
    startDate: 'March 5',
    endDate: 'March 12',
    location: 'Cancun, Mexico',
    image: '/trips/trip-image--1.png',
    travelers: ['John', 'Jane', 'Bob', 'Alice'],
  },
  '2': {
    title: 'Summer Family Trip',
    startDate: 'July 1',
    endDate: 'July 10',
    location: 'Orlando, Florida',
    image: '/trips/trip-image--2.png',
    travelers: ['John', 'Jane'],
  },
  '3': {
    title: 'Toronto Long Weekend',
    startDate: 'May 17',
    endDate: 'May 20',
    location: 'Toronto, Canada',
    image: '/trips/trip-image--3.png',
    travelers: ['John', 'Bob'],
  },
};

export default function TripDetailPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const trip = MOCK_TRIPS[tripId];

  if (!trip) {
    return <p className='text-slate-600'>Trip not found.</p>;
  }

  return (
    <div>
      {/* Header */}
      <h1 className='text-3xl sm:text-5xl font-bold font-serif mb-3 tracking-[-8%]'>
        {trip.title}
      </h1>
      <p className='text-sm font-semibold text-slate-800'>
        {trip.startDate} - {trip.endDate}
      </p>
      <p className='text-sm font-semibold text-slate-800 mb-4'>
        {trip.location}
      </p>
      <p className='text-sm text-slate-600 mb-6'>
        Explore your current plans and make any changes.
      </p>
      <button
        type='button'
        className='rounded-full bg-[#00c8b3] px-6 py-3 text-sm font-medium text-slate-900 transition hover:bg-[#33d3c2] mb-10'
      >
        Edit Trip Details
      </button>

      {/* Photo + Plan Overview */}
      <div className='flex flex-col sm:flex-row gap-6 sm:gap-10 items-start'>
        {/* Trip photo card */}
        <div className='w-full sm:w-123 shrink-0 bg-white border border-gray-200 overflow-hidden px-3 pt-5'>
          <div className='relative w-full h-48 sm:h-56 overflow-hidden'>
            <Image
              src={trip.image}
              alt={trip.title}
              fill
              className='object-cover'
            />
          </div>
          <div className='py-4 px-3'>
            <p className='text-base font-semibold text-center text-gray-800 font-serif'>
              {trip.title.replace(' Planning', '')}
            </p>
          </div>
        </div>

        {/* Plan Overview */}
        <div>
          <h2 className='text-2xl tracking-[-2.5%] font-bold font-serif mb-4'>
            Plan Overview
          </h2>
          <p className='text-sm font-semibold text-slate-800 mb-2'>Travelers</p>
          <ul className='space-y-0.5'>
            {trip.travelers.map((name) => (
              <li key={name} className='text-sm text-slate-700'>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Section cards */}
      <div className='mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        {[
          {
            title: 'Members',
            description: 'View and Edit Trip Members',
            image: '/trips/trip-image--members.svg',
            href: `/trips/${tripId}/members`,
          },
          {
            title: 'Flights and Accommodations',
            description: 'View and Edit Flight and Accommodations Planning',
            image: '/trips/trip-image--flights.svg',
            href: `/trips/${tripId}/flights-and-accommodations`,
          },
          {
            title: 'Itinerary',
            description: 'View and Edit Timeline of Trip',
            image: '/trips/trip-image--itinerary.svg',
            href: `/trips/${tripId}/itinerary`,
          },
          {
            title: 'Polling',
            description: 'Vote on Current Polls and View Past Polls',
            image: '/trips/trip-image--polling.svg',
            href: `/trips/${tripId}/polling`,
          },
        ].map((section) => (
          <Link
            key={section.title}
            href={section.href}
            className='bg-[#e8f0f2] rounded-2xl pt-4 px-4 flex flex-col justify-between hover:shadow-md transition-shadow'
          >
            <div>
              <h3 className='text-base font-bold text-slate-900'>
                {section.title}
              </h3>
              <p className='text-sm text-slate-500 mt-1'>
                {section.description}
              </p>
            </div>
            <div className='relative w-full h-44 rounded-2xl overflow-hidden'>
              <Image
                src={section.image}
                alt={section.title}
                fill
                className=''
              />
            </div>
          </Link>
        ))}
      </div>

      {/* Location Pins */}
      <div className='mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between px-6 sm:px-12 py-10 gap-6'>
        <div>
          <h2 className='text-3xl sm:text-4xl font-bold mb-3 tracking-[-2%]'>
            Location Pins
          </h2>
          <p className='text-sm text-slate-500 mb-6'>
            View current pins and pin new attractions, restaurants and more
          </p>
          <Link
            href={`/trips/${tripId}/map`}
            className='rounded-xl bg-[#00c8b3] px-4 py-3 text-md tracking-[-0.5%] font-bold text-black transition hover:bg-[#33d3c2] inline-block'
          >
            View Map
          </Link>
        </div>
        <div className='bg-[#E5F4FF] px-16 sm:px-80 py-16 sm:py-48 self-stretch sm:self-auto flex items-center justify-center'>
          <Image
            src='/trips/trip-image--location-pin.png'
            alt='Location pin'
            className=''
            width={91}
            height={129}
          />
        </div>
      </div>
    </div>
  );
}
