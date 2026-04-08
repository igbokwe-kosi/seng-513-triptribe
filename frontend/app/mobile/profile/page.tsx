"use client";

import React, { useState, useEffect } from "react";
import styles from "./page.module.css";

import Header from "@/components/mobile/mobileHeader";

export default function MobileProfilePage() {
    const [user, setUser] = useState({
        email: "",
        name: "",
        username: "",
        location: "",
    });

    useEffect(() => {
        // Mock fetch user data example
        const data = {
            email: "Email",
            name: "Name",
            username: "Username",
            location: "Location",
        };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(data);
    }, []);

    return (
        <main className={styles.container}>

            <Header />

            <div className={styles.cardsContainer}>

            <h1 className={styles.pageTitle}>My Profile</h1>

            <section className={styles.cardsContainer}>
                <div className={styles.card}>

                    <label>Name</label>
                    <input
                        type="text"
                        value={user.name}
                        onChange={(e) => setUser({ ...user, name: e.target.value })}
                    />

                    <label>Username</label>
                    <input
                        type="text"
                        value={user.username}
                        onChange={(e) => setUser({ ...user, username: e.target.value })}
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        value={user.email}
                        onChange={(e) => setUser({ ...user, email: e.target.value })}
                    />

                    <label>Location</label>
                    <input
                        type="text"
                        value={user.location}
                        onChange={(e) => setUser({ ...user, location: e.target.value })}
                    />

                    <button className={styles.saveButton} onClick={() => alert("Save Changes clicked")}>
                        Save Changes
                    </button>
                    <button className={styles.changePasswordButton} onClick={() => alert("Change Password clicked")}>
                        Change Password
                    </button>
                    <button className={styles.deleteButton} onClick={() => alert("Delete Account clicked")}>
                        Delete Account
                    </button>
                </div>
            </section>
            </div>
        </main>
    );
}