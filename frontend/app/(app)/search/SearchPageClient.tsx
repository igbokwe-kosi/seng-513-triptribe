'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function SearchPageClient() {
    const [query, setQuery] = useState('');
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!query) return;

        try {
            setLoading(true);
            setError('');

            const res = await fetch(`/api/country?q=${query}`);
            if (!res.ok) throw new Error();

            const result = await res.json();
            setData(result);
        } catch {
            setError('Location not found');
            setData(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className='mx-auto w-full max-w-400 pb-28'>
            <div className='grid gap-8 lg:grid-cols-2 lg:gap-16'>
                {/* LEFT SIDE */}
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
                        <p>Research and find information of popular destinations to visit.</p>
                        <p>
                            Pin places you want to visit or send requests to friends and family.
                        </p>
                    </div>
                </div>

                {/* RIGHT SIDE SEARCH */}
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
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className='w-full rounded-full border border-slate-300 bg-[#f7f7f7] py-3 pl-4 pr-14 text-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]/40'
                        />

                        <button
                            type='button'
                            onClick={handleSearch}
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

            {/* RESULTS */}
            <div className='mt-12 rounded-3xl border border-slate-200 bg-[#e9f3f5] p-5'>
                <div className='rounded-2xl bg-[#f7f7f7] px-4 py-4 text-md text-slate-700'>
                    {/* Loading */}
                    {loading && <p>Loading...</p>}

                    {/* Error */}
                    {error && <p className='text-red-500'>{error}</p>}

                    {/* Default */}
                    {!data && !loading && !error && (
                        <p>Try searching "Canada" or "Indonesia"</p>
                    )}

                    {/* Data */}
                    {data && (
                        <div className='space-y-6'>
                            {/* Country Name */}
                            <h2 className='text-2xl font-bold text-slate-900'>{data.name}</h2>


                            {/* Emergency & Safety Info */}
                            <details className='rounded-xl border border-slate-200 bg-white p-4' open>
                                <summary className='cursor-pointer font-semibold text-slate-900'>
                                    ⚠ Emergency & Safety Info
                                </summary>

                                <div className='mt-3 space-y-2 text-sm text-slate-700'>
                                    <p>
                                        <strong>Contacts:</strong> {data.safety.sources}
                                    </p>
                                    <p>
                                        <strong>Risk Areas:</strong> {data.safety.locations}
                                    </p>
                                    <p>
                                        <strong>Precautions:</strong> {data.safety.precautions}
                                    </p>
                                </div>
                            </details>

                            {/* Locations */}
                            <details className='rounded-xl border border-slate-200 bg-white p-4'>
                                <summary className='cursor-pointer font-semibold text-slate-900'>
                                    Locations
                                </summary>

                                <div className='mt-3 space-y-4'>
                                    {data.locations.map((loc: any, index: number) => (
                                        <div
                                            key={index}
                                            className='rounded-xl border border-slate-200 bg-white p-4'
                                        >
                                            <h3 className='font-semibold text-slate-900'>{loc.name}</h3>
                                            <p className='text-sm text-slate-600 mt-1'>{loc.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </details>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
