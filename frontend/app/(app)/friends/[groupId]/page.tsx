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
  const [description, setDescription] = useState("Group description here");
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fake members list
  const members: User[] = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" },
  ];

  const handleSubmit = () => {
    alert(`Submitting:\nName: ${groupName}\nLeader: ${leaderId}\nDescription: ${description}`);
  };

  const fetchGroup = async () => {
    try {
        setLoading(true);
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
        setError(null);
    } catch (err: any) {
        setError(err.message || 'Something went wrong.');
    } finally {
        setLoading(false);
    }
  }

  useEffect (() => {
    void fetchGroup();
  }, [groupId]);

  useEffect (() => {
    if (group) {
        setGroupName(group.name);
        setDescription(group.description || "");
        setLeaderId(group.leader.id);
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
          Leader
        </label>
        <select
          value={leaderId}
          onChange={(e) => setLeaderId(Number(e.target.value))}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>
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
