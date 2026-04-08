'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type User = {
  id: number;
  name: string;
};

type Group = {
    id: number,
    name: string;
    description?: string;
    leader: User;
    members: User[];
}

export default function EditGroupPage() {
  const params = useParams();
  const { groupId } = params;
  const [groupName, setGroupName] = useState("");
  const [leaderId, setLeaderId] = useState<number>(1);
  const [description, setDescription] = useState("");
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [removeMemberEmail, setRemoveMemberEmail] = useState("");


  const handleSubmit = async () => {
    try {
        const res = await fetch(`http://localhost:8000/api/groups/${groupId}/`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            },
            body: JSON.stringify({
              name: groupName,
              description: description
            })
          });

          if (!res.ok) {
            const errData = await res.json();
            alert('Failed to update group.');
            throw new Error(errData.error || 'Failed to update group');
          }
          

          const leadRes = await fetch(`http://localhost:8000/api/groups/${groupId}/transfer-leader/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            },
            body: JSON.stringify({
              user_id: leaderId
            })
          });

          if (!leadRes.ok) {
            const errData = await leadRes.json();
            alert('Failed to transfer leadership.');
            throw new Error(errData.error || 'Failed to transfer leadership.');
          }
        const leaderName = members.find(m => m.id === leaderId)?.name || "Unknown";
        alert(`Submitting:\nName: ${groupName}\nLeader: ${leaderName}\nDescription: ${description}`);
    } catch {

    };
  };

  const fetchGroup = async () => {
    try {
        const res = await fetch(`http://localhost:8000/api/groups/${groupId}/`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            }
        });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Failed to fetch group.');
        }
        const data = await res.json();
        setGroup(data);
    } catch (err: any) {
        alert("Something went wrong.");
    };
  }

  const handleAddMember = async () => {
    if (!newMemberEmail) return alert("Please enter an email address");
  
    try {
      const res = await fetch(`http://localhost:8000/api/groups/${groupId}/add-member/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ email: newMemberEmail })
      });
  
      if (!res.ok) {
        const errData = await res.json();
        alert(errData.error || "Failed to add member");
        return;
      }
  
      const data = await res.json();
      alert(data.message);
  
      setMembers(prev => [...prev, { id: Date.now(), name: newMemberEmail }]); // temporary placeholder
      setNewMemberEmail("");
    } catch (err) {
      alert("Something went wrong while adding the member.");
    }
  };

  const handleRemoveMember = async () => {
    if (!removeMemberEmail) return alert("Please enter an email address");
  
    try {
      const res = await fetch(`http://localhost:8000/api/groups/${groupId}/remove-member/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ email: removeMemberEmail })
      });
  
      if (!res.ok) {
        const errData = await res.json();
        alert(errData.error || "Failed to remove member");
        return;
      }
  
      const data = await res.json();
      alert(data.message);
      setMembers(prev => prev.filter(m => m.name !== removeMemberEmail));
      setRemoveMemberEmail("");
    } catch (err) {
      alert("Something went wrong while removing the member.");
    }
  };

  useEffect (() => {
    void fetchGroup();
  }, [groupId]);

  useEffect (() => {
    if (group) {
        setGroupName(group.name);
        setDescription(group.description || "");
        setLeaderId(group.leader.id);
        console.log(group.members);
        setMembers(group.members.map((m: any) => ( {
            id: m.id,
            name: m.name || m.username || "Unknown",
        })));
    }
  }, [group]);

  return (
    <section className="mx-auto w-full max-w-md p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Group</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Group Name
        </label>
        <input
          type="text"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Add Member by Email
        </label>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newMemberEmail}
            onChange={(e) => setNewMemberEmail(e.target.value)}
            placeholder="Enter member's email"
            className="w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00c8b3]/40"
          />
          <button
            type="button"
            onClick={handleAddMember}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]"
          >
            Add Member
          </button>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Remove Member by Email</label>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={removeMemberEmail}
            onChange={(e) => setRemoveMemberEmail(e.target.value)}
            placeholder="Enter member's email"
            className="w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400/40"
          />
          <button
            type="button"
            onClick={handleRemoveMember}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-400 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-red-500"
          >
            Remove Member
          </button>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Leader
        </label>
        <select
          value={leaderId}
          onChange={(e) => setLeaderId(Number(e.target.value))}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          {members.map((m, index) => (
            <option key={`${m.id}`} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={handleSubmit}
        className="w-full rounded-md bg-blue-600 text-white py-2 text-sm font-semibold hover:bg-blue-700 transition"
      >
        Save Changes
      </button>
    </section>
  );
}
