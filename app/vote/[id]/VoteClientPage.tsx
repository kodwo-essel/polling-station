"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { CheckCircle2, ChevronRight, ChevronLeft, Send, Users, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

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
}

export default function VoteClientPage({ 
  election, 
  categories, 
  candidates 
}: { 
  election: any;
  categories: Category[];
  candidates: Candidate[];
}) {
  const router = useRouter();
  
  // Auth state
  const [voter, setVoter] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [authError, setAuthError] = useState("");
  const [authenticating, setAuthenticating] = useState(false);

  // Voting state
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({}); // categoryId -> candidateId
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSelect = (categoryId: string, candidateId: string) => {
    setSelections(prev => ({
      ...prev,
      [categoryId]: prev[categoryId] === candidateId ? "" : candidateId // toggle off if already selected
    }));
  };

  const handleNext = () => {
    if (currentStep < categories.length) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthenticating(true);
    setAuthError("");

    try {
      const res = await fetch(`/api/elections/${election._id}/verify-voter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (res.ok) {
        setVoter(data);
      } else {
        setAuthError(data.error || "Failed to verify voter.");
      }
    } catch (err: any) {
      setAuthError("An error occurred during verification.");
    } finally {
      setAuthenticating(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    
    try {
      let voterLat = undefined;
      let voterLng = undefined;

      if (election.isGeofenced) {
        if (!("geolocation" in navigator)) {
          throw new Error("Geolocation is not supported by your browser. Please use a modern browser to vote.");
        }
        
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { 
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 0 
            });
          });
          
          voterLat = pos.coords.latitude;
          voterLng = pos.coords.longitude;
        } catch (geoErr: any) {
          throw new Error("Failed to verify your location. Please allow location access to cast your ballot.");
        }
      }

      const res = await fetch(`/api/elections/${election._id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voterId: voter._id,
          selections,
          voterLat,
          voterLng
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit ballot.");
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit ballot. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => {
        setVoter(null);
        setEmail("");
        setSelections({});
        setCurrentStep(0);
        setSubmitted(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [submitted]);

  if (!voter && categories.length > 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-slate-100">
          <div className="text-center mb-6">
            <h1 className="font-[family-name:var(--font-varela-round)] text-3xl font-bold text-blue-900 mb-2">
              {election.title}
            </h1>
            {election.description && (
              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                {election.description}
              </p>
            )}
            
            <div className="w-16 h-16 bg-blue-900 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm mt-4">
              <Users className="w-8 h-8" />
            </div>
            <h2 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-800 mb-2">
              Voter Authentication
            </h2>
            <p className="text-slate-500 text-sm">
              Please enter your registered email address to access your secure ballot.
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authError && <div className="p-3 bg-red-50 text-red-600 rounded-md text-sm">{authError}</div>}
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 text-blue-900 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900"
                placeholder="Enter your email"
              />
            </div>

            <button 
              type="submit" 
              disabled={authenticating}
              className="w-full py-2.5 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm"
            >
              {authenticating ? "Verifying..." : "Access Ballot"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-slate-100 text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-blue-900 mb-2">No Categories Setup</h1>
          <p className="text-slate-500">This election has no categories to vote in yet.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-10 rounded-xl shadow-lg border border-slate-100 text-center animate-in fade-in zoom-in duration-300">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="font-[family-name:var(--font-varela-round)] text-3xl font-bold text-blue-900 mb-3">Thank You!</h1>
          <p className="text-slate-600 mb-8 leading-relaxed">
            Your ballot has been successfully and securely recorded. Thank you for voting.
          </p>
          <div className="flex justify-center">
            <div className="w-5 h-5 border-2 border-slate-200 border-t-blue-900 rounded-full animate-spin"></div>
          </div>
          <p className="text-sm text-slate-400 mt-4">Returning to authentication...</p>
        </div>
      </div>
    );
  }

  // Final review step
  if (currentStep === categories.length) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-8 border-b border-slate-100 text-center bg-blue-900">
              <h1 className="font-[family-name:var(--font-varela-round)] text-3xl font-bold text-white mb-3">{election.title}</h1>
              {election.description && (
                <p className="text-slate-400 mb-6 max-w-lg mx-auto text-sm leading-relaxed">{election.description}</p>
              )}
              <div className="inline-block bg-blue-800 px-4 py-2 rounded-full mb-2">
                <h2 className="font-[family-name:var(--font-varela-round)] text-lg font-bold text-emerald-400">Review Your Ballot</h2>
              </div>
              <p className="text-slate-300 text-sm">Please carefully review your selections before submitting.</p>
            </div>
            
            <div className="p-6 space-y-6">
              {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
              
              {categories.map((category) => {
                const selectedCandidateId = selections[category._id];
                const selectedCandidate = candidates.find(c => c._id === selectedCandidateId);
                
                return (
                  <div key={category._id} className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div>
                      <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">{category.title}</h3>
                      {selectedCandidate ? (
                        <p className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-900 mt-1">{selectedCandidate.name}</p>
                      ) : (
                        <p className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-slate-400 mt-1 italic">Skipped</p>
                      )}
                    </div>
                    {selectedCandidate && selectedCandidate.photoUrl && (
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0">
                        <Image src={selectedCandidate.photoUrl} alt={selectedCandidate.name} width={48} height={48} className="object-cover w-full h-full" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            <div className="px-6 py-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button 
                onClick={handlePrev}
                disabled={submitting}
                className="flex items-center gap-2 px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" /> Go Back
              </button>
              <button 
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-md font-medium hover:bg-emerald-700 transition-colors disabled:opacity-70 shadow-sm"
              >
                {submitting ? "Submitting..." : "Cast Ballot"}
                {!submitting && <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentCategory = categories[currentStep];
  const categoryCandidates = candidates.filter(c => c.categoryId === currentCategory._id);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto relative">
        
        {/* Voter Profile Badge */}
        {voter && (
          <div className="absolute top-0 right-0 flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-200 z-10 hidden sm:flex">
            {voter.photoUrl ? (
              <img src={voter.photoUrl} alt={voter.name} className="w-6 h-6 rounded-full object-cover" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                <span className="text-slate-700 text-xs font-bold">{voter.name.charAt(0)}</span>
              </div>
            )}
            <span className="text-sm font-medium text-slate-700">{voter.name}</span>
          </div>
        )}

        {/* Header / Progress */}
        <div className="text-center mb-10 pt-4 sm:pt-0">
          <h1 className="font-[family-name:var(--font-varela-round)] text-3xl font-bold text-blue-900 mb-3">{election.title}</h1>
          <div className="flex items-center justify-center gap-2">
            {categories.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentStep ? "w-8 bg-blue-900" : 
                  idx < currentStep ? "w-2 bg-slate-500" : "w-2 bg-slate-300"
                }`}
              />
            ))}
            <div className={`h-2 rounded-full transition-all duration-300 ml-1 ${currentStep === categories.length ? "w-8 bg-emerald-500" : "w-2 bg-slate-300"}`} />
          </div>
          <p className="text-sm font-medium text-slate-500 mt-4">
            Step {currentStep + 1} of {categories.length}
          </p>
        </div>

        {/* Voting Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-8 border-b border-slate-100 bg-blue-900 text-center">
            <h2 className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-white mb-2">{currentCategory.title}</h2>
            {currentCategory.description && <p className="text-slate-400">{currentCategory.description}</p>}
          </div>

          <div className="p-8">
            {categoryCandidates.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500">No candidates available for this position.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categoryCandidates.map((candidate) => {
                  const isSelected = selections[currentCategory._id] === candidate._id;
                  return (
                    <div 
                      key={candidate._id}
                      onClick={() => handleSelect(currentCategory._id, candidate._id)}
                      className={`relative flex flex-col items-center text-center p-6 rounded-xl border-2 transition-all cursor-pointer ${
                        isSelected 
                          ? "border-blue-900 bg-slate-50 shadow-md transform scale-[1.02]" 
                          : "border-slate-200 hover:border-slate-400 hover:shadow-sm"
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-4 right-4 text-blue-900">
                          <CheckCircle2 className="w-6 h-6 fill-slate-200" />
                        </div>
                      )}
                      
                      <div className={`w-24 h-24 rounded-full overflow-hidden border-4 mb-4 transition-colors ${isSelected ? "border-slate-300" : "border-slate-100"}`}>
                        {candidate.photoUrl ? (
                          <Image src={candidate.photoUrl} alt={candidate.name} width={96} height={96} className="object-cover w-full h-full" />
                        ) : (
                          <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                            <Users className="w-8 h-8 text-slate-400" />
                          </div>
                        )}
                      </div>
                      <h3 className="font-[family-name:var(--font-varela-round)] font-bold text-lg text-blue-900 mb-2 leading-tight">{candidate.name}</h3>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <button 
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-md transition-colors disabled:opacity-0 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button 
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-900 text-white rounded-md font-medium hover:bg-blue-800 transition-colors shadow-sm"
            >
              {currentStep === categories.length - 1 ? "Review Ballot" : "Next Category"} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
