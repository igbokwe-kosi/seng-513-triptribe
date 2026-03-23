"use client";

import React from "react";
import styles from "./page.module.css";

export default function MobileDashboardPage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Dashboard</h1>

            <section className={styles.cardsContainer}>
                <div className={styles.card}>
                    <h2> Friends </h2>
                    <p> Placeholder for Friends Data </p>
                </div>

            </section>
        </main>
    );
}