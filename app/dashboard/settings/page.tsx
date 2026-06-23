"use client";

import { useState, useEffect } from "react";
import { User, Building2, Mail, Save, Loader2, ShieldCheck, CheckCircle2, Upload, Camera } from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    fullName: "",
    organizationName: "",
    email: "",
    profilePhoto: "",
    organizationLogo: "",
  });

  const [pwdData, setPwdData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setFormData({
          fullName: data.user.fullName || "",
          organizationName: data.user.organizationName || "",
          email: data.user.email || "",
          profilePhoto: data.user.profilePhoto || "",
          organizationLogo: data.user.organizationLogo || "",
        });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Failed to load profile data." });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: "profilePhoto" | "organizationLogo") => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (max 8MB)
    if (file.size > 8 * 1024 * 1024) {
      setMessage({ type: "error", text: "Image must be less than 8MB" });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, [field]: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update settings");
      }

      setMessage({ type: "success", text: "Profile updated successfully!" });
      
      // Clear success message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdData.newPassword !== pwdData.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }
    
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/settings/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pwdData.currentPassword,
          newPassword: pwdData.newPassword
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update password");
      }

      setMessage({ type: "success", text: "Password updated successfully!" });
      setPwdData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-blue-800">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your account profile and organization preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Navigation / Sections */}
        <div className="md:col-span-1 space-y-2">
          <button 
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm transition-colors text-left border ${activeTab === 'profile' ? 'bg-blue-50 text-blue-900 border-blue-100 shadow-sm' : 'text-slate-600 hover:bg-slate-100 border-transparent'}`}
          >
            <User className="w-4 h-4" /> Account Profile
          </button>
          <button 
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm transition-colors text-left border ${activeTab === 'security' ? 'bg-blue-50 text-blue-900 border-blue-100 shadow-sm' : 'text-slate-600 hover:bg-slate-100 border-transparent'}`}
          >
            <ShieldCheck className="w-4 h-4" /> Security & Passwords
          </button>
          <div className="pt-4 mt-4 border-t border-slate-200">
            <p className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Billing</p>
            <button 
              onClick={() => setActiveTab("billing")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-md font-medium text-sm transition-colors text-left border ${activeTab === 'billing' ? 'bg-blue-50 text-blue-900 border-blue-100 shadow-sm' : 'text-slate-600 hover:bg-slate-100 border-transparent'}`}
            >
              <span className="flex items-center gap-3">
                <Building2 className="w-4 h-4" /> Subscription
              </span>
            </button>
          </div>
        </div>

        {/* Main Form Area */}
        <div className="md:col-span-2">
          {activeTab === "profile" && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-900">Account Profile</h2>
                <p className="text-sm text-slate-500">Update your basic information.</p>
              </div>
              
              <form onSubmit={handleSave} className="p-6 space-y-6">
                
                {message.text && (
                  <div className={`p-4 rounded-md text-sm flex items-start gap-3 ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                    {message.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                    <p className="mt-0.5">{message.text}</p>
                  </div>
                )}

                {/* Profile Photo */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Profile Photo</label>
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 relative group">
                      {formData.profilePhoto ? (
                        <img src={formData.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-8 h-8 text-slate-400" />
                      )}
                      <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-white text-xs font-medium">
                        <Camera className="w-4 h-4 mb-1" />
                        Change
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "profilePhoto")} />
                      </label>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 mb-2">Upload a professional photo for your admin profile. This will be visible on your dashboard.</p>
                      <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors cursor-pointer text-sm font-medium">
                        <Upload className="w-4 h-4" /> Upload New Photo
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "profilePhoto")} />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Organization Logo */}
                <div className="pt-6 border-t border-slate-100">
                  <label className="block text-sm font-medium text-slate-700 mb-3">Organization Logo</label>
                  <div className="flex items-start gap-6">
                    <div className="w-24 h-24 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 relative group">
                      {formData.organizationLogo ? (
                        <img src={formData.organizationLogo} alt="Organization Logo" className="w-full h-full object-contain p-2 bg-white" />
                      ) : (
                        <Building2 className="w-8 h-8 text-slate-400" />
                      )}
                      <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-white text-xs font-medium">
                        <Camera className="w-4 h-4 mb-1" />
                        Change
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "organizationLogo")} />
                      </label>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 mb-2">Upload your organization or company logo. This will be displayed on your voter-facing election portals to build trust.</p>
                      <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors cursor-pointer text-sm font-medium">
                        <Upload className="w-4 h-4" /> Upload Logo
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "organizationLogo")} />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Admin Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 sm:text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Organization Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formData.organizationName}
                      onChange={(e) => setFormData({...formData, organizationName: e.target.value})}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 sm:text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 sm:text-sm transition-colors"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">This is the email address used for login and platform notifications.</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 transition-colors shadow-sm"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>

              </form>
            </div>
          )}

          {activeTab === "security" && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-900">Security & Passwords</h2>
                <p className="text-sm text-slate-500">Update your password to keep your account secure.</p>
              </div>
              <form className="p-6 space-y-6" onSubmit={handlePasswordSave}>
                {message.type && (
                  <div className={`p-4 rounded-md text-sm ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                    <div className="flex items-center gap-2">
                      {message.type === "success" && <CheckCircle2 className="w-4 h-4" />}
                      {message.text}
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Current Password</label>
                  <input type="password" value={pwdData.currentPassword} onChange={e => setPwdData({...pwdData, currentPassword: e.target.value})} required placeholder="Current Password" className="block w-full px-3 py-2.5 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 sm:text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">New Password</label>
                  <input type="password" value={pwdData.newPassword} onChange={e => setPwdData({...pwdData, newPassword: e.target.value})} required minLength={8} placeholder="New Password" className="block w-full px-3 py-2.5 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 sm:text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Confirm New Password</label>
                  <input type="password" value={pwdData.confirmPassword} onChange={e => setPwdData({...pwdData, confirmPassword: e.target.value})} required minLength={8} placeholder="Confirm New Password" className="block w-full px-3 py-2.5 border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 sm:text-sm" />
                </div>
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-70 transition-colors shadow-sm">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-900">Subscription & Billing</h2>
                <p className="text-sm text-slate-500">Manage your subscription plan to run elections.</p>
              </div>
              <div className="p-6">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center">
                  <ShieldCheck className="w-12 h-12 text-blue-900 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Free Tier</h3>
                  <p className="text-slate-500 max-w-sm mx-auto mb-6">
                    You are currently using the Free tier. To launch real elections, you will need to upgrade to a paid subscription.
                  </p>
                  <button className="px-6 py-2.5 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 transition-colors shadow-sm">
                    Upgrade Subscription
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
