"use client";

import React, { useState, useEffect } from "react";
import styles from "./page.module.css";
import Header from "@/components/mobile/mobileHeader";
import { useRouter } from "next/navigation";

export default function MobileProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState({
        email: "",
        name: "",
        username: "",
        location: "",
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    const [passwordData, setPasswordData] = useState({
        old_password: "",
        new_password: "",
        confirm_password: "",
    });
    
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
    const [showPasswordSection, setShowPasswordSection] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch("http://localhost:8000/api/auth/profile/", {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                    },
                });

                if (!res.ok) throw new Error("Failed to fetch profile");
                const data = await res.json();

                setUser({
                    email: data.email || "",
                    name: data.name || "",
                    username: data.username || "",
                    location: data.location || "",
                });
            } catch (err) {
                setError("Could not load profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);


    const handleSaveChanges = async () => {
        setError(null);
        setSaveMessage(null);
        try {
            const res = await fetch("http://localhost:8000/api/auth/profile/update/", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                },
                body: JSON.stringify({
                    name: user.name,
                    email: user.email,
                    username: user.username,
                    location: user.location,
                }),
            });

            const json = await res.json();
            if (!res.ok) {
                setError(json.error || "Failed to save changes.");
                return;
            }

            setUser({
                email: json.email || "",
                name: json.name || "",
                username: json.username || "",
                location: json.location || "",
            });
            setSaveMessage("Profile updated successfully!");
        } catch (err) {
            setError("Error saving profile. Try again.");
        }
    };

    
    const handleDeleteAccount = async () => {
        if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;

        try {
            const res = await fetch("http://localhost:8000/api/auth/delete-account/", {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                },
            });

            if (!res.ok) {
                setError("Failed to delete account.");
                return;
            }

            localStorage.clear();
            router.push("/mobile/signin");
        } catch (err) {
            setError("Error deleting account. Try again.");
        }
    };


    const handleChangePassword = async () => {
        setPasswordError(null);
        setPasswordSuccess(null);

        if (passwordData.new_password !== passwordData.confirm_password) {
            setPasswordError("New passwords do not match.");
            return;
        }

        try {
            const res = await fetch("http://localhost:8000/api/auth/change-password/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                },
                body: JSON.stringify({
                    old_password: passwordData.old_password,
                    new_password: passwordData.new_password,
                }),
            });

            const json = await res.json();
            if (!res.ok) {
                setPasswordError(json.error || "Failed to change password.");
                return;
            }

            setPasswordSuccess("Password changed successfully!");
            setPasswordData({ old_password: "", new_password: "", confirm_password: "" });
            setShowPasswordSection(false);
        } catch (err) {
            setPasswordError("Error changing password. Try again.");
        }
    };


    if (loading) return <main className={styles.container}><p>Loading profile...</p></main>;


    return (
        <main className={styles.container}>

            <Header />

            <div className={styles.cardsContainer}>

            <h1 className={styles.pageTitle}>My Profile</h1>

            {error && <p style={{ color: "red", fontSize: "13px" }}>{error}</p>}
            {saveMessage && <p style={{ color: "green", fontSize: "13px" }}>{saveMessage}</p>}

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

                    <button className={styles.saveButton} onClick={handleSaveChanges}>
                        Save Changes
                    </button>                    
                    <button
                        className={styles.changePasswordButton}
                        onClick={() => setShowPasswordSection(!showPasswordSection)}
                    >
                        {showPasswordSection ? "Cancel" : "Change Password"}
                    </button>

                    {showPasswordSection && (
                        <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                            {passwordError && <p style={{ color: "red", fontSize: "13px" }}>{passwordError}</p>}
                            {passwordSuccess && <p style={{ color: "green", fontSize: "13px" }}>{passwordSuccess}</p>}

                            <input
                                type="password"
                                placeholder="Current password"
                                value={passwordData.old_password}
                                onChange={(e) => setPasswordData({ ...passwordData, old_password: e.target.value })}
                            />
                            <input
                                type="password"
                                placeholder="New password"
                                value={passwordData.new_password}
                                onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                            />
                            <input
                                type="password"
                                placeholder="Confirm new password"
                                value={passwordData.confirm_password}
                                onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                            />
                            <button
                                className={styles.saveButton}
                                onClick={handleChangePassword}
                            >
                                Save Password
                            </button>
                        </div>
)}
                    <button className={styles.deleteButton} onClick={handleDeleteAccount}>
                        Delete Account
                    </button>
                </div>
            </section>
            </div>
        </main>
    );
}