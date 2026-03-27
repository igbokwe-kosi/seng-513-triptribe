"use client";

import React from "react";
import styles from "./page.module.css";

export default function MobilePollPage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Polls</h1>

            <section className={styles.cardsContainer}>
                <div className={styles.card}>
                    <h2>Upcoming Trips</h2>
                    <p> Placeholder Trip Polls </p>
                </div>

            </section>
        </main>
    );
}