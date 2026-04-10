'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import TripButton from './TripButton';
import styles from '../../dashboard/page.module.css';
import Link from 'next/link';
import Header from '@/components/mobile/mobileHeader';

type Trip = {
    id: number;
    name: string;
    location: string;
    description: string;
    photo?: string;
};

const buttons = [
    { label: 'Members', iconSrc: '/members.png', path: 'members' },
    { label: 'Itinerary', iconSrc: '/itinerary.png', path: 'itinerary' },
    { label: 'Flights & Accommodations', iconSrc: '/flightsandhotel.png', path: 'hotelflights' },
    { label: 'Polls', iconSrc: '/polls.png', path: 'polls' },
];

export default function MobileTripDetailPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [trip, setTrip] = useState<Trip | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!slug) return;
        const token = localStorage.getItem('access_token');
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => {
                if (!res.ok) throw new Error('Not found');
                return res.json();
            })
            .then((data) => setTrip(data))
            .catch(() => setError('Could not load trip.'))
            .finally(() => setLoading(false));
    }, [slug]);

    if (!slug) return null;
    if (loading) return <main style={{ padding: '20px' }}><Header /><p>Loading...</p></main>;
    if (error || !trip) return <main style={{ padding: '20px' }}><Header /><p>{error || 'Trip not found.'}</p></main>;

    return (
        <main
            style={{
                padding: '20px',
                maxWidth: '450px',
                margin: '0 auto',
                fontFamily: 'Inter, bold',
                minHeight: '100vh',
                overflowY: 'auto',
                paddingBottom: '80px',
            }}
        >
            <Header />

            <div
                className={styles.tripCard}
                style={{
                    width: '100%',
                    height: '300px',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    marginBottom: '20px',
                    cursor: 'default',
                    pointerEvents: 'none',
                }}
            >
                <img
                    src={trip.photo || '/palmbackground.png'}
                    alt={trip.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                    className={styles.cardOverlay}
                    style={{
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: '16px',
                        background: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        pointerEvents: 'auto',
                    }}
                >
                    <h2 style={{ margin: 0 }}>{trip.name}</h2>
                    <p>
                        <span className={styles.locationIcon}>📍</span> {trip.location}
                    </p>
                </div>
            </div>

            {/* Trip Description */}
            {trip.description && (
                <section style={{ marginBottom: '30px' }}>
                    <h3>Trip Overview</h3>
                    <p>{trip.description}</p>
                </section>
            )}

            {/* 4 Buttons */}
            <section
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '16px',
                    width: '100%',
                }}
            >
                {buttons.map((btn) => (
                    <Link key={btn.label} href={`/mobile/trips/${slug}/${btn.path}`}>
                        <TripButton label={btn.label} iconSrc={btn.iconSrc} />
                    </Link>
                ))}
            </section>
        </main>
    );
}
