'use client';

// Still need implementation of new backend / frontend connections!

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  PaperAirplaneIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/20/solid';

type Friend = {
  id: number;
  name: string;
  username: string;
  initial: string;
  profilePictureUrl?: string;
};

type FriendsApiResponse = {
  id: number;
  username: string;
  name: string;
  profile_picture?: string;
};

type PendingRequestApiResponse = {
  id: number;
  from_username: string;
  from_name: string;
};

export default function FriendsPage() {
  const [friendList, setFriendList] = useState<Friend[]>([]);
  const [friendPendingDelete, setFriendPendingDelete] = useState<Friend | null>(
    null,
  );
  const [groups, setGroups] = useState<any[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [friendRequests, setFriendRequests] = useState<Friend[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const router = useRouter();

  const apiBase = 'http://localhost:8000/api';
  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('access_token')}`,
  });

  const loadFriends = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/users/friends/`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        setFriendList([]);
        return;
      }

      const data = (await res.json()) as FriendsApiResponse[];
      const friends = Array.isArray(data)
        ? data.map((f) => ({
            id: f.id,
            name: f.name,
            username: f.username,
            initial: f.name?.[0] ?? '',
            profilePictureUrl: f.profile_picture ?? undefined,
          }))
        : [];

      setFriendList(friends);
    } catch {
      setFriendList([]);
    }
  }, []);

  const loadFriendRequests = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/users/friends/pending/`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        setFriendRequests([]);
        return;
      }

      const data = (await res.json()) as PendingRequestApiResponse[];
      const requests = Array.isArray(data)
        ? data.map((r) => ({
            id: r.id,
            name: r.from_name,
            username: r.from_username,
            initial: r.from_name?.[0] ?? '',
          }))
        : [];

      setFriendRequests(requests);
    } catch {
      setFriendRequests([]);
    }
  }, []);

  const sendFriendRequest = async () => {
    try {
      const searchRes = await fetch(
        `${apiBase}/users/search/?q=${searchQuery}`,
        {
          headers: getAuthHeaders(),
        },
      );
      const users = await searchRes.json();
      if (!Array.isArray(users) || users.length === 0) {
        alert('User not found');
        return;
      }
      const userId = users[0].id;
      const res = await fetch(`${apiBase}/users/friends/send/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ user_id: userId }),
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Failed to send request');
        return;
      }
      alert('Friend request sent!');
      setSearchQuery('');
      await loadFriendRequests();
    } catch {
      alert('Unable to send request right now.');
    }
  };

  const respondToRequest = async (
    requestId: number,
    action: 'accept' | 'decline',
  ) => {
    try {
      const res = await fetch(`${apiBase}/users/friends/respond/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ request_id: requestId, action }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Unable to respond to request.');
        return;
      }

      await loadFriendRequests();
      await loadFriends();
    } catch {
      alert('Unable to respond to request right now.');
    }
  };

  const openDeletePopup = (friend: Friend) => {
    setFriendPendingDelete(friend);
  };

  const closeDeletePopup = () => {
    setFriendPendingDelete(null);
  };

  const confirmDeleteFriend = async () => {
    if (!friendPendingDelete) {
      return;
    }

    try {
      const res = await fetch(
        `${apiBase}/users/friends/${friendPendingDelete.id}/`,
        {
          method: 'DELETE',
          headers: getAuthHeaders(),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Unable to remove friend.');
        return;
      }

      setFriendList((current) =>
        current.filter(({ id }) => id !== friendPendingDelete.id),
      );
    } catch {
      alert('Unable to remove friend right now.');
      return;
    }

    closeDeletePopup();
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      alert("Enter a group name.");
      return;
    }
    try {
      const res = await fetch(`${apiBase}/groups/`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: newGroupName
        }),
      });
  
      const data = await res.json();
      console.log("GROUP RESPONSE:", data); 
  
      if (!res.ok) {
        alert(JSON.stringify(data)); 
        return;
      }
  
      setGroups((prev) => [...prev, data]);
      setNewGroupName("");
    } catch (err) {
      console.log("ERROR:", err);
    }
  };
  
  const handleLeaveGroup = async (group: any) => {
    try {
      const res = await fetch(`${apiBase}/groups/${group.id}/leave/`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to leave group");
        return;
      }
      setGroups((prev) => prev.filter((g) => g.id !== group.id));
      alert("Left group successfully.");
    } catch {
      alert("Something went wrong!");
    }
  };

  const handleDeleteGroup  = async (group: any) => {
    if (!confirm(`Are you sure you want to delete the group "${group.name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${apiBase}/groups/${group.id}/`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.status === 204) {
        setGroups((prev) => prev.filter((g) => g.id !== group.id));
        alert("Group deleted succesfully.");
      } else {
        const data = await res.json();
        if (!res.ok) {
          alert(data.error || "Failed to delete group.");
        }
      }
  } catch {
    alert("Something went wrong.");
  }
}

  useEffect(() => {
  const init = async () => {

    try {
      const res = await fetch(`${apiBase}/groups/`, {
        headers: getAuthHeaders(),})
      const data = await res.json();
      setGroups(Array.isArray(data) ? data : []);
    } catch {
      setGroups([]);
    }

    await Promise.all([loadFriends(), loadFriendRequests()]);
  };

  void init();
}, [loadFriends, loadFriendRequests]);

