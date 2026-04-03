"use client";

import React, { useState } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MobileSignInPage() {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [modalMessage, setModalMessage] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const res = await fetch("http://localhost:8000/api/auth/login/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: identifier,
                    password: password,
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                setError(json.error || "Login failed.");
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

    const handleForgotPassword = (e: React.MouseEvent) => {
        e.preventDefault();
        if (identifier.trim() !== "") {
            setModalMessage("Instructions on how to reset your password have been sent to your email.");
        } else {
            setModalMessage("Please enter your email first.");
        }
        setShowModal(true);
    };

    const closeModal = () => setShowModal(false);

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Welcome to TripTribe</h1>

            <p style={{ fontSize: "14px", marginTop: "8px" }}>
                Don't have an account?{" "}
                <Link href="/mobile/signup" className={styles.forgotPassword}>
                    Sign Up Now
                </Link>
            </p>

            <form className={styles.form} onSubmit={handleSignIn}>
                <input
                    type="text"
                    placeholder="Email or username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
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

                {error && <p style={{ color: "red", fontSize: "13px" }}>{error}</p>}

                <button type="submit" className={styles.signInButton} disabled={loading}>
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>

            <a href="#" className={styles.forgotPassword} onClick={handleForgotPassword}>
                Forgot password?
            </a>

            {showModal && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <p>{modalMessage}</p>
                        <button onClick={closeModal} className={styles.closeButton}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}