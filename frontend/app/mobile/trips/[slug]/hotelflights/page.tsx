"use client";

import React from "react";
import styles from "./page.module.css";

import BackButton from "../../../../../components/mobile/BackButton";

import { useParams } from "next/navigation";

import Header from "@/components/mobile/mobileHeader";


// Map permanent for the icons of the little images
const iconMap: Record<string, string> = {
    plane: "/plane.png",
    hotel: "/hotel.png",
    car: "/car.png",
};

// Example sections — backend could replace these
type Section = {
    id: string;
    type: "plane" | "hotel" | "car";
    title: string;
    subtitle: string;
    details?: { label: string; value: string }[];
};

const sections: Section[] = [
    {
        id: "departing",
        type: "plane",
        title: "Departing Flight",
        subtitle: "July 5, 2026",
        details: [
            { label: "Airport", value: "Toronto International Airport" },
            { label: "Time", value: "10:00 am" },
            { label: "Flight #", value: "AC 1812" },
        ],
    },
    {
        id: "return",
        type: "plane",
        title: "Return Flight",
        subtitle: "July 12, 2026",
        details: [
            { label: "Airport", value: "Vancouver International Airport" },
            { label: "Time", value: "2:00 pm" },
            { label: "Flight #", value: "AC 1813" },
        ],
    },
    {
        id: "hotel",
        type: "hotel",
        title: "Hotels & Accommodations",
        subtitle: "July 5–12, 2026",
        details: [
            { label: "Hotel", value: "Mountain View Lodge" },
            { label: "Check-in", value: "July 5, 3:00 pm" },
            { label: "Check-out", value: "July 12, 11:00 am" },
        ],
    },
    {
        id: "car",
        type: "car",
        title: "Car Rental",
        subtitle: "July 5–12, 2026",
        details: [
            { label: "Company", value: "Hertz" },
            { label: "Pick-up", value: "July 5, 11:00 am" },
            { label: "Drop-off", value: "July 12, 10:00 am" },
        ],
    },
];


export default function MobileHotelFlightsPage() {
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
                {/* Page title */}
                <h1 className={styles.pageTitle}>Flights & Accommodations Overview</h1>

                <BackButton to={`/mobile/trips/${slug}`} />


                <span className={styles.subtitle}>National Park Vacation</span>

                {/* Cards */}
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
                                    <div className={styles.icon}>
                                        <img
                                            src={iconMap[section.type]}
                                            alt={section.title}
                                            className={`${styles.iconImage} ${
                                                section.id === "return" ? styles.flipIcon : ""
                                            }`}
                                        />
                                    </div>
                                    <div>
                                        <div className={styles.cardTitle}>{section.title}</div>
                                        <div className={styles.cardSubtitle}>{section.subtitle}</div>
                                    </div>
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
                                    {section.details.map((d) => (
                                        <p key={d.label}>
                                            <strong>{d.label}:</strong> {d.value}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </main>
    );
}