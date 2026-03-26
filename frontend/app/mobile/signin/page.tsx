"use client";

import React, { useState } from "react";
import styles from "./page.module.css";

export default function MobileSignInPage() {
    const [identifier, setIdentifier] = useState(""); // email or username
    const [password, setPassword] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [modalMessage, setModalMessage] = useState("");

    const handleSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Identifier:", identifier, "Password:", password);
    };

    const handleForgotPassword = (e: React.MouseEvent) => {
        e.preventDefault();
        if (identifier.trim() !== "") {
            setModalMessage(
                "Instructions on how to reset your password have been sent to your email."
            );
        } else {
            setModalMessage("Please enter your email first.");
        }
        setShowModal(true);
    };

    const closeModal = () => setShowModal(false);

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Sign In</h1>

            <form className={styles.form} onSubmit={handleSignIn}>
                <input
                    type="text"
                    placeholder="Email or Username"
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

                <button type="submit" className={styles.signInButton}>
                    Sign In
                </button>
            </form>

            <a
                href="#"
                className={styles.forgotPassword}
                onClick={handleForgotPassword}
            >
                Forgot password?
            </a>

            {/* Modal */}
            {showModal && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div
                        className={styles.modalContent}
                        onClick={(e) => e.stopPropagation()} // prevent overlay click closing when clicking inside
                    >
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