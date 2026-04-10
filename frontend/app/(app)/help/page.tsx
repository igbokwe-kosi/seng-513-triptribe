"use client";

import { useState } from "react";

import styles from "./HelpPage.module.css";

import Image from "next/image";

export default function HelpPage() {

    const [activeTab, setActiveTab] = useState("");

    // for multiple pics
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    const exampleImages = ["/palmbackground.png", "/triptribelogo.png", "/palmbackground.png"];

    const tripImages = ["/help/trips1.2.png", "/help/trips2.1.png", "/help/trips3.png","/help/trips4.png"];


    return (


        <div className={styles.container}>

            <h1 className={styles.title}>Help Center</h1>

            <div className={styles.tabs}>

                <button
                    className={`${styles.tabButton} ${activeTab === "roles" ? styles.active : ""}`}
                    onClick={() => setActiveTab("roles")}
                >
                    Roles
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "creating a trip" ? styles.active : ""}`}
                    onClick={() => setActiveTab("creating a trip")}
                >
                    Creating a Trip
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "friends" ? styles.active : ""}`}
                    onClick={() => setActiveTab("friends")}
                >
                    Friends
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "groups" ? styles.active : ""}`}
                    onClick={() => setActiveTab("groups")}
                >
                    Groups
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "itinerary details" ? styles.active : ""}`}
                    onClick={() => setActiveTab("itinerary details")}
                >
                    Itinerary Details
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "polling" ? styles.active : ""}`}
                    onClick={() => setActiveTab("polling")}
                >
                    Polling
                </button>

                <button
                    className={`${styles.tabButton} ${activeTab === "flights and accommodations" ? styles.active : ""}`}
                    onClick={() => setActiveTab("flights and accommodations")}
                >
                    Flights and Accommodations
                </button>


            </div>

            <div className={styles.content}>

                {!activeTab && (
                    <p>Select a topic above to view help information.</p>
                )}

                {activeTab === "roles" && (
                    <div className={styles.card}>

                        {/* Image */}
                        <div className={styles.imageBox}>
                            <Image
                                src="/help/roles.png"
                                alt="Roles screenshot"
                                fill
                                className={styles.image}
                            />
                        </div>

                        {/* Text */}
                        <div className={styles.textBox}>
                            <h2>Roles</h2>
                            <p>Roles
                                While using TripTribe creating a trip allows you to assign different roles to friends added to trips.
                            </p>
                            <br />
                            <br />

                            <p>Leader</p>

                            <p>
                                Leaders have ultimate power, allowing them to veto votes in polls, create itinerary plans without polling, edit trip details, change roles of members, and much more.
                            </p>
                            <br />
                            <br />

                            <p>Member</p>

                            <p>
                                Members have the ability to add polls and itinerary plans but must be polled and approved by leader.

                            </p>
                            <br />
                            <br />

                            <p>Viewer</p>

                            <p>
                                Viewers are given view only abilities, allowing them to view planning without making any edits or polls.
                            </p>
                        </div>

                    </div>
                )}

                {activeTab === "creating a trip" && (
                    <div className={styles.card}>

                        <div className={styles.imageBox}>

                            {/* only show arrows if multiple images */}
                            {tripImages.length > 1 && (
                                <button onClick={() =>
                                    setActiveImageIndex((prev) =>
                                        (prev - 1 + tripImages.length) % tripImages.length
                                    )
                                }>
                                    {"<"}
                                </button>
                            )}

                            <Image
                                src={tripImages[activeImageIndex]}
                                alt="screenshot"
                                fill
                                className={styles.image}
                            />

                            {tripImages.length > 1 && (
                                <button onClick={() =>
                                    setActiveImageIndex((prev) =>
                                        (prev + 1) % tripImages.length
                                    )
                                }>
                                    {">"}
                                </button>
                            )}

                        </div>

                        <div className={styles.textBox}>
                            <h2>Creating a Trip</h2>
                            <p>Navigate to the trips tab on the top navigation bar. Once at the Trips page, navigate to the "Create Trip" button located on the upper left hand side. Once clicked you will be brought to a form to fill out your trip details. Once the form is submitted you will be brought to your trips own page. Enjoy planning!
                                <br />
                                <br />
                            </p>
                            <p>Note: Creating a trip, you are assigned Leader role by default, to change this negative to "Members" on your trip page to change your role and assign a new Leader in your place.</p>
                        </div>

                    </div>
                )}

                {activeTab === "friends" && (
                    <div className={styles.card}>

                        {/* Image */}
                        <div className={styles.imageBox}>
                            <Image
                                src="/help/friends1.png"
                                alt="Friends screenshot"
                                fill
                                className={styles.image}
                            />
                        </div>

                        {/* Text */}
                        <div className={styles.textBox}>
                            <h2>Friends</h2>
                            <p>Navigate to the friends tab on the top navigation bar. Once at the My Friends page, navigate down to "Add New Friends". To add your friends enter in their username or email address. </p>
                        </div>

                    </div>
                )}

                {activeTab === "groups" && (
                    <div className={styles.card}>

                        {/* Image */}
                        <div className={styles.imageBox}>
                            <Image
                                src="/palmbackground.png"
                                alt="Roles screenshot"
                                fill
                                className={styles.image}
                            />
                        </div>

                        {/* Text */}
                        <div className={styles.textBox}>
                            <h2>Roles</h2>
                            <p>Explanation goes here...</p>
                        </div>

                    </div>
                )}


                {activeTab === "itinerary details" && (
                    <div className={styles.card}>

                        <div className={styles.imageBox}>

                            {/* only show arrows if multiple images */}
                            {exampleImages.length > 1 && (
                                <button onClick={() =>
                                    setActiveImageIndex((prev) =>
                                        (prev - 1 + exampleImages.length) % exampleImages.length
                                    )
                                }>
                                    {"<"}
                                </button>
                            )}

                            <Image
                                src={exampleImages[activeImageIndex]}
                                alt="screenshot"
                                fill
                                className={styles.image}
                            />

                            {exampleImages.length > 1 && (
                                <button onClick={() =>
                                    setActiveImageIndex((prev) =>
                                        (prev + 1) % exampleImages.length
                                    )
                                }>
                                    {">"}
                                </button>
                            )}

                        </div>

                        <div className={styles.textBox}>
                            <h2>Itinerary Details</h2>
                            <p>Explanation...</p>
                        </div>

                    </div>
                )}

                {activeTab === "polling" && (
                    <div className={styles.card}>

                        {/* Image */}
                        <div className={styles.imageBox}>
                            <Image
                                src="/palmbackground.png"
                                alt="Roles screenshot"
                                fill
                                className={styles.image}
                            />
                        </div>

                        {/* Text */}
                        <div className={styles.textBox}>
                            <h2>Roles</h2>
                            <p>Explanation goes here...</p>
                        </div>

                    </div>
                )}

                {activeTab === "flights and accommodations" && (
                    <div className={styles.card}>

                        {/* Image */}
                        <div className={styles.imageBox}>
                            <Image
                                src="/palmbackground.png"
                                alt="Roles screenshot"
                                fill
                                className={styles.image}
                            />
                        </div>

                        {/* Text */}
                        <div className={styles.textBox}>
                            <h2>Roles</h2>
                            <p>Explanation here...</p>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}