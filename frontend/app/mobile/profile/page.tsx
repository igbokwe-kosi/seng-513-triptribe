"use client";

import React from "react";
import styles from "./page.module.css";

export default function MobileDashboardPage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Dashboard</h1>

            <section className={styles.cardsContainer}>
                <div className={styles.card}>
                    <h2> Profile</h2>
                    <p> Place holder for Name Data </p>
                </div>

                <div className={styles.card}>
                    <h2>Email </h2>
                    <p> Placeholder for Email Data </p>
                </div>

            </section>
        </main>
    );
}