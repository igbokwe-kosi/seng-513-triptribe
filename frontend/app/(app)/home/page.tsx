'use client';

import { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';

import {
    XMarkIcon,
    TrashIcon,
} from '@heroicons/react/20/solid';


type DashboardSection = {
  title: string;
  message: string;
  actionLabel?: string;
};

type Friend = {
  id: number;
  name: string;
  username: string;
  // initial: string;
  profilePictureUrl?: string;
};

/**
type PendingRequestApiResponse = {
  id: number;
  from_username: string;
  from_name: string;
};
 **/

type Trip = {
    id: number; // trip id
    title: string; // trip name
    start_date: string;
    end_date: string;

    // pic for trip card
    image_url: string;
};

type Countdown = {
    id: number;
    title: string;
    target_date: string;
    description?: string;
};

type Poll = {
    id: number;
    question: string;
    trip_id: number;
};

type DashboardPoll = Poll & {
    tripTitle: string;
    name: string;
};

const dashboardSections: DashboardSection[] = [
  {
    title: 'Upcoming Trips',
    message: 'You do not have any upcoming trips.',
    actionLabel: 'Start a Trip',
  },
  {
    title: 'Countdowns',
    message: 'You do not have any countdowns.',
    actionLabel: 'Start a Countdown',
  },
  {
    title: 'Unanswered Polls',
    message: 'You do not have any unanswered polls.',
  },
  {
    title: 'Friend Request',
    message: 'You do not have any requests.',
  },
];

export default function HomePage() {

    // const [friendPendingDelete, setFriendPendingDelete] = useState<Friend | null>(null,);

    const [friendRequests, setFriendRequests] = useState<Friend[]>([]);

    const apiBase = 'http://localhost:8000/api';

    const[trips, setTrips] = useState<Trip[]>([]);

    const [countdowns, setCountdowns] = useState<Countdown[]>([]);

    const[polls, setPolls] = useState<Poll[]>([]);

    const router = useRouter();

    const { toasts, showToast, dismissToast } = useToast();

    const [showCountdownForm, setShowCountdownForm] = useState(false);
    const [newCountdownTitle, setNewCountdownTitle] = useState("");
    const [newCountdownDate, setNewCountdownDate] = useState("");
    const [countdownError, setCountdownError] = useState("");

    const [selectedTripId, setSelectedTripId] = useState<string>("");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [countdownToDelete, setCountdownToDelete] = useState<any>(null); // Change 'any' to appropriate type

    // helper function to get the countdown days
    const getDaysLeft = (targetDate: string) => {
        const now = new Date();
        const end = new Date(targetDate);
        const diffTime = end.getTime() - now.getTime();
        // convert to days
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // ensure no negative days
        return diffDays > 0 ? diffDays : 0;
    };

    const handleCreateCountdown = async () => {
        if (!newCountdownTitle || !newCountdownDate || !selectedTripId) {
            setCountdownError("Please select a trip, enter a title, and choose a date");
            return;
        }
        const today = new Date(); today.setHours(0, 0, 0, 0);
        if (newCountdownDate < today.toISOString().split("T")[0]) {
            setCountdownError("Countdown date cannot be in the past.");
            return;
        }

        try {
            const res = await fetch(`${apiBase}/trips/countdowns/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("access_token")}`,
                },
                body: JSON.stringify({
                    title: newCountdownTitle,
                    target_date: new Date(newCountdownDate).toISOString(),
                    trip: selectedTripId,
                }),
            });

            const text = await res.text();
            console.log("Countdown response:", res.status, text);

            if (!res.ok) throw new Error(`Failed to create countdown: ${text}`);

            await loadDashboard(); // refresh dashboard

            // Reset form and hide it
            setNewCountdownTitle("");
            setNewCountdownDate("");
            setSelectedTripId("");
            setShowCountdownForm(false);
            setCountdownError("");

            // Show success toast
            showToast("Countdown created successfully!");  // <-- Here is the toast

        } catch (err: any) {
            console.error(err);
            setCountdownError(err.message || "Error creating countdown");
        }
    };

    const handleDeleteCountdown = async (id: number | null) => {
        if (!id) return;

        try {
            const token = localStorage.getItem('access_token');
            if (!token) throw new Error('No access token found');

            const res = await fetch(`http://127.0.0.1:8000/api/trips/countdowns/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(`Failed to delete from server: ${res.status} ${text}`);
            }

            // Remove the deleted countdown from the list
            setCountdowns((prev) => prev.filter((cd) => cd.id !== id));

        } catch (error) {
            console.error('Delete failed:', error);
            showToast('Something went wrong while deleting the countdown.', 'error');
        }
    };

    const handleActionClick = (sectionTitle: string) => {
        switch(sectionTitle) {
            case 'Upcoming Trips':
                router.push('/trips/create');
                break;
            case 'Countdowns':
                setShowCountdownForm(!showCountdownForm);
                break;
            case 'Friend Request':
                router.push('/friends');
                break;
            default:
                break;
        }
    };

    const loadDashboard = async () => {
        try {
            // Fetch dashboard data
            const dashboardRes = await fetch(`${apiBase}/dashboard/`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                },
            });

            const dashboardData = await dashboardRes.json();
            console.log("Dashboard raw data:", dashboardData);

            // Fetch full trip details data
            const trips = await Promise.all(
                (dashboardData.upcoming_trips ?? []).map(async (tripSummary: { id: any; }) => {
                    const tripRes = await fetch(`${apiBase}/trips/${tripSummary.id}/`, {
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
                        },
                    });
                    const trip = await tripRes.json();
                    console.log("Trip fetched:", trip);

                    // Use the image if exists
                    // if not then null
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
                    };
                })
            );

            // console.log("Trips after enrichment:", trips);

            // Map trip ID to the title for polls
            const tripTitleMap = Object.fromEntries(trips.map(t => [t.id, t.title]));

            // Countdowns
            const countdowns = (dashboardData.countdowns ?? []).map((c: { id: any; title: any; target_date: any; }) => ({
                id: c.id,
                title: c.title,
                target_date: c.target_date,
            }));

            // Polls with trip title
            const polls: DashboardPoll[] = (dashboardData.unanswered_polls ?? []).map((poll: { trip_id: any; trip: any; id: any; question: any; name: any; }) => {
                const tripTitle = tripTitleMap[poll.trip_id ?? poll.trip] ?? "Unknown Trip";
                return {
                    id: poll.id,
                    trip_id: poll.trip_id ?? poll.trip,
                    question: poll.question,
                    tripTitle,
                    name: poll.name,
                };
            });

            // Friend requests
            // use from_name fallback to from_username
            const friendRequests = (dashboardData.friend_requests ?? []).map((f: { id: any; from_name: string; from_username: any; }) => ({
                id: f.id,
                name: f.from_name?.trim() || f.from_username,
                username: f.from_username,
            }));

            // Update state
            setTrips(trips);
            setCountdowns(countdowns);
            setPolls(polls);
            setFriendRequests(friendRequests);

        } catch (err) {
            console.error("Failed to load dashboard:", err);
        }
    };


    // FAKE DATA TO TEST

        /**

    const loadDashboard = async () => {
            // Mock data for testing
            const data = {
                upcoming_trips: [
                    {
                        id: 1,
                        title: "Beach Trip",
                        start_date: "2026-04-15",
                        end_date: "2026-04-20",
                        image_url: "https://picsum.photos/200/150",
                    },
                ],
                countdowns: [
                    {
                        id: 1,
                        title: "Summer Vacation",
                        target_date: "2026-07-01T10:00:00Z",
                    },
                ],
                unanswered_polls: [
                    {
                        id: 1,
                        question: "Where should we stay for Spring Break?",
                        trip_id: 1, // needed for redirect
                    },
                ],
                friend_requests: [
                    {
                        id: 1,
                        name: "Alice Johnson",
                        username: "alice123",
                    },
                ],
            };

            // Set state
            setTrips(data.upcoming_trips);
            setCountdowns(data.countdowns);
            setFriendRequests(data.friend_requests);

            // optional: store polls in state if you want to render them
            setPolls(data.unanswered_polls);
        };
        **/

    useEffect(() => {
        (async () => {
            await loadDashboard();
        })();
        }, []);

    return (
      <>
          <title>Dashboard | TripTribe</title>

          {/* Toast Notifications */}
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />

            <section className="mx-auto w-full max-w-400 pb-16">

                <h1 className="font-[Ibarra_Real_Nova,serif] text-5xl font-bold text-slate-900 tracking-[-0.1em]">
                    Dashboard
                </h1>

                <div className="mt-10 rounded-3xl border border-slate-200 bg-[#e8f2f4] p-4 sm:p-5 shadow-2xl">

                    <div className="space-y-4">

                        {dashboardSections.map((section) => (
                            <article
                                key={section.title}
                                className="rounded-2xl bg-[#f6f6f6] p-3 sm:p-4"
                            >
                                <h2 className="text-sm sm:text-base font-semibold text-slate-900 tracking-wide ">
                                    {section.title}
                                </h2>

                                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                                    <div className="w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500">
                                        {section.title === 'Upcoming Trips' ? (
                                            trips.length === 0 ? (
                                                'You do not have any upcoming trips.'
                                            ) : (
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                    {trips.map((trip) => (
                                                        <div
                                                            key={trip.id}
                                                            // MAKING CARD CLICKABLE
                                                            className="rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden cursor-pointer hover:shadow-2xl transition"
                                                            onClick={() => router.push(`/trips/${trip.id}`)}
                                                        >
                                                            {trip.image_url ? (
                                                                <img
                                                                    src={trip.image_url}
                                                                    alt={trip.title}
                                                                    className="w-full h-40 object-cover"
                                                                />
                                                            ) : (
                                                                <div
                                                                    className="w-full h-40"
                                                                    // color if no pic
                                                                    style={{ backgroundColor: '#00c8b3' }}
                                                                />
                                                            )}
                                                            <div className="p-3">
                                                                <h3 className="text-sm font-semibold text-slate-900">{trip.title}</h3>
                                                                <p className="text-xs text-slate-500">
                                                                    {new Date(trip.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} -{' '}
                                                                    {new Date(trip.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )
                                        ) : section.title === 'Countdowns' ? (
                                            <div className="flex flex-col gap-2">
                                                {countdowns.length === 0 ? (
                                                    'You do not have any countdowns.'
                                                ) : (

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        {countdowns.map((cd) => (
                                                            <div
                                                                key={cd.id}
                                                                className="rounded-xl border border-slate-200 bg-white shadow-lg p-3 flex flex-col gap-2"
                                                            >
                                                                <div className="flex justify-between items-start">
                                                                    <div>
                                                                        <h3 className="text-sm font-semibold text-slate-900">{cd.title}</h3>
                                                                        <p className="text-xs text-slate-500">
                                                                            {getDaysLeft(cd.target_date)} days left
                                                                        </p>
                                                                    </div>

                                                                    {/* DELETE BUTTON */}
                                                                    <button
                                                                        onClick={() => {
                                                                            setCountdownToDelete(cd);
                                                                            setShowDeleteModal(true);
                                                                        }}
                                                                        className="text-slate-400 hover:text-red-500 transition"
                                                                    >
                                                                        <TrashIcon className="h-4 w-4" />
                                                                    </button>
                                                                </div>

                                                                {cd.description && (
                                                                    <p className="text-xs text-slate-400">{cd.description}</p>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Inline Countdown Form */}
                                                {showCountdownForm && (
                                                    <div className="mt-3 p-3 border rounded bg-white shadow-sm flex flex-col gap-2">
                                                        {/* Select Trip */}
                                                        <select
                                                            value={selectedTripId}
                                                            onChange={(e) => setSelectedTripId(e.target.value)}
                                                            className="w-full px-2 py-1 border rounded text-sm"
                                                        >
                                                            <option value="">Select Trip</option>
                                                            {trips.map((trip) => (
                                                                <option key={trip.id} value={trip.id.toString()}>
                                                                    {trip.title}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        {/* Countdown Title */}
                                                        <input
                                                            type="text"
                                                            placeholder="Countdown Title"
                                                            value={newCountdownTitle}
                                                            onChange={(e) => setNewCountdownTitle(e.target.value)}
                                                            className="w-full px-2 py-1 border rounded text-sm"
                                                        />

                                                        {/* Countdown Date */}
                                                        <input
                                                            type="date"
                                                            value={newCountdownDate}
                                                            onChange={(e) => setNewCountdownDate(e.target.value)}
                                                            className="w-full px-2 py-1 border rounded text-sm"
                                                        />

                                                        {/* Submit Button */}
                                                        <button
                                                            type="button"
                                                            className="shrink-0 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]"
                                                            onClick={handleCreateCountdown}
                                                        >
                                                            Create Countdown
                                                        </button>

                                                        {/* Error Message */}
                                                        {countdownError && (
                                                            <p className="text-red-600 text-xs">{countdownError}</p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                        ) : section.title === 'Unanswered Polls' ? (
                                            polls.length === 0 ? (
                                                'You do not have any unanswered polls.'
                                            ) : (
                                                <ul className="space-y-2">
                                                    {polls.map((poll) => (
                                                        <li
                                                            key={poll.id}
                                                            className="rounded-xl border border-slate-200 bg-white shadow-sm p-3 flex justify-between items-center"
                                                        >
                                                              <span className="text-sm text-slate-900">
                                                              <strong>{(poll as Poll & { tripTitle: string; name: string }).tripTitle}</strong> - {(poll as Poll & { tripTitle: string; name: string }).name}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="shrink-0 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]"
                                                                onClick={() => router.push(`/trips/${poll.trip_id}/polling`)}
                                                            >
                                                                Vote
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )
                                        ) : section.title === 'Friend Request' ? (
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                {/* Friend request list or message */}
                                                <div className="w-full">
                                                    {friendRequests.length === 0 ? (
                                                        'You do not have any requests.'
                                                    ) : (
                                                        <ul className="space-y-1">
                                                            {friendRequests.map((req) => (
                                                                <li key={req.id} className="truncate">
                                                                    @{req.username}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>

                                                {/* button to go to friends page */}
                                                <button
                                                    type="button"
                                                    className="shrink-0 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]"
                                                    onClick={() => handleActionClick(section.title)}
                                                >
                                                    View Requests
                                                </button>
                                            </div>
                                        ) : null}

                                    </div>

                                    {section.actionLabel && (
                                        <button
                                            type="button"
                                            className="shrink-0 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]"
                                            onClick={() => handleActionClick(section.title)}
                                        >
                                            {section.actionLabel}
                                        </button>
                                    )}

                                    {showDeleteModal && (
                                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4">
                                            <div className="w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl">
                                                <div className="flex items-start justify-between gap-4">
                                                    <h3 className="text-2xl font-semibold leading-tight text-slate-900">
                                                        Delete "{countdownToDelete?.title}"?
                                                    </h3>
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowDeleteModal(false)}
                                                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5"
                                                    >
                                                        <XMarkIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <p className="mt-4 text-sm text-slate-700">
                                                    This will permanently delete the countdown and cannot be undone.
                                                </p>
                                                <div className="mt-5 flex items-center justify-end gap-2">
                                                    {/* Cancel Button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowDeleteModal(false)}  // Close modal
                                                        className="rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white"
                                                    >
                                                        Cancel
                                                    </button>
                                                    {/* Confirm Delete Button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (countdownToDelete?.id) {
                                                                // Call the delete function
                                                                handleDeleteCountdown(countdownToDelete.id);
                                                                // Add a toast after successful deletion
                                                                showToast("Countdown deleted successfully.");
                                                            }
                                                            setShowDeleteModal(false);
                                                        }}
                                                        className="rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </article>

                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
