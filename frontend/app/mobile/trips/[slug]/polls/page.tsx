"use client";

import React, { useState, useEffect } from "react";
import styles from "./page.module.css";

import BackButton from "../../../../../components/mobile/BackButton";

import { useParams } from "next/navigation";

import Header from "@/components/mobile/mobileHeader";


// FAKE POLL DATA
// REPLACE LATER FOR BACKEND STUFF
// Poll data type
type Poll = {
    question: string;
    options: { text: string; votes: number }[];
    answered: boolean;
};

const initialPolls: Poll[] = [
    {
        question: "Where should we eat?",
        options: [
            { text: "Italian", votes: 3 },
            { text: "Mexican", votes: 1 },
            { text: "Sushi", votes: 2 },
            { text: "BBQ", votes: 0 },
        ],
        answered: false,
    },
    {
        question: "Should we go to the beach with turtles?",
        options: [
            { text: "Yes", votes: 1 },
            { text: "No", votes: 0 },
        ],
        answered: false,
    },
    {
        question: "Are you sure you guys want to go to Mexico?",
        options: [
            { text: "Yes", votes: 4 },
            { text: "No", votes: 2 },
        ],
        answered: true,
    },
];

export default function MobilePollsPage() {
    const [polls, setPolls] = useState<Poll[]>([]);
    const [activePollIndex, setActivePollIndex] = useState<number | null>(null);
    const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
    const apiBase = "http://localhost:8000/api";

    useEffect(() => {
        if (!slug) return;
    fetch(`${apiBase}/trips/${slug}/polls/`, {
        headers: getAuthHeaders(),
    })
        .then((res) => res.json())
        .then((data) => {
        if (Array.isArray(data)) {
            const formatted = data.map((p: any) => ({
                question: p.question,
                options: p.options || [],
                answered: p.answered || false,
            }));

            setPolls(formatted);
        }
        })
        .catch((err) => {
        console.log("Failed to fetch polls", err);
        });
    }, []);

    const params = useParams();
    const slug = params?.slug as string;

    const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    });

    const handleVote = (optionIndex: number) => {
        if (activePollIndex === null) return;
        const newPolls = [...polls];
        newPolls[activePollIndex].options[optionIndex].votes += 1;
        newPolls[activePollIndex].answered = true;
        setPolls(newPolls);
        setSelectedOptionIndex(optionIndex);
    };

    const unansweredPolls = polls.filter((p) => !p.answered);
    const answeredPolls = polls.filter((p) => p.answered);

    if (!slug) return null;

    return (
        <main className={styles.container}>

            <Header />

            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>Polls</h1>

                <BackButton to={`/mobile/trips/${slug}`} />


                <span className={styles.subtitle}>National Park Vacation</span>

                {activePollIndex === null ? (
                    <>
                        {/* Unanswered Polls Section */}
                        <div className={styles.pollSectionWrapper}>
                            <h1 className={styles.pollSectionHeader}>Unanswered Polls</h1>
                            <section className={styles.card}>
                                {unansweredPolls.length === 0 && <p>No polls left to vote.</p>}
                                {unansweredPolls.map((poll, index) => (
                                    <div
                                        key={index}
                                        className={styles.pollItem}
                                        onClick={() => {
                                            setActivePollIndex(polls.indexOf(poll));
                                            setSelectedOptionIndex(null);
                                        }}
                                    >
                                        <span className={styles.pollQuestionText}>{poll.question}</span>
                                        <button className={styles.button}>Vote</button>
                                    </div>
                                ))}
                            </section>
                        </div>

                        {/* Answered Polls Section */}
                        <div className={styles.pollSectionWrapper}>
                            <h1 className={styles.pollSectionHeader}>Answered Polls</h1>
                            <section className={styles.card}>
                                {answeredPolls.length === 0 && <p>No polls answered yet.</p>}
                                {answeredPolls.map((poll, index) => (
                                    <div
                                        key={index}
                                        className={styles.pollItem}
                                        onClick={() => {
                                            setActivePollIndex(polls.indexOf(poll));
                                            setSelectedOptionIndex(null);
                                        }}
                                    >
                                        <span className={styles.pollQuestionText}>{poll.question}</span>
                                        <button className={styles.button}>View Results</button>
                                    </div>
                                ))}
                            </section>
                        </div>
                    </>
                ) : (
                    // Poll Detail / Voting View
                    <section className={styles.card}>
                        <button
                            className={styles.backButton}
                            onClick={() => setActivePollIndex(null)}
                        >
                            ← Back
                        </button>
                        <h2>{polls[activePollIndex].question}</h2>

                        {!polls[activePollIndex].answered ? (
                            <div style={{ marginTop: "12px" }}>
                                {polls[activePollIndex].options.map((option, i) => (
                                    <button
                                        key={i}
                                        className={`${styles.pollOptionButton} ${
                                            selectedOptionIndex === i ? styles.selected : ""
                                        }`}
                                        onClick={() => handleVote(i)}
                                    >
                                        {option.text}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.pollResult}>
                                {polls[activePollIndex].options.map((option, i) => {
                                    const totalVotes = polls[activePollIndex].options.reduce(
                                        (sum, o) => sum + o.votes,
                                        0
                                    );
                                    const percent = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                                    return (
                                        <div key={i} className={styles.pollResultItem}>
                                            <span>{option.text}</span>
                                            <div className={styles.resultBar}>
                                                <div
                                                    className={styles.resultBarFill}
                                                    style={{ width: `${percent}%` }}
                                                >
                                                    {option.votes}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </main>
    );
}