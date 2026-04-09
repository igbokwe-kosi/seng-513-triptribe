"use client";

import React from "react";

import styles from "./page.module.css";

import BackButton from "../../../../../components/mobile/BackButton";

import { useParams } from "next/navigation";

import Header from "@/components/mobile/mobileHeader";

// FAKE MEMBER DATA
type Member = {
    name: string;
    username: string;
    role: "leader" | "member";
};

const members: Member[] = [
    { name: "John Doe", username: "johndoey", role: "leader" },
    { name: "Jane Smith", username: "janesmithy", role: "member" },
    { name: "Bob Johnson", username: "bjohnson", role: "member" },
    { name: "Alice Williams", username: "awilliams1", role: "member" },
];

export default function MobileMembersPage() {
    const params = useParams();
    const slug = params?.slug as string;

    if (!slug) return null;

    return (

        <main className={styles.container}>

            <Header />

            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>Members Overview</h1>


                <BackButton to={`/mobile/trips/${slug}`} />

                <span className={styles.subtitle}>National Park Vacation</span>

                {/* Current Members */}
                <section className={styles.card}>
                    <h2>Current Members</h2>

                    {members.map(({ name, username, role }) => (
                        <div key={username} className={styles.friendItem}>
                            <div className={styles.friendLeft}>
                                <div className={styles.friendAvatar}>
                                    {name.charAt(0)}
                                </div>

                                <div className={styles.friendNames}>
                                    <span className={styles.friendName}>
                                        {name}
                                        {role === "leader" && " 👑"}
                                    </span>
                                    <span className={styles.friendUsername}>
                                        {username}
                                    </span>
                                </div>
                            </div>

                            <div
                                className={`${styles.roleBadge} ${
                                    role === "leader"
                                        ? styles.leader
                                        : styles.member
                                }`}
                            >
                                {role === "leader" ? "Leader" : "Member"}
                            </div>
                        </div>
                    ))}
                </section>

                {/* Invite Members */}
                <section className={styles.card}>
                    <h2>Invite new members</h2>

                    <div className={styles.inputContainer}>
                        <input
                            className={styles.inputField}
                            type="text"
                            placeholder="Search by username or email address"
                        />
                        <button className={styles.button}>
                            Send Invite ✉
                        </button>
                    </div>
                </section>
            </div>
        </main>
    );
}