"use client";

import React, { useState } from "react";
import styles from "./page.module.css";
import Link from "next/link";

export default function MobileSignUpPage() {
    const [email, setEmail] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");


    const handleSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        // TODO: handle sign-up logic
        console.log("Email:", email, "Password:", password);
    };

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Sign Up</h1>

            <form className={styles.form} onSubmit={handleSignIn}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={styles.input}
                />

                <input
                    type="text"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className={styles.input}
                />

                <input
                    type="text"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className={styles.input}
                />

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className={styles.input}
                />


                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={styles.input}
                />

                <input
                    type="password"
                    placeholder="Retype Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className={styles.input}
                />

                <button type="submit" className={styles.signInButton}>
                    Sign Up
                </button>
            </form>

            <Link href="/mobile/signin" className={styles.forgotPassword}>
                Already have an account?
            </Link>
        </main>
    );
}