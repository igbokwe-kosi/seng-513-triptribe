"use client";

import React, { useState } from "react";
import styles from "./page.module.css";

export default function MobileSignInPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        // TODO: handle sign-in logic
        console.log("Email:", email, "Password:", password);
    };

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Sign In</h1>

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
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={styles.input}
                />

                <button type="submit" className={styles.signInButton}>
                    Sign In
                </button>
            </form>

            <a href="#" className={styles.forgotPassword}>
                Forgot password?
            </a>
        </main>
    );
}