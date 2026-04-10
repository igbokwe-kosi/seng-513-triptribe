"use client";

import React, { useState } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MobileSignInPage() {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotStep, setForgotStep] = useState<"input" | "confirm" | "done">("input");
    const [forgotError, setForgotError] = useState("");
    const [forgotLoading, setForgotLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const res = await fetch("${process.env.NEXT_PUBLIC_API_URL}/api/auth/login/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: identifier, password }),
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

    const isValidEmail = (email: string) => {
        const atIndex = email.indexOf("@");
        return atIndex > 0 && email.indexOf(".", atIndex) > atIndex + 1;
    };

    const handleForgotSubmit = async () => {
        setForgotError("");
        setForgotLoading(true);

        try {
            const res = await fetch("${process.env.NEXT_PUBLIC_API_URL}/api/auth/forgot-password/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: forgotEmail }),
            });

            const json = await res.json();
            if (!res.ok) {
                setForgotError(json.error || "Something went wrong.");
                setForgotLoading(false);
                return;
            }

            setForgotStep("done");
        } catch {
            setForgotError("Could not connect to server.");
        }

        setForgotLoading(false);
    };

    const openForgotModal = (e: React.MouseEvent) => {
        e.preventDefault();
        setForgotEmail("");
        setForgotStep("input");
        setForgotError("");
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setForgotEmail("");
        setForgotStep("input");
        setForgotError("");
    };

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

            <a href="#" className={styles.forgotPassword} onClick={openForgotModal}>
                Forgot password?
            </a>

            {/* Forgot Password Modal */}
            {showModal && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>

                        {forgotStep === "input" && (
                            <>
                                <p style={{ fontWeight: 600, marginBottom: "8px" }}>Reset your password</p>
                                <p style={{ fontSize: "13px", color: "#666", marginBottom: "12px" }}>
                                    Enter your email and we'll send you a temporary password.
                                </p>
                                <input
                                    type="text"
                                    placeholder="Enter your email address"
                                    value={forgotEmail}
                                    onChange={(e) => setForgotEmail(e.target.value)}
                                    style={{ width: "100%", padding: "8px", marginBottom: "8px", borderRadius: "8px", border: "1px solid #ccc", fontSize: "13px" }}
                                />
                                {forgotError && <p style={{ color: "red", fontSize: "12px", marginBottom: "8px" }}>{forgotError}</p>}
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <button
                                        onClick={() => {
                                            if (!isValidEmail(forgotEmail)) {
                                                setForgotError("Please enter a valid email address.");
                                                return;
                                            }
                                            setForgotError("");
                                            setForgotStep("confirm");
                                        }}
                                        className={styles.signInButton}
                                    >
                                        Next
                                    </button>
                                    <button onClick={closeModal} className='rounded-xl bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-300 transition'>
                                        Cancel
                                    </button>
                                </div>
                            </>
                        )}

                        {forgotStep === "confirm" && (
                            <>
                                <p style={{ fontWeight: 600, marginBottom: "8px" }}>Are you sure?</p>
                                <p style={{ fontSize: "13px", color: "#666", marginBottom: "12px" }}>
                                    We'll reset the password for <strong>{forgotEmail}</strong> and send a temporary password to that address.
                                </p>
                                {forgotError && <p style={{ color: "red", fontSize: "12px", marginBottom: "8px" }}>{forgotError}</p>}
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <button
                                        onClick={handleForgotSubmit}
                                        disabled={forgotLoading}
                                        className={styles.signInButton}
                                    >
                                        {forgotLoading ? "Sending..." : "Yes, reset it"}
                                    </button>
                                    <button onClick={() => setForgotStep("input")} className='rounded-xl bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-300 transition'>
                                        Back
                                    </button>
                                </div>
                            </>
                        )}

                        {forgotStep === "done" && (
                            <>
                                <p style={{ fontWeight: 600, marginBottom: "8px" }}>Check your email</p>
                                <p style={{ fontSize: "13px", color: "#666", marginBottom: "12px" }}>
                                    If an account exists for <strong>{forgotEmail}</strong>, a temporary password has been sent. Log in with it and change your password from your profile page.
                                </p>
                                <button onClick={closeModal} className='rounded-xl bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-300 transition'>
                                    Back to login
                                </button>
                            </>
                        )}

                    </div>
                </div>
            )}
        </main>
    );
}