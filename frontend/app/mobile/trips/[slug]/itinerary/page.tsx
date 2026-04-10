"use client";

import React, { useEffect, useState } from "react";
import styles from "./page.module.css";
import BackButton from "../../../../../components/mobile/BackButton";
import { useParams } from "next/navigation";
import Header from "@/components/mobile/mobileHeader";

type Activity = {
    id: number;
    name: string;
    desc: string;
    date: string;
    start_time: string | null;
    end_time: string | null;
};

function fmtDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', {
        timeZone: 'UTC',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}

function fmtTime(t: string) {
    const [h, m] = t.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    return `${((h % 12) || 12)}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function MobileItineraryPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [activities, setActivities] = useState<Activity[]>([]);
    const [tripName, setTripName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openId, setOpenId] = useState<number | null>(null);

    useEffect(() => {
        if (!slug) return;
        const token = localStorage.getItem('access_token');
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/`, { headers }),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/activities/`, { headers }),
        ])
            .then(async ([tripRes, actRes]) => {
                if (!tripRes.ok) throw new Error('Trip not found');
                const tripData = await tripRes.json();
                const actData: Activity[] = actRes.ok ? await actRes.json() : [];
                setTripName(tripData.name);
                // Sort by date then start_time
                actData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                setActivities(actData);
            })
            .catch(() => setError('Could not load itinerary.'))
            .finally(() => setLoading(false));
    }, [slug]);

    if (!slug) return null;

    return (
        <main className={styles.container}>
            <Header />
            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>Itinerary</h1>
                <BackButton to={`/mobile/trips/${slug}`} />
                <span className={styles.subtitle}>{tripName}</span>

                {loading && <p>Loading...</p>}
                {error && <p>{error}</p>}

                {!loading && !error && activities.length === 0 && (
                    <div className={styles.card}>
                        <p>No activities planned yet.</p>
                    </div>
                )}

                {activities.map((activity) => {
                    const isOpen = openId === activity.id;
                    return (
                        <div key={activity.id} className={styles.card}>
                            <div
                                className={styles.cardHeader}
                                onClick={() => setOpenId(isOpen ? null : activity.id)}
                            >
                                <div className={styles.left}>
                                    <div className={styles.cardTitle}>{activity.name}</div>
                                    <div className={styles.cardSubtitle}>{fmtDate(activity.date)}</div>
                                </div>
                                <div className={`${styles.arrow} ${isOpen ? styles.open : ""}`}>
                                    ⌄
                                </div>
                            </div>

                            {isOpen && (
                                <div className={styles.cardContentOpen}>
                                    {activity.desc && <p>{activity.desc}</p>}
                                    {activity.start_time && (
                                        <p>
                                            <img src="/clock.png" alt="Clock" className={styles.iconImage} />
                                            {` ${fmtTime(activity.start_time)}`}
                                            {activity.end_time && ` – ${fmtTime(activity.end_time)}`}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </main>
    );
}
