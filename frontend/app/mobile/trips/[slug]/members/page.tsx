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
    const [inviteCode, setInviteCode] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [inviteUsername, setInviteUsername] = useState('');
    const [inviteStatus, setInviteStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [inviting, setInviting] = useState(false);

    useEffect(() => {
        if (!slug) return;
        const token = localStorage.getItem('access_token');
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/`, { headers }),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/members/`, { headers }),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/invite-code/`, { headers }),
        ])
            .then(async ([tripRes, membersRes, inviteRes]) => {
                if (!tripRes.ok) throw new Error('Trip not found');
                const tripData = await tripRes.json();
                const membersData: Member[] = membersRes.ok ? await membersRes.json() : [];
                const inviteData = inviteRes.ok ? await inviteRes.json() : {};
                setTripName(tripData.name);
                setMembers(membersData);
                setInviteCode(inviteData.invite_code ?? '');
            })
            .catch(() => setError('Could not load members.'))
            .finally(() => setLoading(false));
    }, [slug]);

    async function handleInvite() {
        if (!inviteUsername.trim()) {
            setInviteStatus({ type: 'error', message: 'Please enter a username.' });
            return;
        }
        setInviting(true);
        setInviteStatus(null);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch('${process.env.NEXT_PUBLIC_API_URL}/api/trips/share_trip/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ invite_code: inviteCode, username: inviteUsername.trim() }),
            });
            const data = await res.json();
            if (!res.ok) {
                setInviteStatus({ type: 'error', message: data.error || 'Failed to send invite.' });
                return;
            }
            setInviteStatus({ type: 'success', message: `${inviteUsername.trim()} has been added!` });
            setInviteUsername('');
            // Refresh member list
            const membersRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trips/${slug}/members/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (membersRes.ok) setMembers(await membersRes.json());
        } catch {
            setInviteStatus({ type: 'error', message: 'Something went wrong. Try again.' });
        } finally {
            setInviting(false);
        }
    }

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

                <section className={styles.card}>
                    <h2>Invite new members</h2>
                    <div className={styles.inputContainer}>
                        <input
                            className={styles.inputField}
                            type="text"
                            placeholder="Search by username"
                            value={inviteUsername}
                            onChange={(e) => setInviteUsername(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
                        />
                        <button
                            className={styles.button}
                            onClick={handleInvite}
                            disabled={inviting}
                        >
                            {inviting ? 'Sending...' : 'Send Invite ✉'}
                        </button>
                    </div>
                    {inviteStatus && (
                        <p style={{ marginTop: '8px', fontSize: '13px', color: inviteStatus.type === 'success' ? '#00c8b3' : '#e11d48' }}>
                            {inviteStatus.message}
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
