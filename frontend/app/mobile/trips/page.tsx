"use client";

import React , { useEffect, useState} from "react";
import Header from "@/components/mobile/mobileHeader";
import styles from "./page.module.css";
import Link from "next/link";

interface Trip {
    id: string;
    name: string;
    location: string;
    photo?: string;
    background?: string;
}

export default function MobileTripPage() {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchTrips = async () => {
            try {
                const res = await fetch('${process.env.NEXT_PUBLIC_API_URL}/api/trips/', {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                    },
                });
                if (!res.ok) throw new Error('Failed to fetch trips.');
                const data = await res.json();
                setTrips(data);
            } catch {
                setError('Could not load trips. Try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchTrips();
    }, []);


    return (
        <main className={styles.container}>

            <Header />

            <div className={styles.cardsContainer}>

                <h1 className={styles.pageTitle}> My Trips</h1>

                <section>
                    <h2 style={{ fontSize: "16px", textAlign: "left", marginBottom: "12px" }}>
                        Click on a planned trip to learn more.
                    </h2>

                    <div className={styles.grid}>
                        {trips.map((trip) => (
                            <Link
                                key={trip.id}
                                href={`/mobile/trips/${trip.id}`}
                                className={styles.tripCard}
                            >
                                <img
                                    src={trip.photo || "/palmbackground.png"}
                                    alt={trip.name}
                                />
                                <div className={styles.cardOverlay}>
                                    <h3>{trip.name}</h3>
                                    <p>
                                        📍 {trip.location}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}