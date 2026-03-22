"use client";

import React from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import Image from "next/image";
import logo from "@/public/triptribelogo.png";

export default function MobileHomePage() {
    const router = useRouter(); // initialize router

    // function to navigate to the sign-in page
    const handleSignInClick = () => {
        router.push("/mobile/signin");
    };

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>TripTribe</h1>

            <div className={styles.logoContainer}>
                <Image
                    src={logo}
                    alt="TripTribe Logo"
                    width={500}
                    height={500}
                    style={{ objectFit: "contain" }}
                />
            </div>

            <button className={styles.signInButton} onClick={handleSignInClick}>
                Sign In
            </button>
        </main>
    );
}