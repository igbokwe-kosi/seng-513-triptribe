"use client";

import React, { useEffect, useState } from "react";
import styles from "./page.module.css";
import BackButton from "../../../../../components/mobile/BackButton";
import { useParams } from "next/navigation";
import Header from "@/components/mobile/mobileHeader";

const iconMap: Record<string, string> = {
    plane: "/plane.png",
    hotel: "/hotel.png",
    car: "/car.png",
};

type DetailRow = { label: string; value: string };

type Section = {
    id: string;
    type: "plane" | "hotel" | "car";
    title: string;
    subtitle: string;
    flipIcon?: boolean;
    details: DetailRow[];
};

type Flight = {
    id: number;
    date: string;
    departing: boolean;
    flight_number: string;
    carrier: string;
};

type Accommodation = {
    id: number;
    name: string;
    address: string;
    check_in: string;
    check_out: string;
};

type Rental = {
    id: number;
    type: string;
    company: string;
    pickup_location: string;
    pickup_date: string;
    return_date: string;
};

function fmtDateTime(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    });
}

function buildSections(flights: Flight[], accs: Accommodation[], rentals: Rental[]): Section[] {
    const sections: Section[] = [];

    flights.forEach((f) => {
        sections.push({
            id: `flight-${f.id}`,
            type: 'plane',
            title: f.departing ? 'Departing Flight' : 'Return Flight',
            subtitle: fmtDateTime(f.date),
            flipIcon: !f.departing,
            details: [
                { label: 'Flight #', value: f.flight_number },
                { label: 'Carrier', value: f.carrier },
                { label: 'Date', value: fmtDateTime(f.date) },
            ],
        });
    });

    accs.forEach((a) => {
        sections.push({
            id: `acc-${a.id}`,
            type: 'hotel',
            title: a.name,
            subtitle: `${fmtDateTime(a.check_in)} – ${fmtDateTime(a.check_out)}`,
            details: [
                { label: 'Address', value: a.address },
                { label: 'Check-in', value: fmtDateTime(a.check_in) },
                { label: 'Check-out', value: fmtDateTime(a.check_out) },
            ],
        });
    });

    rentals.forEach((r) => {
        sections.push({
            id: `rental-${r.id}`,
            type: 'car',
            title: r.type || 'Car Rental',
            subtitle: `${fmtDateTime(r.pickup_date)} – ${fmtDateTime(r.return_date)}`,
            details: [
                { label: 'Company', value: r.company },
                { label: 'Pick-up', value: `${r.pickup_location} · ${fmtDateTime(r.pickup_date)}` },
                { label: 'Drop-off', value: fmtDateTime(r.return_date) },
            ],
        });
    });

    return sections;
}

export default function MobileHotelFlightsPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [sections, setSections] = useState<Section[]>([]);
    const [tripName, setTripName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openId, setOpenId] = useState<string | null>(null);

    useEffect(() => {
        if (!slug) return;
        const token = localStorage.getItem('access_token');
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/`, { headers }),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/flights/`, { headers }),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/accommodations/`, { headers }),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/rentals/`, { headers }),
        ])
            .then(async ([tripRes, flightRes, accRes, rentalRes]) => {
                if (!tripRes.ok) throw new Error('Trip not found');
                const tripData = await tripRes.json();
                const flights: Flight[] = flightRes.ok ? await flightRes.json() : [];
                const accs: Accommodation[] = accRes.ok ? await accRes.json() : [];
                const rentals: Rental[] = rentalRes.ok ? await rentalRes.json() : [];
                setTripName(tripData.name);
                setSections(buildSections(flights, accs, rentals));
            })
            .catch(() => setError('Could not load flights & accommodations.'))
            .finally(() => setLoading(false));
    }, [slug]);

    if (!slug) return null;

    return (
        <main className={styles.container}>
            <Header />
            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>Flights & Accommodations Overview</h1>
                <BackButton to={`/mobile/trips/${slug}`} />
                <span className={styles.subtitle}>{tripName}</span>

                {loading && <p>Loading...</p>}
                {error && <p>{error}</p>}

                {!loading && !error && sections.length === 0 && (
                    <div className={styles.card}>
                        <p>No flights or accommodations added yet.</p>
                    </div>
                )}

                {sections.map((section) => {
                    const isOpen = openId === section.id;
                    return (
                        <div key={section.id} className={styles.card}>
                            <div
                                className={styles.cardHeader}
                                onClick={() => setOpenId(isOpen ? null : section.id)}
                            >
                                <div className={styles.left}>
                                    <div className={styles.icon}>
                                        <img
                                            src={iconMap[section.type]}
                                            alt={section.title}
                                            className={`${styles.iconImage} ${section.flipIcon ? styles.flipIcon : ''}`}
                                        />
                                    </div>
                                    <div>
                                        <div className={styles.cardTitle}>{section.title}</div>
                                        <div className={styles.cardSubtitle}>{section.subtitle}</div>
                                    </div>
                                </div>
                                <div className={`${styles.arrow} ${isOpen ? styles.open : ''}`}>
                                    ⌄
                                </div>
                            </div>

                            {isOpen && (
                                <div className={styles.cardContentOpen}>
                                    {section.details.map((d) => (
                                        <p key={d.label}>
                                            <strong>{d.label}:</strong> {d.value}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </main>
    );
}
