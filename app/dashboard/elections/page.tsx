"use client";

import { useState, useEffect } from "react";
import { Plus, CheckSquare, LayoutGrid, List, Calendar, Users, ChevronRight, Loader2, X, Play, PauseCircle, StopCircle, ExternalLink, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Election {
  _id: string;
  title: string;
  description: string;
  status: "Scheduled" | "Active" | "Paused" | "Completed";
  startDate: string;
  endDate: string;
  totalVoters: number;
  votesCast: number;
  voterGroupId: string;
  voterGroupName?: string;
}

interface VoterGroup {
  _id: string;
  name: string;
}

export default function ElectionsPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [elections, setElections] = useState<Election[]>([]);
  const [voterGroups, setVoterGroups] = useState<VoterGroup[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    voterGroupId: "",
    isGeofenced: false,
    locationLat: "",
    locationLng: "",
    locationRadius: "50",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [electionsRes, groupsRes] = await Promise.all([
        fetch("/api/elections"),
        fetch("/api/voter-groups")
      ]);
      
      if (electionsRes.ok) setElections(await electionsRes.json());
      if (groupsRes.ok) setVoterGroups(await groupsRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload: any = { ...formData };
      if (payload.isGeofenced) {
        payload.locationLat = parseFloat(payload.locationLat);
        payload.locationLng = parseFloat(payload.locationLng);
        payload.locationRadius = parseInt(payload.locationRadius);
      }

      const res = await fetch("/api/elections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      
      if (res.ok) {
        setElections([data, ...elections]);
        setIsCreating(false);
        setFormData({ title: "", description: "", startDate: "", endDate: "", voterGroupId: "", isGeofenced: false, locationLat: "", locationLng: "", locationRadius: "50" });
      } else {
        setError(data.error || "Failed to create election");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateElectionStatus = async (e: React.MouseEvent, id: string, newStatus: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await fetch(`/api/elections/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updatedElection = await res.json();
        setElections(elections.map(el => el._id === id ? { ...el, status: updatedElection.status } : el));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Scheduled": return "bg-blue-50 text-blue-700 border-blue-200";
      case "Completed": return "bg-slate-100 text-slate-700 border-slate-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusDot = (status: string) => {
    switch (status) {
      case "Active": return "bg-emerald-500 animate-pulse";
      case "Scheduled": return "bg-blue-500";
      case "Completed": return "bg-slate-400";
      default: return "bg-slate-400";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-blue-800">Elections</h1>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white border border-slate-200 rounded-md p-1 shadow-sm">
            <button 
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-sm transition-colors ${viewMode === "grid" ? "bg-slate-100 text-blue-900" : "text-slate-400 hover:text-slate-600"}`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-sm transition-colors ${viewMode === "list" ? "bg-slate-100 text-blue-900" : "text-slate-400 hover:text-slate-600"}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors font-medium text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Create Election
          </button>
        </div>
      </div>

      {/* Create Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-blue-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">New Election</h2>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="create-election-form" onSubmit={handleCreate} className="space-y-4">
                {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Election Title</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                    placeholder="e.g. Board of Directors 2026"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                  <textarea 
                    rows={2}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                    placeholder="Briefly describe what this election is for"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date & Time</label>
                    <input 
                      type="datetime-local" 
                      required 
                      value={formData.startDate}
                      onChange={e => setFormData({...formData, startDate: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Date & Time</label>
                    <input 
                      type="datetime-local" 
                      required 
                      value={formData.endDate}
                      onChange={e => setFormData({...formData, endDate: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Target Voter Group</label>
                  <select 
                    required
                    value={formData.voterGroupId}
                    onChange={e => setFormData({...formData, voterGroupId: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 bg-white"
                  >
                    <option value="" disabled>Select a group...</option>
                    {voterGroups.map(group => (
                      <option key={group._id} value={group._id}>{group.name}</option>
                    ))}
                  </select>
                  {voterGroups.length === 0 && (
                    <p className="text-xs text-orange-600 mt-1">You need to create a Voter Group first.</p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-600" /> Geofencing Security
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">Require voters to be physically present at a specific location.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={formData.isGeofenced}
                        onChange={(e) => setFormData({...formData, isGeofenced: e.target.checked})}
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {formData.isGeofenced && (
                    <div className="bg-slate-50 p-4 rounded-md border border-slate-200 space-y-4">
                      <button 
                        type="button"
                        onClick={() => {
                          if ("geolocation" in navigator) {
                            navigator.geolocation.getCurrentPosition((pos) => {
                              setFormData({
                                ...formData,
                                locationLat: pos.coords.latitude.toString(),
                                locationLng: pos.coords.longitude.toString()
                              });
                            }, (err) => {
                              setError("Failed to get location. Please allow location access or enter manually.");
                            });
                          }
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-blue-200 text-blue-700 text-sm font-medium rounded-md hover:bg-blue-50 transition-colors"
                      >
                        <MapPin className="w-4 h-4" /> Use My Current Location
                      </button>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">Latitude</label>
                          <input 
                            type="number" 
                            step="any"
                            required={formData.isGeofenced}
                            value={formData.locationLat}
                            onChange={e => setFormData({...formData, locationLat: e.target.value})}
                            className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                            placeholder="34.0522"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">Longitude</label>
                          <input 
                            type="number" 
                            step="any"
                            required={formData.isGeofenced}
                            value={formData.locationLng}
                            onChange={e => setFormData({...formData, locationLng: e.target.value})}
                            className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                            placeholder="-118.2437"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Allowed Radius (Meters)</label>
                        <input 
                          type="number" 
                          min="10"
                          required={formData.isGeofenced}
                          value={formData.locationRadius}
                          onChange={e => setFormData({...formData, locationRadius: e.target.value})}
                          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                        />
                        <p className="text-[10px] text-slate-500 mt-1">Voters must be within this distance to cast a ballot.</p>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 shrink-0 bg-slate-50">
              <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-md transition-colors">
                Cancel
              </button>
              <button 
                type="submit" 
                form="create-election-form"
                disabled={saving || voterGroups.length === 0} 
                className="px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 flex items-center gap-2 transition-colors"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckSquare className="w-4 h-4" />}
                Create Election
              </button>
            </div>
          </div>
        </div>
      )}
      
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      ) : elections.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <CheckSquare className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">No Elections Found</h3>
            <p className="text-slate-500 max-w-md mt-3 leading-relaxed mb-6">
              You haven't created any elections yet. Create your first election to start collecting votes securely.
            </p>
            <button onClick={() => setIsCreating(true)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors font-medium text-sm shadow-sm">
              <Plus className="w-4 h-4" />
              Create Election
            </button>
          </div>
        </div>
      ) : (
        <>
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {elections.map((election) => (
                <div onClick={() => router.push(`/dashboard/elections/${election._id}`)} key={election._id} className="cursor-pointer bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col h-full overflow-hidden">
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-semibold ${getStatusColor(election.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(election.status)}`}></span>
                        {election.status}
                      </div>
                      <div className="flex items-center gap-1 relative z-10">
                        {(election.status === "Scheduled" || election.status === "Paused") && (
                          <button onClick={(e) => updateElectionStatus(e, election._id, "Active")} className="p-1.5 text-slate-500 hover:text-blue-900 hover:bg-slate-100 rounded-md transition-colors" title="Start Election">
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                        {election.status === "Active" && (
                          <>
                            <Link 
                              href={`/vote/${election._id}`}
                              target="_blank"
                              onClick={(e) => e.stopPropagation()}
                              className="p-1.5 text-slate-500 hover:text-blue-900 hover:bg-slate-100 rounded-md transition-colors" 
                              title="Open Voting Page"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                            <button onClick={(e) => updateElectionStatus(e, election._id, "Paused")} className="p-1.5 text-slate-500 hover:text-blue-900 hover:bg-slate-100 rounded-md transition-colors" title="Pause Election">
                              <PauseCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {(election.status === "Active" || election.status === "Paused") && (
                          <button onClick={(e) => updateElectionStatus(e, election._id, "Completed")} className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="End Election">
                            <StopCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="font-[family-name:var(--font-varela-round)] text-lg font-bold text-blue-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {election.title}
                    </h3>
                    
                    <div className="mt-auto pt-4 space-y-3">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="w-4 h-4 shrink-0 text-slate-400" />
                        <span className="truncate">{formatDate(election.startDate)} - {formatDate(election.endDate)}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Users className="w-4 h-4 shrink-0 text-slate-400" />
                        <span className="truncate">
                          {election.totalVoters.toLocaleString()} Voters in{" "}
                          <Link 
                            href={`/dashboard/voters/${election.voterGroupId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {election.voterGroupName || "Group"}
                          </Link>
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex-1 mr-4">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-600">Turnout</span>
                        <span className="text-slate-500">{election.totalVoters > 0 ? Math.round((election.votesCast / election.totalVoters) * 100) : 0}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        {(() => {
                          const percentage = election.totalVoters > 0 ? (election.votesCast / election.totalVoters) * 100 : 0;
                          return (
                            <div 
                              className={`h-full rounded-full transition-all ${
                                percentage === 0 ? "bg-slate-300" :
                                percentage < 30 ? "bg-red-500" : 
                                percentage < 70 ? "bg-amber-500" : "bg-emerald-500"
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          );
                        })()}
                      </div>
                    </div>
                    <button className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-blue-900 transition-colors shadow-sm">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider font-semibold text-slate-500">
                      <th className="px-6 py-4">Election Title</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Duration</th>
                      <th className="px-6 py-4 text-right">Turnout</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {elections.map((election) => (
                      <tr key={election._id} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => router.push(`/dashboard/elections/${election._id}`)}>
                        <td className="px-6 py-4">
                          <p className="font-bold text-blue-900 group-hover:text-blue-600 transition-colors">
                            {election.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {election.totalVoters.toLocaleString()} voters in{" "}
                            <Link 
                              href={`/dashboard/voters/${election.voterGroupId}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                            >
                              {election.voterGroupName || "Group"}
                            </Link>
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${getStatusColor(election.status)}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(election.status)}`}></span>
                            {election.status}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-600">
                            <p>{formatDate(election.startDate)}</p>
                            <p className="text-slate-400 text-xs">to {formatDate(election.endDate)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {(() => {
                            const percentage = election.totalVoters > 0 ? Math.round((election.votesCast / election.totalVoters) * 100) : 0;
                            return (
                              <>
                                <p className={`text-sm font-bold ${
                                  percentage === 0 ? "text-slate-500" :
                                  percentage < 30 ? "text-red-600" : 
                                  percentage < 70 ? "text-amber-600" : "text-emerald-600"
                                }`}>
                                  {percentage}%
                                </p>
                                <p className="text-xs text-slate-500 mt-1">{election.votesCast.toLocaleString()} votes</p>
                              </>
                            );
                          })()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1 relative z-10">
                            {(election.status === "Scheduled" || election.status === "Paused") && (
                              <button onClick={(e) => updateElectionStatus(e, election._id, "Active")} className="p-1.5 text-slate-400 hover:text-blue-900 hover:bg-slate-100 rounded-md transition-colors" title="Start Election">
                                <Play className="w-4 h-4" />
                              </button>
                            )}
                            {election.status === "Active" && (
                              <>
                                <Link 
                                  href={`/vote/${election._id}`}
                                  target="_blank"
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-1.5 text-slate-400 hover:text-blue-900 hover:bg-slate-100 rounded-md transition-colors" 
                                  title="Open Voting Page"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </Link>
                                <button onClick={(e) => updateElectionStatus(e, election._id, "Paused")} className="p-1.5 text-slate-400 hover:text-blue-900 hover:bg-slate-100 rounded-md transition-colors" title="Pause Election">
                                  <PauseCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            {(election.status === "Active" || election.status === "Paused") && (
                              <button onClick={(e) => updateElectionStatus(e, election._id, "Completed")} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="End Election">
                                <StopCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button className="p-1.5 text-slate-400 hover:text-slate-700 transition-colors bg-white hover:bg-slate-100 border border-transparent hover:border-slate-200 rounded-md ml-2">
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
