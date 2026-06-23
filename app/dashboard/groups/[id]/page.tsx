"use client";

import { useState, useEffect, use, useRef } from "react";
import { Plus, Users, UserPlus, Loader2, X, ArrowLeft, Search, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import imageCompression from "browser-image-compression";

interface Voter {
  _id: string;
  name: string;
  email: string;
  photoUrl?: string;
  createdAt: string;
}

interface Group {
  _id: string;
  name: string;
  description: string;
}

export default function GroupMembersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [group, setGroup] = useState<Group | null>(null);
  const [voters, setVoters] = useState<Voter[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/voter-groups/${id}/members`);
      if (res.ok) {
        const data = await res.json();
        setGroup(data.group);
        setVoters(data.voters);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      
      if (photo) {
        let finalPhoto: File | Blob = photo;
        // Compress if greater than 5MB
        if (photo.size > 5 * 1024 * 1024) {
          try {
            finalPhoto = await imageCompression(photo, {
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
        formData.append("photo", finalPhoto, photo.name);
      }

      const res = await fetch(`/api/voter-groups/${id}/members`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setVoters([data, ...voters]);
        closeModal();
      } else {
        setError(data.error || "Failed to add voter");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    setIsAdding(false);
    setName("");
    setEmail("");
    setPhoto(null);
    setPhotoPreview(null);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-red-50 text-red-600 p-4 rounded-md">Group not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative">
      <div>
        <Link href="/dashboard/groups" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-900 mb-4 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Voter Groups
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-blue-800">{group.name}</h1>
            <p className="text-slate-500 text-sm mt-1">{group.description || "Manage voters in this group."}</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors font-medium text-sm shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Add Voter
          </button>
        </div>
      </div>

      {/* Add Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-blue-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-800">Add New Voter</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-5">
              {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}
              
              <div className="flex flex-col items-center justify-center gap-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors overflow-hidden group relative"
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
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
                <p className="text-xs text-slate-500 text-center">Click to upload voter photo</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Voter Name</label>
                <input 
                  type="text" 
                  required 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="john@example.com"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-50 rounded-md">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Add Voter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {voters.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <UserPlus className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">No Voters Added</h3>
            <p className="text-slate-500 max-w-md mt-3 leading-relaxed mb-6">
              This group is currently empty. Start adding voters manually, and they will be eligible to participate in elections tied to this group.
            </p>
            <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors font-medium text-sm shadow-sm">
              <Plus className="w-4 h-4" />
              Add Voter
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="relative w-full max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="Search voters..." className="pl-9 pr-4 py-1.5 w-full text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-900" />
            </div>
            <div className="text-sm font-medium text-slate-500">
              {voters.length} Members
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider font-semibold text-slate-500">
                  <th className="px-6 py-4">Voter</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Added On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {voters.map((voter) => (
                  <tr key={voter._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {voter.photoUrl ? (
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 shrink-0 relative">
                            <Image src={voter.photoUrl} alt={voter.name} fill className="object-cover" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            <span className="text-sm font-bold text-slate-500 uppercase">
                              {voter.name.substring(0, 2)}
                            </span>
                          </div>
                        )}
                        <span className="font-medium text-blue-900">{voter.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {voter.email}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {new Date(voter.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
