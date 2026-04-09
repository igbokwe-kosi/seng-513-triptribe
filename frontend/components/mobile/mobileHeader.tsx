"use client";

import React from "react";
import styles from "./mobileHeader.module.css";

export default function Header() {
    return (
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
    );
}