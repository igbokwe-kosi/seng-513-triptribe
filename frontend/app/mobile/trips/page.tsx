"use client";

import React from "react";
import styles from "./page.module.css";
import Link from "next/link";

import Header from "@/components/mobile/mobileHeader";


export default function MobileTripPage() {


    // FAKE DATA FOR SEEING UI
    // PLACEHOLDER UNTIL BACKEND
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
        {
            title: "Beach Getaway",
            location: "Hawaii, USA",
            slug: "beach-getaway",
        },
        {
            title: "City Adventure",
            location: "New York, USA",
            slug: "city-adventure",
        },
    ];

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
                                key={trip.slug}
                                href={`/mobile/trips/${trip.slug}`}
                                className={styles.tripCard}
                            >
                                <img
                                    src="/palmbackground.png"
                                    alt={trip.title}
                                />
                                <div className={styles.cardOverlay}>
                                    <h3>{trip.title}</h3>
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