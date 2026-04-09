"use client";

import React, { useState, useEffect } from "react";
import styles from "./page.module.css";

import BackButton from "../../../../../components/mobile/BackButton";

import { useParams } from "next/navigation";

import Header from "@/components/mobile/mobileHeader";


// FAKE POLL DATA
// REPLACE LATER FOR BACKEND STUFF
// Poll data type
type Option = {
    id: number;
    text: string;
    votes: number;
};

type Poll = {
    id: number;
    question: string;
    options: Option[];
    answered: boolean;
};

const initialPolls: Poll[] = [
    {
        id: 1,
        question: "Where should we eat?",
        options: [
            { id: 1, text: "Italian", votes: 3 },
            { id: 2, text: "Mexican", votes: 1 },
        ],
        answered: false,
    },
];
export default function MobilePollsPage() {
    const [polls, setPolls] = useState<Poll[]>([]);
    const [activePollIndex, setActivePollIndex] = useState<number | null>(null);
    const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
    const apiBase = "http://localhost:8000/api";
    const params = useParams();
    const slug = params?.slug as string;
    const [pollError, setPollError] = useState(false);

    useEffect(() => {
        if (!slug) return;
        fetch(`${apiBase}/trips/${slug}/polls/`, {
            headers: getAuthHeaders(),
        })
            .then((res) => {
                if (!res.ok) {
                    console.log("Poll fetch failed with status:", res.status);
                    setPollError(true);
                    return [];
                }
                return res.json();
            })
            .then((data) => {
        if (Array.isArray(data)) {
            const formatted = data.map((p: any) => ({
                id: p.id,
                question: p.question,
                options: (p.options || []).map((o: any) => ({
                    id: o.id,
                   text: o.text,
                    votes: o.votes || 0,
                })),
                answered: p.answered || false,
            }));

            setPolls(formatted);
        }
        })
        .catch((err) => {
        console.log("Failed to fetch polls", err);
        });
}, [slug]);

    const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    });

    const handleVote = (optionIndex: number) => {
        if (activePollIndex === null) return;

        const poll = polls[activePollIndex];
        const option = poll.options[optionIndex];

        fetch(`${apiBase}/polls/${poll.id}/votes/`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                option_id: option.id,
            }),
        }).catch((err) => console.log("vote failed", err));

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
                                {pollError ? (
                                <p>Unable to load polls.</p>
                                ) : unansweredPolls.length === 0 ? (
                                    <p>No polls left to vote.</p>
                                ) : null}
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
                                {pollError ? (
                                    <p>Unable to load polls.</p>
                                ) : answeredPolls.length === 0 ? (
                                    <p>No polls answered yet.</p>
                                ) : null}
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