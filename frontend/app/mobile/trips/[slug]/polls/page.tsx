'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.css';

import BackButton from '../../../../../components/mobile/BackButton';
import { useParams } from 'next/navigation';
import Header from '@/components/mobile/mobileHeader';

type PollStatus = 'open' | 'approved' | 'vetoed';

type Poll = {
  id: number;
  name: string;
  desc: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  status: PollStatus;
  yes_count: number;
  no_count: number;
};

export default function MobilePollsPage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [activePoll, setActivePoll] = useState<Poll | null>(null);
  const [tripName, setTripName] = useState('');
  const [pollError, setPollError] = useState(false);

  const [userVotes, setUserVotes] = useState<Record<number, boolean>>({});
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const apiBase = '${process.env.NEXT_PUBLIC_API_URL}/api';
  const params = useParams();
  const slug = params?.slug as string;

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('access_token')}`,
  });

  function getCurrentUserId(): number | null {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.user_id ?? null;
    } catch {
      return null;
    }
  }

  useEffect(() => {
    setCurrentUserId(getCurrentUserId());
  }, []);

  useEffect(() => {
    if (!slug) return;
    fetch(`${apiBase}/trips/${slug}/`, { headers: getAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.name) setTripName(data.name);
      });
  }, [slug]);

  useEffect(() => {
    if (!slug || currentUserId === null) return;

    fetch(`${apiBase}/trips/${slug}/polls/`, {
      headers: getAuthHeaders(),
    })
      .then((res) => {
        if (!res.ok) {
          setPollError(true);
          return [];
        }
        return res.json();
      })
      .then(async (data) => {
        if (!Array.isArray(data)) return;

        setPolls(data);

        const voteMap: Record<number, boolean> = {};

        await Promise.all(
          data.map(async (poll: Poll) => {
            const res = await fetch(
              `${apiBase}/polls/${poll.id}/votes/`,
              { headers: getAuthHeaders() }
            );

            if (res.ok) {
              const votes = await res.json();

              const myVote = votes.find(
                (v: { user: number; choice: boolean }) =>
                  v.user === Number(currentUserId)
              );

              if (myVote !== undefined) {
                voteMap[poll.id] = myVote.choice;
              }
            }
          })
        );

        setUserVotes(voteMap);
      })
      .catch(() => setPollError(true));
  }, [slug, currentUserId]);

  const handleVote = (pollId: number, choice: boolean) => {
    fetch(`${apiBase}/polls/${pollId}/votes/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ choice }),
    }).catch(() => {});

    setPolls((prev) =>
      prev.map((p) =>
        p.id === pollId
          ? {
              ...p,
              yes_count: choice ? p.yes_count + 1 : p.yes_count,
              no_count: !choice ? p.no_count + 1 : p.no_count,
            }
          : p
      )
    );


    setUserVotes((prev) => ({
      ...prev,
      [pollId]: choice,
    }));
  };

  const openPolls = polls.filter((p) => p.status === 'open');
  const approvedPolls = polls.filter((p) => p.status === 'approved');
  const vetoedPolls = polls.filter((p) => p.status === 'vetoed');

  if (!slug) return null;

  return (
    <main className={styles.container}>
      <Header />

      <div className={styles.cardsContainer}>
        <h1 className={styles.pageTitle}>Polls</h1>

        <BackButton to={`/mobile/trips/${slug}`} />
        <span className={styles.subtitle}>{tripName}</span>

        {!activePoll ? (
          <>
            {/* OPEN */}
            <div className={styles.pollSectionWrapper}>
              <h1 className={styles.pollSectionHeader}>Open Polls</h1>
              <section className={styles.card}>
                {pollError ? (
                  <p>Unable to load polls.</p>
                ) : openPolls.length === 0 ? (
                  <p>No open polls.</p>
                ) : null}

                {openPolls.map((poll) => (
                  <div
                    key={poll.id}
                    className={styles.pollItem}
                    onClick={() => setActivePoll(poll)}
                  >
                    <span className={styles.pollQuestionText}>
                      {poll.name}
                    </span>
                    <button className={styles.button}>View</button>
                  </div>
                ))}
              </section>
            </div>

            {/* APPROVED */}
            <div className={styles.pollSectionWrapper}>
              <h1 className={styles.pollSectionHeader}>Approved</h1>
              <section className={styles.card}>
                {approvedPolls.length === 0 ? <p>No approved polls.</p> : null}

                {approvedPolls.map((poll) => (
                  <div
                    key={poll.id}
                    className={styles.pollItem}
                    onClick={() => setActivePoll(poll)}
                  >
                    <span className={styles.pollQuestionText}>
                      {poll.name}
                    </span>
                    <button className={styles.button}>View</button>
                  </div>
                ))}
              </section>
            </div>

          </>
        ) : (
          <section className={styles.card}>
            <button
              className={styles.backButton}
              onClick={() => setActivePoll(null)}
            >
              ← Back
            </button>

            <h2>{activePoll.name}</h2>
            <p style={{ marginBottom: '10px' }}>{activePoll.desc}</p>

            {(() => {
              const hasVoted = activePoll.id in userVotes;
              const myVote = userVotes[activePoll.id];

              return activePoll.status === 'open' && !hasVoted ? (
                <div style={{ marginTop: '12px' }}>
                  <button
                    className={styles.pollOptionButton}
                    onClick={() => handleVote(activePoll.id, true)}
                  >
                    Yes ({activePoll.yes_count})
                  </button>

                  <button
                    className={styles.pollOptionButton}
                    onClick={() => handleVote(activePoll.id, false)}
                  >
                    No ({activePoll.no_count})
                  </button>
                </div>
              ) : (
                <div className={styles.pollResult}>
                  <p>Yes: {activePoll.yes_count}</p>
                  <p>No: {activePoll.no_count}</p>

                  {hasVoted && (
                    <p style={{ marginTop: '8px' }}>
                      You voted <b>{myVote ? 'Yes' : 'No'}</b>
                    </p>
                  )}
                </div>
              );
            })()}
          </section>
        )}
      </div>
    </main>
  );
}