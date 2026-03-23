"use client";

import React from "react";
import Link from "next/link";
import styles from "./MobileNavBar.module.css";

import Image from "next/image";

export default function MobileNavBar() {
    return (
        <nav className={styles.navbar}>
            <Link href="/mobile/home" className={styles.navButton}>
                Home
            </Link>
            <Link href="/mobile/friends" className={styles.navButton}>
                Friends
            </Link>
            <Link href="/mobile/trips" className={styles.navButton}>
                Trips
            </Link>
            <Link href="/mobile/profile" className={styles.navButton}>
                Profile
            </Link>
        </nav>
    );
}