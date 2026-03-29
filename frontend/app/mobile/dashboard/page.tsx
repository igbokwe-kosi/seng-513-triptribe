"use client";

import React from "react";
import styles from "./page.module.css";

import Link from "next/link";

export default function MobileDashboardPage() {
    const trips = [
        {
            title: "Spring Break Vacation",
            location: "Cancun, Mexico",
            slug: "spring-break-vacation",
        },
        {
            title: "National Park Trip",
            location: "Banff, Alberta",
            slug: "national-park-trip",
        },
    ];

    return (
        <main className={styles.container}>
            <header className={styles.header}>
                <div className={styles.headerText}>
                    <h1 className={styles.title}>TripTribe</h1>
                    <p className={styles.subtitle}>Plan Together. Explore Together</p>
                </div>
                <img
                    src="/triptribelogo.png"
                    alt="TripTribe Logo"
                    className={styles.logo}
                    width={48}
                    height={48}
                />
            </header>

            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Notifications</h2>
                <div className={styles.card}>
                    <p>You have no new notifications.</p>
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Upcoming Trips</h2>

                <div className={styles.slider}>
                    {trips.map((trip) => (
                        <Link
                            key={trip.slug}
                            href={`/mobile/trips/${trip.slug}`}
                            className={styles.tripCard}
                        >
                            <img src="/palmbackground.png" alt={trip.title} />
                            <div className={styles.cardOverlay}>
                                <h3>{trip.title}</h3>
                                <p>
                                    <span className={styles.locationIcon}>📍</span>{" "}
                                    {trip.location}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </main>
    );
}