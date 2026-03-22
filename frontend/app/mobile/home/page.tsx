"use client";

import React from "react";
import styles from "./page.module.css";
import Image from "next/image";
import logo from "@/public/triptribelogo.png";

export default function MobileHomePage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>TripTribe</h1>

            <div className={styles.logoContainer}>
                <Image
                    src={logo}
                    alt="TripTribe Logo"
                    width={500}  // square logo
                    height={500}
                    style={{ objectFit: "contain" }}
                />
            </div>

            <button className={styles.signInButton}>Sign In</button>
        </main>
    );
}