"use client";

import { useState, useEffect, use, useRef } from "react";
import { Plus, Loader2, X, ArrowLeft, Users, FileText, Image as ImageIcon, Edit2, ChevronDown, ChevronRight, Play, PauseCircle, StopCircle, ExternalLink, Settings, MapPin, BarChart3, Trophy } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import imageCompression from "browser-image-compression";

interface Category {
  _id: string;
  title: string;
  description: string;
}

interface Candidate {
  _id: string;
  name: string;
  bio: string;
  photoUrl?: string;
  categoryId: string;
  votes?: number;
}

interface Election {
  _id: string;
  title: string;
  description: string;
  status: string;
  startDate: string;
  endDate: string;
  location?: string;
  locationRadius?: number;
}

export default function ElectionManagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  const [election, setElection] = useState<Election | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingCandidate, setIsAddingCandidate] = useState<string | null>(null); // holds categoryId when adding
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [viewingCandidate, setViewingCandidate] = useState<Candidate | null>(null);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<string>("candidates");
  const [configData, setConfigData] = useState({ 
    isGeofenced: false, 
    locationLat: "", 
    locationLng: "", 
    locationRadius: "50" 
  });
  const [savingConfig, setSavingConfig] = useState(false);
  
  const [groupVoters, setGroupVoters] = useState<any[]>([]);
  const [isEndElectionModalOpen, setIsEndElectionModalOpen] = useState(false);

  // Category form
  const [catTitle, setCatTitle] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Candidate form
  const [candName, setCandName] = useState("");
  const [candBio, setCandBio] = useState("");
  const [candPhoto, setCandPhoto] = useState<File | null>(null);
  const [candPhotoPreview, setCandPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/elections/${id}`);
      if (res.ok) {
        const data = await res.json();
        setElection(data.election);
        setCategories(data.categories);
        setCandidates(data.candidates);
        setConfigData({
          isGeofenced: data.election.isGeofenced || false,
          locationLat: data.election.locationLat?.toString() || "",
          locationLng: data.election.locationLng?.toString() || "",
          locationRadius: data.election.locationRadius?.toString() || "50"
        });
      }
      const votersRes = await fetch(`/api/elections/${id}/voters`);
      if (votersRes.ok) {
        setGroupVoters(await votersRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/elections/${id}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: catTitle, description: catDesc })
      });
      const data = await res.json();
      if (res.ok) {
        setCategories([...categories, data]);
        setIsAddingCategory(false);
        setCatTitle("");
        setCatDesc("");
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCandPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCandPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const openEditModal = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setIsAddingCandidate(candidate.categoryId);
    setCandName(candidate.name);
    setCandBio(candidate.bio || "");
    setCandPhotoPreview(candidate.photoUrl || null);
    setCandPhoto(null);
  };

  const handleSaveCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAddingCandidate) return;
    
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("name", candName);
      formData.append("bio", candBio);
      formData.append("categoryId", isAddingCandidate);
      
      if (candPhoto) {
        let finalPhoto: File | Blob = candPhoto;
        // Compress if greater than 5MB
        if (candPhoto.size > 5 * 1024 * 1024) {
          try {
            finalPhoto = await imageCompression(candPhoto, {
              maxSizeMB: 5,
              maxWidthOrHeight: 2048,
              useWebWorker: true,
            });
          } catch (error) {
            console.error("Compression error:", error);
            setError("Failed to compress image. Please upload a smaller image.");
            setSaving(false);
            return;
          }
        }
        formData.append("photo", finalPhoto, candPhoto.name);
      }

      const url = editingCandidate 
        ? `/api/elections/${id}/candidates/${editingCandidate._id}` 
        : `/api/elections/${id}/candidates`;
      const method = editingCandidate ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        if (editingCandidate) {
          setCandidates(candidates.map(c => c._id === data._id ? data : c));
        } else {
          setCandidates([...candidates, data]);
        }
        closeCandidateModal();
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const closeCandidateModal = () => {
    setIsAddingCandidate(null);
    setEditingCandidate(null);
    setCandName("");
    setCandBio("");
    setCandPhoto(null);
    setCandPhotoPreview(null);
  };

  const toggleCategory = (categoryId: string) => {
    setCollapsedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const updateElectionStatus = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/elections/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setElection(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const payload: any = { isGeofenced: configData.isGeofenced };
      if (payload.isGeofenced) {
        payload.locationLat = parseFloat(configData.locationLat);
        payload.locationLng = parseFloat(configData.locationLng);
        payload.locationRadius = parseInt(configData.locationRadius);
      }
      const res = await fetch(`/api/elections/${id}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setElection(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingConfig(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!election) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-red-50 text-red-600 p-4 rounded-md">Election not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative pb-20">
      <div>
        <Link href="/dashboard/elections" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-900 mb-4 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Elections
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-[family-name:var(--font-varela-round)] text-3xl font-bold text-blue-800">{election.title}</h1>
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${
                election.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                election.status === "Scheduled" ? "bg-blue-50 text-blue-700 border-blue-200" :
                election.status === "Paused" ? "bg-amber-50 text-amber-700 border-amber-200" :
                "bg-slate-100 text-slate-700 border-slate-200"
              }`}>
                {election.status === "Active" && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>}
                {election.status}
              </div>
            </div>
            <p className="text-slate-500 max-w-2xl">{election.description}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Status Controls */}
            {(election.status === "Scheduled" || election.status === "Paused") && (
              <button onClick={() => updateElectionStatus("Active")} className="flex items-center gap-1.5 px-3 py-2 bg-white text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 hover:text-blue-900 transition-colors font-medium text-sm shadow-sm">
                <Play className="w-4 h-4" /> Start
              </button>
            )}
            {election.status === "Active" && (
              <>
                <Link 
                  href={`/vote/${election._id}`}
                  target="_blank"
                  className="flex items-center gap-1.5 px-3 py-2 bg-white text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 hover:text-blue-900 transition-colors font-medium text-sm shadow-sm"
                >
                  <ExternalLink className="w-4 h-4" /> Voting Page
                </Link>
                <button onClick={() => updateElectionStatus("Paused")} className="flex items-center gap-1.5 px-3 py-2 bg-white text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 hover:text-blue-900 transition-colors font-medium text-sm shadow-sm">
                  <PauseCircle className="w-4 h-4" /> Pause
                </button>
              </>
            )}
            {(election.status === "Active" || election.status === "Paused") && (
              <button onClick={() => setIsEndElectionModalOpen(true)} className="flex items-center gap-1.5 px-3 py-2 bg-white text-slate-700 border border-slate-200 rounded-md hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors font-medium text-sm shadow-sm">
                <StopCircle className="w-4 h-4" /> End
              </button>
            )}
            
            <div className="hidden sm:block w-px h-8 bg-slate-200 mx-1"></div>

            {activeTab === "candidates" && (
              <button 
                onClick={() => setIsAddingCategory(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors font-medium text-sm shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add Category
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 mt-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("candidates")}
              className={`${activeTab === "candidates" ? "border-blue-900 text-blue-900" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"} whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              Candidates & Categories
            </button>
            <button
              onClick={() => setActiveTab("voters")}
              className={`${activeTab === "voters" ? "border-blue-900 text-blue-900" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"} whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              Voters ({groupVoters.filter(v => v.votedElections?.includes(election?._id)).length} / {groupVoters.length})
            </button>
            <button
              onClick={() => setActiveTab("results")}
              className={`${activeTab === "results" ? "border-blue-900 text-blue-900" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"} whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2`}
            >
              <BarChart3 className="w-4 h-4" /> Results
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`${activeTab === "settings" ? "border-blue-900 text-blue-900" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"} whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              Settings
            </button>
          </nav>
        </div>
      </div>

      {activeTab === "candidates" && (
        <>
          {categories.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">No Categories Yet</h3>
            <p className="text-slate-500 max-w-md mt-3 leading-relaxed mb-6">
              Start by creating categories (e.g., "President", "Secretary"). You can then add candidates under each category.
            </p>
            <button onClick={() => setIsAddingCategory(true)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors font-medium text-sm shadow-sm">
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((category) => {
            const categoryCandidates = candidates.filter(c => c.categoryId === category._id);
            const isCollapsed = collapsedCategories.has(category._id);
            
            return (
              <div key={category._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div 
                  className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => toggleCategory(category._id)}
                >
                  <div className="flex items-center gap-3">
                    <button className="text-slate-400 hover:text-slate-600 transition-colors">
                      {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                    <div>
                      <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-900">{category.title}</h2>
                      {category.description && <p className="text-sm text-slate-500 mt-1">{category.description}</p>}
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsAddingCandidate(category._id); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors font-medium text-xs shadow-sm shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    Add Candidate
                  </button>
                </div>
                
                {!isCollapsed && (
                  <div className="p-6">
                    {categoryCandidates.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-sm text-slate-500">No candidates added to this category yet.</p>
                      </div>
                    ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                      {categoryCandidates.map(candidate => (
                        <div 
                          key={candidate._id} 
                          onClick={() => setViewingCandidate(candidate)}
                          className="flex flex-col items-center text-center p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all group bg-white relative cursor-pointer"
                        >
                          <button 
                            onClick={(e) => { e.stopPropagation(); openEditModal(candidate); }}
                            className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                            title="Edit Candidate"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-100 shrink-0 bg-slate-50 flex items-center justify-center mb-3 group-hover:border-blue-100 transition-colors">
                            {candidate.photoUrl ? (
                              <Image src={candidate.photoUrl} alt={candidate.name} width={80} height={80} className="object-cover w-full h-full" />
                            ) : (
                              <Users className="w-8 h-8 text-slate-400" />
                            )}
                          </div>
                          <h4 className="font-[family-name:var(--font-varela-round)] font-bold text-blue-900 group-hover:text-blue-600 transition-colors leading-tight line-clamp-2">
                            {candidate.name}
                          </h4>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
          })}
          </div>
        )}
      </>
      )}

      {activeTab === "voters" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {groupVoters.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Users className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">No Voters Found</h3>
              <p className="text-slate-500 max-w-sm mt-2">There are no voters in the group assigned to this election.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider font-semibold text-slate-500 bg-slate-50/50">
                  <th className="px-6 py-4">Voter Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupVoters.map((v) => {
                  const hasVoted = v.votedElections?.includes(election?._id);
                  return (
                    <tr key={v._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 overflow-hidden">
                            {v.photoUrl ? (
                              <img src={v.photoUrl} alt={v.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-slate-500 font-bold text-sm">{v.name.charAt(0)}</span>
                            )}
                          </div>
                          <span className="font-bold text-blue-900 text-sm">{v.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-sm">
                        {v.email}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end">
                          {hasVoted ? (
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Voted
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-slate-50 text-slate-500 text-xs font-bold rounded-full border border-slate-200 flex items-center gap-1.5 shadow-sm">
                              Not Voted
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "settings" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 max-w-2xl">
          <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-xl text-blue-800 mb-6 border-b border-slate-100 pb-4">Election Configuration</h2>
          <form id="config-form" onSubmit={handleSaveConfig} className="space-y-6">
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
                  checked={configData.isGeofenced}
                  onChange={(e) => setConfigData({...configData, isGeofenced: e.target.checked})}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {configData.isGeofenced && (
              <div className="bg-slate-50 p-4 rounded-md border border-slate-200 space-y-4">
                <button 
                  type="button"
                  onClick={() => {
                    if ("geolocation" in navigator) {
                      navigator.geolocation.getCurrentPosition((pos) => {
                        setConfigData({
                          ...configData,
                          locationLat: pos.coords.latitude.toString(),
                          locationLng: pos.coords.longitude.toString()
                        });
                      }, (err) => {
                        alert("Failed to get location. Please allow location access or enter manually.");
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
                      required={configData.isGeofenced}
                      value={configData.locationLat}
                      onChange={e => setConfigData({...configData, locationLat: e.target.value})}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Longitude</label>
                    <input 
                      type="number" 
                      step="any"
                      required={configData.isGeofenced}
                      value={configData.locationLng}
                      onChange={e => setConfigData({...configData, locationLng: e.target.value})}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Allowed Radius (Meters)</label>
                  <input 
                    type="number" 
                    min="10"
                    required={configData.isGeofenced}
                    value={configData.locationRadius}
                    onChange={e => setConfigData({...configData, locationRadius: e.target.value})}
                    className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Voters must be within this distance to cast a ballot.</p>
                </div>
              </div>
            )}
            <div className="pt-4 flex justify-end">
              <button 
                type="submit" 
                disabled={savingConfig}
                className="px-6 py-2.5 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 transition-colors disabled:opacity-70 flex items-center gap-2 shadow-sm"
              >
                {savingConfig ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Save Configuration
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "results" && (
        <div className="space-y-8">
          {categories.map((category) => {
            const categoryCandidates = candidates.filter(c => c.categoryId === category._id);
            // Sort by votes descending
            const sortedCandidates = [...categoryCandidates].sort((a, b) => (b.votes || 0) - (a.votes || 0));
            const winner = sortedCandidates.length > 0 && (sortedCandidates[0].votes || 0) > 0 ? sortedCandidates[0] : null;

            return (
              <div key={category._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <h3 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">{category.title}</h3>
                    {category.description && <p className="text-slate-500 text-sm mt-1">{category.description}</p>}
                  </div>
                  {winner && (
                    <div className="flex items-center gap-3 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
                      <Trophy className="w-5 h-5 text-emerald-600" />
                      <div className="text-sm">
                        <span className="font-bold text-emerald-800 mr-1">Winner:</span>
                        <span className="text-emerald-700">{winner.name}</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-0">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase tracking-wider font-semibold text-slate-500 bg-slate-50/50">
                        <th className="px-6 py-4">Candidate</th>
                        <th className="px-6 py-4 text-right">Votes</th>
                        <th className="px-6 py-4 w-1/3">Percentage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sortedCandidates.map((candidate, idx) => {
                        const totalVotes = sortedCandidates.reduce((acc, c) => acc + (c.votes || 0), 0);
                        const percentage = totalVotes > 0 ? ((candidate.votes || 0) / totalVotes) * 100 : 0;
                        const isWinner = winner && winner._id === candidate._id;
                        
                        return (
                          <tr key={candidate._id} className={isWinner ? "bg-emerald-50/30" : ""}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full overflow-hidden border-2 shrink-0 ${isWinner ? 'border-emerald-400' : 'border-slate-100 bg-slate-50'}`}>
                                  {candidate.photoUrl ? (
                                    <Image src={candidate.photoUrl} alt={candidate.name} width={40} height={40} className="object-cover w-full h-full" />
                                  ) : (
                                    <Users className="w-full h-full p-2 text-slate-400" />
                                  )}
                                </div>
                                <div>
                                  <p className={`font-bold ${isWinner ? 'text-emerald-800' : 'text-blue-900'}`}>{candidate.name}</p>
                                  {idx === 0 && totalVotes === 0 && <p className="text-xs text-slate-400">No votes cast</p>}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className={`font-bold ${isWinner ? 'text-emerald-600' : 'text-slate-700'}`}>{(candidate.votes || 0).toLocaleString()}</span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full transition-all ${isWinner ? 'bg-emerald-500' : 'bg-slate-400'}`}
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                                <span className={`text-xs font-medium w-10 text-right ${isWinner ? 'text-emerald-700' : 'text-slate-500'}`}>
                                  {Math.round(percentage)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Category Modal */}
      {isAddingCategory && (
        <div className="fixed inset-0 bg-blue-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">New Category</h2>
              <button onClick={() => setIsAddingCategory(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="p-6 space-y-4">
              {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category Title</label>
                <input 
                  type="text" 
                  required 
                  value={catTitle}
                  onChange={e => setCatTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="e.g. President"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                <textarea 
                  rows={2}
                  value={catDesc}
                  onChange={e => setCatDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="e.g. Head of the organization"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddingCategory(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-md">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Candidate Modal */}
      {viewingCandidate && (
        <div className="fixed inset-0 bg-blue-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">Candidate Profile</h2>
              <button onClick={() => setViewingCandidate(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex flex-col items-center mb-6">
                <div className="w-24 h-24 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center mb-4">
                  {viewingCandidate.photoUrl ? (
                    <Image src={viewingCandidate.photoUrl} alt={viewingCandidate.name} width={96} height={96} className="object-cover w-full h-full" />
                  ) : (
                    <Users className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">{viewingCandidate.name}</h3>
              </div>
              
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700 mb-2">Biography / Manifesto</h4>
                {viewingCandidate.bio ? (
                  <p className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">{viewingCandidate.bio}</p>
                ) : (
                  <p className="text-slate-400 text-sm italic">No biography provided.</p>
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 shrink-0">
              <button onClick={() => setViewingCandidate(null)} className="px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Add Candidate Modal */}
      {isAddingCandidate && (
        <div className="fixed inset-0 bg-blue-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">
                {editingCandidate ? "Edit Candidate" : "Add Candidate"}
              </h2>
              <button onClick={closeCandidateModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCandidate} className="p-6 space-y-5">
              {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}
              
              <div className="flex flex-col items-center justify-center gap-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors overflow-hidden group relative"
                >
                  {candPhotoPreview ? (
                    <img src={candPhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-slate-400 group-hover:text-slate-600" />
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-xs font-medium">Upload</span>
                  </div>
                </div>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handlePhotoChange} 
                  className="hidden" 
                />
                <p className="text-xs text-slate-500 text-center">Click to upload candidate photo</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Candidate Name</label>
                <input 
                  type="text" 
                  required 
                  value={candName}
                  onChange={e => setCandName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="e.g. Jane Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Biography / Manifesto (Optional)</label>
                <textarea 
                  rows={3}
                  value={candBio}
                  onChange={e => setCandBio(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="Brief biography or manifesto points..."
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={closeCandidateModal} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-md">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingCandidate ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />)}
                  {editingCandidate ? "Save Changes" : "Add Candidate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* End Election Confirmation Modal */}
      {isEndElectionModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                <StopCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 font-[family-name:var(--font-varela-round)]">
                End Election?
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Are you absolutely sure you want to end this election? Once an election is marked as Completed, it cannot be restarted. All voting will be permanently stopped.
              </p>
            </div>
            <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3">
              <button 
                onClick={() => setIsEndElectionModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-md font-medium transition-colors text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  updateElectionStatus("Completed");
                  setIsEndElectionModalOpen(false);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md font-medium transition-colors text-sm shadow-sm flex items-center gap-2"
              >
                <StopCircle className="w-4 h-4" /> Yes, End Election
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
