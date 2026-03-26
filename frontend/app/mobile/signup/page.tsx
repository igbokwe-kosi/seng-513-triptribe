"use client";

import React, { useState } from "react";
import styles from "./page.module.css";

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

            <form className="flex flex-col gap-4" onSubmit={handleSignIn}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="p-3 rounded-lg border"
                />

                <input
                    type="text"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="p-3 rounded-lg border"
                />

                <input
                    type="text"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="p-3 rounded-lg border"
                />

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="p-3 rounded-lg border"
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="p-3 rounded-lg border"
                />

                <input
                    type="password"
                    placeholder="Retype Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="p-3 rounded-lg border"
                />

                <button
                    type="submit"
                    className="bg-black text-white p-3 rounded-lg mt-2"
                >
                    Sign Up
                </button>
            </form>

            <p className="text-center text-sm mt-6">
                Already have an account?
            </p>
        </main>
    );
}