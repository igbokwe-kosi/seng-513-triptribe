"use client";

import React from "react";
import styles from "./page.module.css";

export default function MobileDashboardPage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Dashboard</h1>

            <section className={styles.cardsContainer}>
                <div className={styles.card}>
                    <h2>Upcoming Trips</h2>
                    <p>You have 3 trips planned.</p>
                </div>

                <div className={styles.card}>
                    <h2>Friends</h2>
                    <p>5 friends are online.</p>
                </div>

                <div className={styles.card}>
                    <h2>Notifications</h2>
                    <p>2 new updates from your trips.</p>
                </div>
            </section>
        </main>
    );
}