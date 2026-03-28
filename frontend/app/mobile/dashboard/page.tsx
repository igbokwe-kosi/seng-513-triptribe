"use client";

import React from "react";
import styles from "./page.module.css";

import Link from "next/link";


export default function MobileDashboardPage() {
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
                    <div className={styles.tripCard}>
                        <img src="/palmbackground.png" alt="Spring Break Vacation" />
                        <div className={styles.cardOverlay}>
                            <h3>Spring Break Vacation</h3>
                            <p>
                                <span className={styles.locationIcon}>📍</span> Cancun, Mexico
                            </p>
                        </div>
                    </div>

                    <div className={styles.tripCard}>
                        <img src="/palmbackground.png" alt="National Park Trip" />
                        <div className={styles.cardOverlay}>
                            <h3>National Park Trip</h3>
                            <p>
                                <span className={styles.locationIcon}>📍</span> Banff, Alberta
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}