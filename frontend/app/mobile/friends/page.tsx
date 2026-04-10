"use client";

import React, { useState, useEffect, useCallback } from "react";
import styles from "./page.module.css";
import Header from "@/components/mobile/mobileHeader";
import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';

type Friend = {
    id: number;
    name: string;
    username: string;
};

type FriendRequest = {
    id: number;
    name: string;
    username: string;
};

type Group = {
    id: number;
    name: string;
    leader?: { id: number };
};

export default function MobileFriendsPage() {
    const [friendList, setFriendList] = useState<Friend[]>([]);
    const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
    const [groups, setGroups] = useState<Group[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [newGroupName, setNewGroupName] = useState("");
    const [openDropdown, setOpenDropdown] = useState<number | null>(null);
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const apiBase = `${process.env.NEXT_PUBLIC_API_URL}/api`;
    const { toasts, showToast, dismissToast } = useToast();
    
    const getAuthHeaders = () => ({
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    });
    
    const loadFriends = useCallback(async () => {
        try {
            const res = await fetch(`${apiBase}/users/friends/`, { headers: getAuthHeaders() });
            const data = await res.json();
            setFriendList(Array.isArray(data) ? data.map((f: any) => ({
                id: f.id,
                name: f.name,
                username: f.username,
            })) : []);
        } catch {
            setFriendList([]);
        }
    }, []);


    const loadFriendRequests = useCallback(async () => {
        try {
            const res = await fetch(`${apiBase}/users/friends/pending/`, { headers: getAuthHeaders() });
            const data = await res.json();
            setFriendRequests(Array.isArray(data) ? data.map((r: any) => ({
                id: r.id,
                name: r.from_name,
                username: r.from_username,
            })) : []);
        } catch {
            setFriendRequests([]);
        }
    }, []);


    const loadGroups = useCallback(async () => {
        try {
            const res = await fetch(`${apiBase}/groups/`, { headers: getAuthHeaders() });
            const data = await res.json();
            setGroups(Array.isArray(data) ? data : []);
        } catch {
            setGroups([]);
        }
    }, []);

    useEffect(() => {
        setCurrentUserId(Number(localStorage.getItem("user_id")));
        void Promise.all([loadFriends(), loadFriendRequests(), loadGroups()]);
    }, [loadFriends, loadFriendRequests, loadGroups]);

    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteMessage, setInviteMessage] = useState("");
    const sendFriendRequest = async () => {
        if (!searchQuery.trim()) return;
        try {
            const searchRes = await fetch(`${apiBase}/users/search/?q=${searchQuery}`, { headers: getAuthHeaders() });
            const users = await searchRes.json();
            if (!Array.isArray(users) || users.length === 0) {
                console.log("User not found")
                return;
            }
            const res = await fetch(`${apiBase}/users/friends/send/`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ user_id: users[0].id }),
            });
            const data = await res.json();
            if (!res.ok) {
                showToast(data.error || "Failed to send request.", 'error');
                return;
            }
            setInviteMessage("Invite sent successfully!");
            setShowInviteModal(true);
            setSearchQuery("");
        } catch {
            setInviteMessage("User not found.");
            setShowInviteModal(true);
        }
    };


    const respondToRequest = async (requestId: number, action: "accept" | "decline") => {
        try {
            const res = await fetch(`${apiBase}/users/friends/respond/`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ request_id: requestId, action }),
            });
            if (!res.ok) return;
            await loadFriendRequests();
            await loadFriends();
        } catch {
            showToast("Unable to respond right now.", 'error');
        }
    };

    const [showRemoveModal, setShowRemoveModal] = useState(false);
    const [friendToRemove, setFriendToRemove] = useState<number | null>(null);
    const removeFriend = async (friendId: number) => {
        if (!friendId) return;
        try {
            const res = await fetch(`${apiBase}/users/friends/${friendId}/`, {
                method: "DELETE",
                headers: getAuthHeaders(),
            });
            if (!res.ok) return;
            setFriendList((prev) => prev.filter((f) => f.id !== friendId));
            setOpenDropdown(null);
        } catch {
            showToast("Unable to remove friend right now.", 'error');
        }
    };


    const handleCreateGroup = async () => {
        if (!newGroupName.trim()) {
            showToast("Enter a group name.", 'error');
            return;
        }
        try {
            const res = await fetch(`${apiBase}/groups/`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ name: newGroupName }),
            });
            const data = await res.json();
            if (!res.ok) {
                showToast(data.error || "Failed to create group.", 'error');
                return;
            }
            setGroups((prev) => [...prev, data]);
            setNewGroupName("");
        } catch {
            showToast("Something went wrong.", 'error');
        }
    };

    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [groupToLeave, setGroupToLeave] = useState<number | null>(null);
    const handleLeaveGroup = async (groupId: number) => {
        if (!groupId) return;

        try {
            const res = await fetch(`${apiBase}/groups/${groupId}/leave/`, {
                method: "POST",
                headers: getAuthHeaders(),
            });

            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Failed to leave group", 'error');
                return;
            }

            setGroups((prev) => prev.filter((g) => g.id !== groupId));
            showToast("You have left the group.", 'error');
        } catch {
            showToast("Something went wrong.", 'error');
        }
    };


    return (
        <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <main className={styles.container}>
            <Header />

            <div className={styles.cardsContainer}>
                <h1 className={styles.pageTitle}>My Friends</h1>

                {/* New Friend Requests */}
                <section className={styles.card}>
                    <h2>New Friend Requests</h2>
                    {friendRequests.length === 0 ? (
                        <span className={styles.placeholderText}>
                            You do not have any requests.
                        </span>
                    ) : (
                        friendRequests.map((req) => (
                            <div key={req.id} className={styles.friendItem}>
                                <div className={styles.friendLeft}>
                                    <div className={styles.friendAvatar}>{req.name.charAt(0)}</div>
                                    <div className={styles.friendNames}>
                                        <span className={styles.friendName}>{req.name}</span>
                                        <span className={styles.friendUsername}>{req.username}</span>
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <button className={styles.button} onClick={() => respondToRequest(req.id, "accept")}>
                                        Accept
                                    </button>
                                    <button className={styles.button} onClick={() => respondToRequest(req.id, "decline")}>
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </section>

                {/* Current Friends */}
                <section className={styles.card}>
                    <h2>Current Friends</h2>
                    {friendList.length === 0 ? (
                        <span className={styles.placeholderText}>You do not have any friends yet.</span>
                    ) : (
                        friendList.map((friend) => (
                            <div key={friend.id} className={styles.friendItem}>
                                <div className={styles.friendLeft}>
                                    <div className={styles.friendAvatar}>{friend.name.charAt(0)}</div>
                                    <div className={styles.friendNames}>
                                        <span className={styles.friendName}>{friend.name}</span>
                                        <span className={styles.friendUsername}>{friend.username}</span>
                                    </div>
                                </div>

                                <div className={styles.dropdownWrapper}>
                                    <button
                                        className={styles.button}
                                        onClick={() => setOpenDropdown(openDropdown === friend.id ? null : friend.id)}
                                    >
                                        Friend
                                        <span className={`${styles.arrow} ${openDropdown === friend.id ? styles.open : ""}`}>
                                            ▼
                                        </span>
                                    </button>

                                    {openDropdown === friend.id && (
                                        <div className={styles.dropdownMenu}>
                                            <button
                                                className={styles.dropdownItem}
                                                onClick={() => {
                                                    setFriendToRemove(friend.id);
                                                    setShowRemoveModal(true);
                                                }}
                                            >
                                                Remove Friend
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </section>

                {/* Add New Friends */}
                <section className={styles.card}>
                    <h2>Add New Friends</h2>
                    <div className={styles.inputContainer}>
                        <input
                            className={styles.inputField}
                            type="text"
                            placeholder="Search by username or email address"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button className={styles.button} onClick={sendFriendRequest}>
                            Send Invite ✉
                        </button>
                    </div>
                </section>

                {/* Groups */}
                <section className={styles.card}>
                    <h2>Groups</h2>

                    {groups.length === 0 ? (
                        <span className={styles.placeholderText}>You do not have any groups.</span>
                    ) : (
                        groups.map((group) => (
                            <div key={group.id} className={styles.friendItem}>
                                <span className={styles.friendName}>{group.name}</span>
                                    {currentUserId === group.leader?.id ? (
                                        <span className={styles.button} style={{ opacity: 0.6 }}>
                                            Leader
                                        </span>
                                    ) : (
                                        <button
                                            className={styles.button}
                                            onClick={() => {
                                                setGroupToLeave(group.id);
                                                setShowLeaveModal(true);
                                            }}
                                        >
                                            Leave
                                        </button>
                                    )}
                            </div>
                        ))
                    )}

                    <div className={styles.inputContainer} style={{ marginTop: "12px" }}>
                        <input
                            className={styles.inputField}
                            type="text"
                            placeholder="Group name"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                        />
                        <button className={styles.button} onClick={handleCreateGroup}>
                            Create Group
                        </button>
                    </div>
                </section>
            </div>
            {showRemoveModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
                <div className="bg-white rounded-2xl p-5 w-[90%] max-w-sm">
                <h3 className="text-lg font-semibold">
                    Remove this friend?
                </h3>

                <div className="mt-4 flex flex-col gap-2 md:flex-row md:justify-end">
                    <button
                    onClick={async () => {
                        if (friendToRemove !== null) {
                        await removeFriend(friendToRemove);
                        }
                        setShowRemoveModal(false);
                    }}
                    className="bg-red-500 text-white px-4 py-2 rounded"
                    >
                    Remove
                    </button>

                    <button
                    onClick={() => setShowRemoveModal(false)}
                    className="border px-4 py-2 rounded"
                    >
                    Cancel
                    </button>
                </div>
                </div>
            </div>
            )}
            {showLeaveModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
                <div className="bg-white rounded-2xl p-5 w-[90%] max-w-sm">
                <h3 className="text-lg font-semibold">
                    Leave this group?
                </h3>

                <div className="mt-4 flex flex-col gap-2 md:flex-row md:justify-end">
                    <button
                    onClick={async () => {
                        if (groupToLeave !== null) {
                        await handleLeaveGroup(groupToLeave);
                        }
                        setShowLeaveModal(false);
                    }}
                    className="bg-red-500 text-white px-4 py-2 rounded"
                    >
                    Leave
                    </button>

                    <button
                    onClick={() => setShowLeaveModal(false)}
                    className="border px-4 py-2 rounded"
                    >
                    Cancel
                    </button>
                </div>
                </div>
            </div>
            )}
            {showInviteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
                    <div className="bg-white rounded-2xl p-5 w-[90%] max-w-sm">
                    <h3 className="text-lg font-semibold">
                        {inviteMessage}
                    </h3>

                    <div className="mt-4 flex justify-end">
                        <button
                        onClick={() => setShowInviteModal(false)}
                        className="border px-4 py-2 rounded"
                        >
                        OK
                        </button>
                    </div>
                    </div>
                </div>
                )}
        </main>
        </>
    );
}