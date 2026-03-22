"use client";

import React from "react";
import MobileNavBar from "@/components/mobile/mobileNavBar";
import styles from "./page.module.css";

export default function MobileHomePage() {
    return (
        <>
            <main className={styles.container}>
                <header className={styles.header}>
                    <h1>Welcome to Mobile Home</h1>
                </header>

                <section className={styles.content}>
                    <p>This is the mobile version of the Home page.</p>
                    <button className={styles.button}>Get Started</button>
                </section>
            </main>

            {/* Mobile navigation bar at the bottom */}
            <MobileNavBar />
        </>
    );
}