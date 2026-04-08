"use client";

import React from "react";
import styles from "./page.module.css";

import BackButton from "../../../../../components/mobile/BackButton";

import { useParams } from "next/navigation";

import Header from "@/components/mobile/mobileHeader";


// FAKE DATA UNTIL BACKEND SUPPORT

// Map for the icons used
const iconMap: Record<string, string> = {
    time: "/clock.png",
    location: "/location.png",
};

type Section = {
    id: string;
    title: string;
    subtitle: string;
    time?: string;
    location?: string;
    details?: string[];
};

// FAKE DATA UNTIL BACKEND SUPPORT

const sections: Section[] = [
    {
        id: "day1",
        title: "Day 1",
        subtitle: "July 5, 2026",
        time: "3:00 PM",
        location: "Calgary Tower",
        details: [
            "Lunch at the Calgary Tower",
        ],
    },
    {
        id: "day2",
        title: "Day 2",
        subtitle: "July 6, 2026",
        time: "1:00 PM",
        location: "Banff National Park",
        details: [
            "Visit Banff National Park",
        ],
    },
    {
        id: "day3",
        title: "Day 3",
        subtitle: "July 7, 2026",
        time: "9:00 AM",
        location: "Wildlife Tour",
        details: [
            "Wildlife Tour",
        ],
    },
];

export default function MobileItineraryPage() {
    const [openSection, setOpenSection] = React.useState<string | null>(null);

    const toggleSection = (id: string) => {
        setOpenSection((prev) => (prev === id ? null : id));
    };

    const params = useParams();
    const slug = params?.slug as string;

    if (!slug) return null;

    return (
        <main className={styles.container}>

            <Header />

            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>Itinerary</h1>

                <BackButton to={`/mobile/trips/${slug}`} />


                <span className={styles.subtitle}>National Park Vacation</span>

                {/* Render itinerary sections */}
                {sections.map((section) => {
                    const isOpen = openSection === section.id;

                    return (
                        <div key={section.id} className={styles.card}>
                            {/* Card header */}
                            <div
                                className={styles.cardHeader}
                                onClick={() => toggleSection(section.id)}
                            >
                                <div className={styles.left}>
                                    <div className={styles.cardTitle}>{section.title}</div>
                                    <div className={styles.cardSubtitle}>{section.subtitle}</div>
                                </div>

                                <div
                                    className={`${styles.arrow} ${isOpen ? styles.open : ""}`}
                                >
                                    ⌄
                                </div>
                            </div>

                            {/* Expandable content */}
                            {isOpen && section.details && (
                                <div className={styles.cardContentOpen}>
                                    {section.details.map((d, index) => (
                                        <p key={index}>
                                            {d}
                                        </p>
                                    ))}

                                    {/* Time and location details */}
                                    {section.time && (
                                        <p>
                                            <img
                                                src={iconMap.time}
                                                alt="Clock"
                                                className={styles.iconImage}
                                            />
                                            {` ${section.time}`}
                                        </p>
                                    )}

                                    {section.location && (
                                        <p>
                                            <img
                                                src={iconMap.location}
                                                alt="Location Pin"
                                                className={styles.iconImage}
                                            />
                                            {` ${section.location}`}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </main>
    );
}
