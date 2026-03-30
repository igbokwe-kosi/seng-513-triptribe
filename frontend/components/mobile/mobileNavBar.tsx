"use client";

import React from "react";
import Link from "next/link";
import styles from "./MobileNavBar.module.css";

import Image from "next/image";

export default function MobileNavBar() {
    return (
        <nav className={styles.navbar}>
            <Link href="/mobile/dashboard" className={styles.navButton}>
                <Image src="/dashboard.png" alt="Home" width={24} height={24} />
            </Link>

            <Link href="/mobile/friends" className={styles.navButton}>
                <Image src="/friends.png" alt="Friends" width={24} height={24} />
            </Link>

            <Link href="/mobile/trips" className={styles.navButton}>
                <Image src="/trips.png" alt="Trips" width={24} height={24} />
            </Link>

            <Link href="/mobile/profile" className={styles.navButton}>
                <Image src="/profile.png" alt="Profile" width={24} height={24} />
            </Link>
        </nav>
    );
}

