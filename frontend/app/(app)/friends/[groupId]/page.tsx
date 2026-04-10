'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/lib/useToast';
import { ToastContainer } from '@/components/Toast';

type User = {
  id: number;
  name: string;
  username: string;
};

type Group = {
  id: number;
  name: string;
  description?: string;
  leader: User;
  members: User[];
};

export default function EditGroupPage() {
  const params = useParams();
  const router = useRouter();
  const { groupId } = params;
  const [groupName, setGroupName] = useState('');
  const [leaderId, setLeaderId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [newMemberUsername, setNewMemberUsername] = useState('');
  const [removeMemberId, setRemoveMemberId] = useState<number | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [isLeader, setIsLeader] = useState(false);
  const { toasts, showToast, dismissToast } = useToast();

  const apiBase = `${process.env.NEXT_PUBLIC_API_URL}/api`;
  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('access_token')}`,
  });

  useEffect(() => {
    const userId = Number(localStorage.getItem('user_id'));
    setCurrentUserId(userId);
  }, []);

  const fetchGroup = async () => {
    try {
      const res = await fetch(`${apiBase}/groups/${groupId}/`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch group');
      const data = await res.json();
      setGroup(data);
      setGroupName(data.name);
      setDescription(data.description || '');
      setLeaderId(data.leader.id);
      setMembers(data.members.map((m: any) => ({
        id: m.id,
        name: m.name || m.username || 'Unknown',
        username: m.username,
      })));
    } catch {
      showToast('Something went wrong loading the group.', 'error');
    }
  };

  useEffect(() => {
    void fetchGroup();
  }, [groupId]);

  useEffect(() => {
    if (group && currentUserId) {
      setIsLeader(group.leader.id === currentUserId);
    }
  }, [group, currentUserId]);

  const handleSaveChanges = async () => {
    try {
      const res = await fetch(`${apiBase}/groups/${groupId}/`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name: groupName, description }),
      });
      if (!res.ok) {
        showToast('Failed to update group.', 'error');
        return;
      }

      if (leaderId && leaderId !== group?.leader.id) {
        const leadRes = await fetch(`${apiBase}/groups/${groupId}/transfer-leader/`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ user_id: leaderId }),
        });
        if (!leadRes.ok) {
          showToast('Failed to transfer leadership.', 'error');
          return;
        }
      }

      showToast('Group updated successfully!');
      void fetchGroup();
    } catch {
      showToast('Something went wrong.', 'error');
    }
  };

  const handleAddMember = async () => {
    if (!newMemberUsername.trim()) {
      showToast('Please enter a username', 'error');
      return;
    }
    try {
      const searchRes = await fetch(`${apiBase}/users/search/?q=${newMemberUsername}`, {
        headers: getAuthHeaders(),
      });
      const users = await searchRes.json();
      if (!Array.isArray(users) || users.length === 0) {
        showToast('User not found', 'error');
        return;
      }
      const userId = users[0].id;
      const res = await fetch(`${apiBase}/groups/${groupId}/members/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ user_id: userId }),
      });
      if (!res.ok) {
        const errData = await res.json();
        showToast(errData.error || 'Failed to add member', 'error');
        return;
      }
      showToast('Member added!');
      setNewMemberUsername('');
      void fetchGroup();
    } catch {
      showToast('Something went wrong while adding the member.', 'error');
    }
  };

  const handleRemoveMember = async () => {
    if (!removeMemberId) {
      showToast('Please select a member to remove', 'error');
      return;
    }
    try {
      const res = await fetch(`${apiBase}/groups/${groupId}/members/`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ user_id: removeMemberId }),
      });
      if (!res.ok) {
        const errData = await res.json();
        showToast(errData.error || 'Failed to remove member', 'error');
        return;
      }
      showToast('Member removed!');
      setRemoveMemberId(null);
      void fetchGroup();
    } catch {
      showToast('Something went wrong while removing the member.', 'error');
    }
  };

  if (!group) return <p>Loading...</p>;

  return (
    <section className="mx-auto w-full max-w-2xl p-6">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => router.push('/friends')}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← Back
        </button>
        <h1 className="text-3xl font-bold">{isLeader ? 'Edit Group' : 'View Group'}</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">

        <div className="flex-1 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
            {isLeader ? (
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            ) : (
              <p className="text-sm text-slate-800 px-3 py-2 bg-slate-50 rounded-md border border-slate-200">{groupName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            {isLeader ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                rows={3}
              />
            ) : (
              <p className="text-sm text-slate-800 px-3 py-2 bg-slate-50 rounded-md border border-slate-200 min-h-16">
                {description || 'No description'}
              </p>
            )}
          </div>

          {isLeader && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Add Member by Username</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMemberUsername}
                    onChange={(e) => setNewMemberUsername(e.target.value)}
                    placeholder="Enter username"
                    className="flex-1 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-[#33d3c2]"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Remove Member</label>
                <div className="flex gap-2">
                  <select
                    value={removeMemberId ?? ''}
                    onChange={(e) => setRemoveMemberId(Number(e.target.value))}
                    className="flex-1 rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2 text-sm"
                  >
                    <option value="">Select a member</option>
                    {members.filter(m => m.id !== group.leader.id).map((m) => (
                      <option key={m.id} value={m.id}>{m.name || m.username}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleRemoveMember}
                    className="rounded-lg bg-red-400 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transfer Leadership</label>
                <select
                  value={leaderId ?? ''}
                  onChange={(e) => setLeaderId(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name || m.username}</option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSaveChanges}
                className="w-full rounded-md bg-blue-600 text-white py-2 text-sm font-semibold hover:bg-blue-700 transition"
              >
                Save Changes
              </button>
            </>
          )}
        </div>

        <div className="lg:w-64">
          <h2 className="text-sm font-medium text-gray-700 mb-2">Members ({members.length})</h2>
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-800">{m.name || m.username}</p>
                  <p className="text-xs text-slate-500">@{m.username}</p>
                </div>
                {m.id === group.leader.id && (
                  <span className="text-xs bg-[#00c8b3] text-white px-2 py-0.5 rounded-full">Leader</span>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}