useEffect(() => {
  const userId = Number(localStorage.getItem('user_id'));
  setCurrentUserId(userId);
}, []);

  return (
    <section className='mx-auto w-full max-w-400 pb-20'>
      <h1 className='font-[Ibarra_Real_Nova,serif] text-5xl font-bold tracking-[-0.075em] text-slate-900'>
        My Friends
      </h1>

      <div className='mx-auto mt-8 max-w-260 rounded-3xl border border-slate-200 bg-[#e9f3f5] p-4 sm:p-5'>
        <article className='rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            New Friend Requests
          </h2>

          {friendRequests.length === 0 ? (
            <div className='mt-3 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
              You do not have any requests.
            </div>
          ) : (
            <div className='mt-3 space-y-2'>
              {friendRequests.map((request) => (
                <div
                  key={request.id}
                  className='flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5'
                >
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-semibold text-slate-900'>
                      {request.name}
                    </p>
                    <p className='truncate text-xs text-slate-500'>
                      {request.username}
                    </p>
                  </div>
                  <div className='flex items-center gap-2'>
                    <button
                      type='button'
                      onClick={() => respondToRequest(request.id, 'accept')}
                      className='rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600'
                    >
                      Accept
                    </button>
                    <button
                      type='button'
                      onClick={() => respondToRequest(request.id, 'decline')}
                      className='rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100'
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            Current Friends
          </h2>

          <div className='mt-2 space-y-2'>
            {friendList.map((friend) => (
              <div
                key={friend.username}
                className='flex items-center justify-between gap-3'
              >
                <div className='flex min-w-0 items-center gap-3'>
                  {friend.profilePictureUrl ? (
                    <Image
                      src={friend.profilePictureUrl}
                      alt={`${friend.name} profile picture`}
                      width={32}
                      height={32}
                      className='h-8 w-8 shrink-0 rounded-full object-cover'
                    />
                  ) : (
                    <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c8d8f0] text-xs font-semibold text-[#1c63f0]'>
                      {friend.initial}
                    </span>
                  )}

                  <div className='min-w-0'>
                    <p className='truncate text-sm font-semibold text-slate-900'>
                      {friend.name}
                    </p>
                    <p className='truncate text-xs text-slate-500'>
                      {friend.username}
                    </p>
                  </div>
                </div>

                <button
                  type='button'
                  onClick={() => openDeletePopup(friend)}
                  aria-label={`Remove ${friend.name}`}
                  className='inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 hover:text-rose-600'
                >
                  <TrashIcon className='h-4 w-4' aria-hidden='true' />
                </button>
              </div>
            ))}
          </div>

          {friendList.length === 0 ? (
            <div className='mt-3 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
              You do not have any friends yet.
            </div>
          ) : null}
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>
            Add New Friends
          </h2>

          <div className='mt-3 flex flex-col gap-2 sm:flex-row'>
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Send by username or email address'
              className='w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]/40'
            />
            <button
              type='button'
              onClick={sendFriendRequest}
              className='inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
            >
              Send Invite
              <PaperAirplaneIcon className='h-3.5 w-3.5' aria-hidden='true' />
            </button>
          </div>
        </article>

        <article className='mt-4 rounded-2xl bg-[#f7f7f7] p-3 sm:p-4'>
          <h2 className='text-xs font-medium text-slate-700'>Groups</h2>

      {/* GROUP LIST */}
      <div className="mt-3">
        {groups.length === 0 ? (
          <div className='w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
            You do not have any groups
          </div>
        ) : (
          <div className="space-y-2">
            {groups.map((g, index) => (
              <div
              key={g.id || index}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            >
              <span>{g.name}</span>            
              <div className="flex items-center gap-2">
                {currentUserId === g.leader?.id ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteGroup(g)}
                    className="text-xs rounded-md bg-rose-100 px-2 py-1 text-rose-600 hover:bg-rose-200"
                  >
                    Delete Group
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLeaveGroup(g)}
                    className="text-xs rounded-md bg-rose-100 px-2 py-1 text-rose-600 hover:bg-rose-200"
                  >
                    Leave Group
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => router.push(`/friends/${g.id}`)}
                  className="text-xs rounded-md bg-blue-100 px-2 py-1 text-blue-700 hover:bg-blue-200"
                >
                  {currentUserId === g.leader?.id ? 'Edit' : 'View'}
                </button>

                {currentUserId === g.leader?.id && (
                  <button
                    type="button"
                    onClick={() => router.push(`/friends/${g.id}`)}
                    className="text-xs rounded-md bg-blue-100 px-2 py-1 text-blue-700 hover:bg-blue-200"
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE GROUP */}
      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          placeholder="Group name"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
          className='flex-1 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2 text-sm'
        />

        <button
          type='button'
          onClick={handleCreateGroup}
          className='inline-flex items-center gap-1 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
        >
          Create Group
          <PaperAirplaneIcon className='h-3.5 w-3.5' aria-hidden='true' />
        </button>
      </div>
        </article>
      </div>

      {friendPendingDelete ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4'>
          <div className='w-full max-w-lg rounded-2xl border border-[#d7bcbc] bg-[#ebd4d6] p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <h3 className='text-2xl font-semibold leading-tight text-slate-900'>
                Are you sure you want to remove {friendPendingDelete.name}?
              </h3>
              <button
                type='button'
                onClick={closeDeletePopup}
                aria-label='Close delete confirmation'
                className='inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-700 transition hover:bg-black/5 hover:text-slate-900'
              >
                <XMarkIcon className='h-4 w-4' aria-hidden='true' />
              </button>
            </div>

            <p className='mt-4 text-sm text-slate-700'>
              If you remove this friend you cannot undo changes.
            </p>

            <div className='mt-5 flex items-center justify-end gap-2'>
              <button
                type='button'
                onClick={closeDeletePopup}
                className='rounded-md border border-rose-400 bg-transparent px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-400 hover:text-white'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={confirmDeleteFriend}
                className='rounded-md bg-rose-400 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500'
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
