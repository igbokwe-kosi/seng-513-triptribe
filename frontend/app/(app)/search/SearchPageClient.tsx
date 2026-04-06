'use client';

import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { locations } from './locations';

export default function SearchPageClient() {
    const [query, setQuery] = useState('');
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const allCategories = Array.from(
        new Set(locations.flatMap((loc) => loc.categories))
    );

    const fetchCountryByName = async (name: string) => {
        try {
            const res = await fetch(`/api/country?q=${name}`);
            if (!res.ok) return null;
            return await res.json();
        } catch {
            return null;
        }
    };

    const handleSearch = async () => {
        setLoading(true);
        setError('');
        try {
            let countries: any[] = [];

            // If query exists, fetch the country
            if (query) {
                const country = await fetchCountryByName(query);
                if (!country) {
                    setError ('Location not found');
                    setData([]);
                    setLoading(false);
                    return;
                }
                countries = [country];
            } else {
                // If no query, get all countries that contain locations matching categories
                const uniqueCountryNames = Array.from(
                    new Set(
                        locations
                            .filter((loc) =>
                                selectedCategories.length
                                    ? selectedCategories.every((cat) => loc.categories.includes(cat))
                                    : true
                            )
                            .map((loc) => loc.name)
                    )
                );

                for (const name of uniqueCountryNames) {
                    const country = await fetchCountryByName(name);
                    if (country) countries.push(country);
                }
            }

            // Enrich locations with categories and filter by selected categories
            const enrichedCountries = countries.map((country) => {
                const enrichedLocations = country.locations
                    .map((loc: any) => ({
                        ...loc,
                        categories: locations.find((l) => l.name === loc.name)?.categories || [],
                    }))
                    .filter((loc: any) =>
                        selectedCategories.every((cat) => loc.categories.includes(cat))
                    );

                return { ...country, locations: enrichedLocations };
            });

            // Only include countries with at least 1 matching location
            setData(enrichedCountries.filter((c) => c.locations.length > 0));
        } catch {
            setError('No locations found');
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = (category: string) => {
        setSelectedCategories((prev) =>
            prev.includes(category)
                ? prev.filter((c) => c !== category)
                : [...prev, category]
        );
        // setQuery('');
    };

    useEffect(() => {
        (async () => {
            if (!query && selectedCategories.length === 0) {
                setData([]);
                return;
            }

            setLoading(true);
            setError('');

            try {
                let countries: any[] = [];

                if (query) {
                    // If query exists, fetch only that country
                    const country = await fetchCountryByName(query);
                    if (!country) {
                        setData([]);
                        setError('Location not found');
                        setLoading(false);
                        return;
                    }

                    countries = [country];
                } else if (selectedCategories.length > 0) {
                    // If no query, fetch countries that have locations matching categories
                    const matchingLocations = locations.filter((loc) =>
                        selectedCategories.every((cat) => loc.categories.includes(cat))
                    );

                    const countryMap: Record<string, any> = {};

                    for (const loc of matchingLocations) {
                        const country = await fetchCountryByName(loc.name);
                        if (!country) continue;
                        if (!countryMap[country.name]) countryMap[country.name] = country;
                    }

                    countries = Object.values(countryMap);
                }

                // Enrich locations with categories and filter locations
                const enrichedCountries = countries.map((country) => {
                    const enrichedLocations = country.locations
                        .map((loc: any) => ({
                            ...loc,
                            categories: locations.find((l) => l.name === loc.name)?.categories || [],
                        }))
                        // Only include locations that match ALL selected categories
                        .filter((loc: any) =>
                            selectedCategories.every((cat) => loc.categories.includes(cat))
                        );

                    return { ...country, locations: enrichedLocations };
                });

                // Only include countries with at least one matching location
                const filteredCountries = enrichedCountries.filter((c) => c.locations.length > 0);

                if (filteredCountries.length === 0) {
                    setError('No locations found');
                }

                setData(filteredCountries);
            } catch {
                setError('No locations found');
                setData([]);
            } finally {
                setLoading(false);
            }
        })();
    }, [query, selectedCategories]);

    return (
        <section className="mx-auto w-full max-w-400 pb-28 font-[Ibarra_Real_Nova,serif]">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
                {/* LEFT */}
                <div className="space-y-6">
                    <h1 className="text-6xl font-bold tracking-[-0.1em] text-slate-900">
                        Research
                    </h1>
                    <p>Unsure where to go? Search popular tourist destinations to visit and learn more.</p>
                </div>

                {/* RIGHT */}
                <div>
                    {/* Country search input */}
                    <div className="relative mb-4">
                        <input
                            type="text"
                            placeholder="Enter a destination"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-full rounded-full border p-3 pr-12 text-slate-900 placeholder:text-slate-400"
                        />
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                        >
                            <Image src="/icon-search.svg" alt="Search" width={16} height={16} />
                        </button>
                    </div>

                    {/* Category dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            className="w-full border rounded p-2 text-left flex justify-between items-center"
                            onClick={() => setDropdownOpen((prev) => !prev)}
                        >
                            {selectedCategories.length > 0
                                ? selectedCategories.join(', ')
                                : 'Select Categories'}
                            <span className="ml-2">&#9662;</span>
                        </button>

                        {dropdownOpen && (
                            <div className="absolute z-10 mt-1 w-full border bg-white rounded shadow-lg max-h-64 overflow-y-auto p-2 flex flex-wrap gap-2">
                                {allCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => handleCategoryClick(cat)}
                                        className={`px-3 py-1 rounded-full border text-sm transition-colors ${
                                            selectedCategories.includes(cat)
                                                ? 'bg-teal-500 text-white'
                                                : 'bg-white text-slate-700'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* RESULTS */}
            <div className="mt-10">
                {loading && <p>Loading...</p>}
                {error && <p className="text-red-500">{error}</p>}
                {!data.length && !loading && <p>Search a destination or select categories</p>}

                {data.map((country, idx) => (
                    <div key={idx} className="mb-8">
                        <h2 className="text-2xl font-bold text-slate-900">{country.name}</h2>

                        {/* Emergency Info */}
                        <details
                            className="border p-4 rounded-xl"

                            // only have this open when searching a country
                            open={query !== '' && selectedCategories.length === 0}
                        >
                            <summary className="font-semibold cursor-pointer">
                                ⚠ Emergency & Safety Info
                            </summary>
                            <div className="mt-2 text-sm">
                                <p><strong>Contacts:</strong> {country.safety.sources}</p>
                                <p><strong>Risk Areas:</strong> {country.safety.locations}</p>
                                <p><strong>Precautions:</strong> {country.safety.precautions}</p>
                            </div>
                        </details>

                        {/* Locations */}
                        <details className="border p-4 rounded-xl mt-4">
                            <summary className="font-semibold cursor-pointer">Tourist Destinations</summary>
                            <div className="mt-2 space-y-4">
                                {country.locations.map((loc: any, i: number) => (
                                    <div key={i} className="border p-3 rounded-xl">
                                        <h3 className="font-semibold text-slate-900">{loc.name}</h3>
                                        <p className="text-sm text-slate-700 mt-1">{loc.description}</p>
                                        {loc.categories.length > 0 && (
                                            <p className="text-xs mt-1 text-slate-500">{loc.categories.join(', ')}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </details>
                    </div>
                ))}
            </div>
        </section>
    );
}