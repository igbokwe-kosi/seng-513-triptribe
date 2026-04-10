"use client";

import React, { useState } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MobileSignUpPage() {
    const [email, setEmail] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    confirm_password: confirmPassword,
                    name: `${firstName} ${lastName}`.trim(),
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                setError(json.error || "Registration failed.");
                setLoading(false);
                return;
            }

            localStorage.setItem("access_token", json.access);
            localStorage.setItem("refresh_token", json.refresh);
            localStorage.setItem("user_id", String(json.id));
            localStorage.setItem("username", json.username);

            router.push("/mobile/dashboard");
        } catch {
            setError("Could not connect to server.");
        }

        setLoading(false);
    };

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Sign Up for TripTribe</h1>

            <form className={styles.form} onSubmit={handleSignUp}>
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

                {error && <p style={{ color: "red", fontSize: "13px" }}>{error}</p>}

                <button type="submit" className={styles.signInButton} disabled={loading}>
                    {loading ? "Signing up..." : "Sign Up"}
                </button>
            </form>

            <Link href="/mobile/signin" className={styles.forgotPassword}>
                Already have an account?
            </Link>
        </main>
    );
}