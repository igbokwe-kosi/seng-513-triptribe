"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import BackButton from "../../../../../components/mobile/BackButton";
import { useParams } from "next/navigation";
import Header from "@/components/mobile/mobileHeader";

type Member = {
    user_id: number;
    name: string;
    username: string;
    role: "leader" | "member" | "viewer";
};

export default function MobileMembersPage() {
    const params = useParams();
    const slug = params?.slug as string;

    const [members, setMembers] = useState<Member[]>([]);
    const [tripName, setTripName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!slug) return;
        const token = localStorage.getItem('access_token');
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch(`http://localhost:8000/api/trips/${slug}/`, { headers }),
            fetch(`http://localhost:8000/api/trips/${slug}/members/`, { headers }),
        ])
            .then(async ([tripRes, membersRes]) => {
                if (!tripRes.ok) throw new Error('Trip not found');
                const tripData = await tripRes.json();
                const membersData: Member[] = membersRes.ok ? await membersRes.json() : [];
                setTripName(tripData.name);
                setMembers(membersData);
            })
            .catch(() => setError('Could not load members.'))
            .finally(() => setLoading(false));
    }, [slug]);

    if (!slug) return null;

    return (
        <main className={styles.container}>
            <Header />
            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>Members Overview</h1>
                <BackButton to={`/mobile/trips/${slug}`} />
                <span className={styles.subtitle}>{tripName}</span>

                <section className={styles.card}>
                    <h2>Current Members</h2>

                    {loading && <p>Loading...</p>}
                    {error && <p>{error}</p>}

                    {!loading && !error && members.map(({ user_id, name, username, role }) => (
                        <div key={user_id} className={styles.friendItem}>
                            <div className={styles.friendLeft}>
                                <div className={styles.friendAvatar}>
                                    {(name || username).charAt(0).toUpperCase()}
                                </div>
                                <div className={styles.friendNames}>
                                    <span className={styles.friendName}>
                                        {name || username}
                                        {role === "leader" && " 👑"}
                                    </span>
                                    <span className={styles.friendUsername}>
                                        {username}
                                    </span>
                                </div>
                            </div>
                            <div
                                className={`${styles.roleBadge} ${
                                    role === "leader" ? styles.leader : styles.member
                                }`}
                            >
                                {role.charAt(0).toUpperCase() + role.slice(1)}
                            </div>
                        </div>
                    ))}

                    {!loading && !error && members.length === 0 && (
                        <p>No members found.</p>
                    )}
                </section>
            </div>
        </main>
    );
}
