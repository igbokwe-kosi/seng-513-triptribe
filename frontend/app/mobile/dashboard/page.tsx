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
                    <p> Placeholder for Trips Data for Individual </p>
                </div>

                <div className={styles.card}>
                    <h2>Friend Requests</h2>
                    <p> Placeholder for New Friend Request Data </p>
                </div>

                <div className={styles.card}>
                    <h2>Unanswered Polls</h2>
                    <p> Placeholder for Unanswered Polls </p>
                </div>
            </section>
        </main>
    );
}