import type { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Search | TripTribe',
};

export default function SearchPage() {
  return (
    <section className='mx-auto w-full max-w-400 pb-28'>
      <div className='grid gap-8 lg:grid-cols-2 lg:gap-16'>
        <div className='space-y-6'>
          <h1 className='font-[Ibarra_Real_Nova,serif] text-6xl font-bold tracking-[-0.1em] text-slate-900'>
            Research
          </h1>

          <div className='space-y-5 text-md leading-tight text-slate-900'>
            <p>
              Unsure about where to go?
              <br />
              Want to know more about travel locations?
            </p>
            <p>
              Research and find information of popular destinations to visit.
            </p>
            <p>
              Pin places you want to visit or send requests to friends and
              family.
            </p>
          </div>
        </div>

        <div className='pt-1 lg:pt-17'>
          <label
            htmlFor='destination-search'
            className='mb-2 block text-md text-slate-900'
          >
            Start your search here
          </label>

          <div className='relative'>
            <input
              id='destination-search'
              name='destination-search'
              type='text'
              placeholder='Enter a destination'
              className='w-full rounded-full border border-slate-300 bg-[#f7f7f7] py-3 pl-4 pr-14 text-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]/40'
            />

            <button
              type='button'
              aria-label='Search'
              className='absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 transition hover:bg-slate-200'
            >
              <Image
                src='/icon-search.svg'
                alt='Search icon'
                width={16}
                height={16}
              />
            </button>
          </div>
        </div>
      </div>

      <div className='mt-12 rounded-3xl border border-slate-200 bg-[#e9f3f5] p-5'>
        <div className='rounded-2xl bg-[#f7f7f7] px-4 py-4 text-md text-slate-700'>
          Start your search
        </div>
      </div>
    </section>
  );
}
