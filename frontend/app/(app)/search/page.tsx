import type { Metadata } from 'next';
import SearchPageClient from './SearchPageClient';

export const metadata: Metadata = {
    title: 'Search | TripTribe',
};

export default function SearchPage() {
    // Server component just renders the client component
    return <SearchPageClient />;
}