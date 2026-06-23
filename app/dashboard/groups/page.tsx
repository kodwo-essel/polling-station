"use client";

import { useState, useEffect } from "react";
import { Plus, Users, FolderPlus, Loader2, X, ChevronRight } from "lucide-react";
import Link from "next/link";

interface VoterGroup {
  _id: string;
  name: string;
  description: string;
  memberCount: number;
  createdAt: string;
}

export default function VoterGroupsPage() {
  const [groups, setGroups] = useState<VoterGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const res = await fetch("/api/voter-groups");
      const data = await res.json();
      if (res.ok) {
        setGroups(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/voter-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const newGroup = await res.json();
      if (res.ok) {
        setGroups([newGroup, ...groups]);
        setIsCreating(false);
        setFormData({ name: "", description: "" });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative">
      <div className="flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-blue-800">Voter Groups</h1>
        <button 
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Create Group
        </button>
      </div>

      {/* Create Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-blue-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">New Voter Group</h2>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Group Name</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="e.g. Board Members 2026"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="Briefly describe this cohort of voters"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-md">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderPlus className="w-4 h-4" />}
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">No Voter Groups Found</h3>
            <p className="text-slate-500 max-w-md mt-3 leading-relaxed mb-6">
              Voter Groups allow you to organize voters and tie them to specific elections. Create your first group to get started.
            </p>
            <button onClick={() => setIsCreating(true)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors font-medium text-sm">
              <Plus className="w-4 h-4" />
              Create Group
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div key={group._id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col h-full overflow-hidden">
              <div className="p-6 flex-1 flex flex-col">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center mb-4 text-slate-600">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-[family-name:var(--font-varela-round)] text-lg font-bold text-blue-900 mb-2">
                  {group.name}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-2 flex-1">
                  {group.description || "No description provided."}
                </p>
              </div>
              <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                <div className="text-sm font-medium text-slate-600">
                  {group.memberCount} Members
                </div>
                <Link href={`/dashboard/groups/${group._id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 group/link">
                  Manage <ChevronRight className="w-4 h-4 group-hover/link:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
