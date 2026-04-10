"use client";

import React, { useEffect, useState } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import Header from "@/components/mobile/mobileHeader";

type FriendRequest = {
    id: number;
    name: string;
};


type Poll = {
    id: string;
    trip_id: string;
    question: string;
    name?: string;
    tripTitle?: string;
};

type Trip = {
    id: string;
    title: string;
    location?: string;
    image_url?: string | null;
    slug?: string;
    start_date?: string;
    end_date?: string;
};

export default function MobileDashboardPage() {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [polls, setPolls] = useState<Poll[]>([]);
    const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);

    const apiBase = "${process.env.NEXT_PUBLIC_API_URL}/api";

    const loadDashboard = async () => {
        try {

            const dashboardRes = await fetch(`${apiBase}/dashboard/`, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                },
            });

            if (!dashboardRes.ok) {
                console.error("Failed to fetch dashboard:", dashboardRes.status);
                return;
            }

            const dashboardData = await dashboardRes.json();
            console.log("Dashboard raw data:", dashboardData);

            // get the full trip details data and build tripTitleMap
            const trips = await Promise.all(

                (dashboardData.upcoming_trips ?? []).map(async (tripSummary: { id: any }) => {
                    const tripRes = await fetch(`${apiBase}/trips/${tripSummary.id}/`, {
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                        },
                    });

                    if (!tripRes.ok) {
                        console.error("Failed to fetch trip", tripSummary.id);
                        return null;
                    }

                    const trip = await tripRes.json();
                    console.log("Trip fetched:", trip);

                    // get the image
                    let imageUrl =
                        trip.image ??
                        trip.image_url ??
                        trip.cover_image ??
                        trip.photo ??
                        null;

                    if (imageUrl && imageUrl.startsWith("/")) {
                        imageUrl = `${apiBase}${imageUrl}`;
                    }

                    return {
                        id: trip.id,
                        title: trip.title ?? trip.name ?? "Untitled Trip",
                        start_date: trip.start_date,
                        end_date: trip.end_date,
                        image_url: imageUrl,
                        slug: trip.slug ?? trip.id,
                        location: trip.location ?? trip.destination ?? "Unknown location",
                    };
                })
            );

            // remove any failed fetches
            const cleanTrips = trips.filter((t): t is NonNullable<typeof t> => t !== null);

            // make up a map from trip id to title
            const tripTitleMap = Object.fromEntries(
                cleanTrips.map((t) => [t.id, t.title])
            );

            // polls with tripTitle mapped from tripTitleMap
            const polls = (dashboardData.unanswered_polls ?? []).map((poll: any) => {
                const tripId = poll.trip_id ?? poll.trip;
                const tripTitle = tripTitleMap[tripId] ?? "Unknown Trip";

                return {
                    id: poll.id,
                    trip_id: tripId,
                    question: poll.question,
                    tripTitle,
                    name: poll.name,
                };
            });

            // Friend requests
            const friendRequests = (dashboardData.friend_requests ?? []).map((f: any) => ({
                id: f.id,
                name: f.from_name?.trim() || f.from_username,
                username: f.from_username,
            }));

            // Update all states
            setTrips(cleanTrips);
            setPolls(polls);
            setFriendRequests(friendRequests);

        } catch (err) {
            console.error("Failed to load dashboard:", err);
        }
    };

    useEffect(() => {
        loadDashboard();

    }, []);

    return (
        <main className={styles.container}>
            <Header />

            {/* NOTIFICATIONS */}

            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Notifications</h2>

                {polls.length === 0 && friendRequests.length === 0 ? (
                    <div className={styles.card}>
                        <p>You have no new notifications.</p>
                    </div>
                ) : (
                    <div className={styles.notificationsList}>
                        {/* Friend Requests REDIRECT TO FIRENDS PAGE */}

                        {friendRequests.map((req) => (
                            <div key={`friend-${req.id}`} className={styles.notificationRow}>
                                <p> {req.name} sent you a friend request</p>
                                <Link href="/mobile/friends" className={styles.viewButton}>
                                    View
                                </Link>
                            </div>
                        ))}

                        {/* Polls */}
                        {polls.map((poll) => (
                            <div key={`poll-${poll.id}`} className={styles.notificationRow}>
                                <p>
                                    New poll in{" "}
                                    <span className={styles.highlight}>
                            {poll.tripTitle || "a trip"}
                        </span>
                                </p>
                                <Link href={`/mobile/trips/${poll.trip_id}`} className={styles.viewButton}>
                                    View
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* TRIPS */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Upcoming Trips</h2>

                <div className={styles.slider}>
                    {trips.length === 0 ? (
                        <p>No trips found.</p>
                    ) : (
                        trips.map((trip) => {

                            // GET THE DATE FOR THE TRIP FOR THE TRIP CARD
                            const startDate = trip.start_date
                                ? new Date(trip.start_date).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })
                                : "";

                            const endDate = trip.end_date
                                ? new Date(trip.end_date).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })
                                : "";

                            const dateText =
                                startDate && endDate ? `${startDate} - ${endDate}` : startDate || "";
                            return (
                                <Link
                                    key={trip.id}
                                    href={`/mobile/trips/${trip.slug}`}
                                    className={styles.tripCard}
                                    style={{
                                        // just like in the desktop if there is no image put solid color
                                        // BRANDING COLOR
                                        backgroundColor: trip.image_url ? "transparent" : "#00c8b3",
                                    }}
                                >
                                    {trip.image_url && (
                                        <img
                                            src={trip.image_url}
                                            alt={trip.title}
                                            className={styles.tripImage}
                                        />
                                    )}
                                    <div className={styles.cardOverlay}>
                                        <h3>{trip.title}</h3>
                                        <p>
                                            <span className={styles.locationIcon}>📍</span> {trip.location}
                                        </p>
                                        {dateText && (
                                            <p className={styles.tripDate}>
                                                {dateText}
                                            </p>
                                        )}
                                    </div>

                                </Link>
                            );
                        })
                    )}
                </div>
            </section>
        </main>
    );
}