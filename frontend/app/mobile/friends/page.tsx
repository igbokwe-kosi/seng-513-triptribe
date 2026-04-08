"use client";

import React from "react";
import styles from "./page.module.css";

// FAKE FRIEND DATA
// PLACEHOLDER UNTIL BACKEND
const friends = [
    { name: "John Doe", username: "johndoey" },
    { name: "Jane Smith", username: "janesmithy" },
    { name: "Bob Johnson", username: "bjohnson" },
    { name: "Kim Williams", username: "kimmyw1" },
];

// FAKE GROUP DATA
// PLACEHOLDER UNTIL BACKEND
type Group = {
    id: string;
    name: string;
};
const groups: Group[] = [];

export default function MobileFriendsPage() {
    const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);

    return (
        <main className={styles.container}>

            <header className={styles.header}>
                <div className={styles.headerText}>
                    <h1 className={styles.title}>TripTribe</h1>
                    <p className={styles.subtitle}>Plan Together. Explore Together</p>
                </div>
                <img
                    src="/triptribelogo.png"
                    alt="TripTribe Logo"
                    className={styles.logo}
                    width={48}
                    height={48}
                />
            </header>


            <div className={styles.cardsContainer}>
                <h1 className={styles.title}>My Friends</h1>

                {/* New Friend Requests */}
                <section className={styles.card}>
                    <h2>New Friend Requests</h2>
                    <span className={styles.placeholderText}>
                        You do not have any requests.
                    </span>
                </section>

                {/* Current Friends */}
                <section className={styles.card}>
                    <h2>Current Friends</h2>

                    {friends.map(({ name, username }) => (
                        <div key={username} className={styles.friendItem}>
                            <div className={styles.friendLeft}>
                                <div className={styles.friendAvatar}>
                                    {name.charAt(0)}
                                </div>
                                <div className={styles.friendNames}>
                                    <span className={styles.friendName}>{name}</span>
                                    <span className={styles.friendUsername}>
                                        {username}
                                    </span>
                                </div>
                            </div>

                            {/* Dropdown */}
                            <div className={styles.dropdownWrapper}>
                                <button
                                    className={styles.button}
                                    onClick={() =>
                                        setOpenDropdown(
                                            openDropdown === username ? null : username
                                        )
                                    }
                                >
                                    Friend
                                    <span
                                        className={`${styles.arrow} ${
                                            openDropdown === username ? styles.open : ""
                                        }`}
                                    >
                                        ▼
                                    </span>
                                </button>

                                {openDropdown === username && (
                                    <div className={styles.dropdownMenu}>
                                        <button className={styles.dropdownItem}>
                                            Remove Friend
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </section>

                {/* Add New Friends */}
                <section className={styles.card}>
                    <h2>Add New Friends</h2>
                    <div className={styles.inputContainer}>
                        <input
                            className={styles.inputField}
                            type="text"
                            placeholder="Search by username or email address"
                        />
                        <button className={styles.button}>Send Invite ✉</button>
                    </div>
                </section>

                {/* Groups */}
                <section className={styles.card}>
                    <h2>Groups</h2>

                    {groups.length === 0 ? (
                        <div className={styles.inputContainer}>
                            <span className={styles.placeholderText} style={{ flex: 1 }}>
                                You do not have any groups.
                            </span>
                            <button className={styles.button}>
                                Create Group
                            </button>
                        </div>
                    ) : (
                        <>
                            {groups.map((group) => (
                                <div key={group.id} className={styles.groupItem}>
                                    {group.name}
                                </div>
                            ))}
                            <button className={styles.button}>
                                Create Group
                            </button>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}