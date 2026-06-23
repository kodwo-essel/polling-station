import { Users, ShieldCheck, CheckCircle2, BarChart3 } from "lucide-react";
import connectDB from "@/lib/db";
import { getSession } from "@/lib/auth";
import VoterGroup from "@/models/VoterGroup";
import Election from "@/models/Election";
import Voter from "@/models/Voter";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await connectDB();
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const adminId = session.userId;

  // 1. Total Groups
  const totalGroups = await VoterGroup.countDocuments({ adminId });

  // 2. Total Votes Cast
  const groups = await VoterGroup.find({ adminId }).select('_id');
  const groupIds = groups.map(g => g._id);
  const voters = await Voter.find({ voterGroupId: { $in: groupIds } }).select('votedElections');
  const totalVotesCast = voters.reduce((acc, voter) => acc + (voter.votedElections ? voter.votedElections.length : 0), 0);

  // 3. Active Elections
  const activeElections = await Election.find({ adminId, status: "Active" }).sort({ createdAt: -1 });
  const activeElectionsCount = activeElections.length;
  const latestActiveElection = activeElectionsCount > 0 ? activeElections[0].title : "No Active Elections";

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-blue-800">Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Total Groups</p>
            <Users className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <p className="font-[family-name:var(--font-varela-round)] text-4xl font-bold text-blue-900">{totalGroups}</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Total Votes Cast</p>
            <CheckCircle2 className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <p className="font-[family-name:var(--font-varela-round)] text-4xl font-bold text-blue-900">{totalVotesCast}</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Active Elections</p>
            <ShieldCheck className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <p className="font-[family-name:var(--font-varela-round)] text-2xl font-bold text-blue-900 truncate">{latestActiveElection}</p>
            {activeElectionsCount > 0 && (
              <p className="text-sm text-emerald-600 font-medium mt-1">
                {activeElectionsCount === 1 ? "Live Now" : `+${activeElectionsCount - 1} more Live`}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 h-[400px] flex flex-col items-center justify-center text-center">
         <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
           <BarChart3 className="w-8 h-8 text-slate-400" />
         </div>
         <h3 className="font-[family-name:var(--font-varela-round)] text-xl font-bold text-blue-900">Analytics Data Pending</h3>
         <p className="text-slate-500 max-w-md mt-3 leading-relaxed">
           Detailed charts and metrics will populate here as more votes are processed in the system.
         </p>
      </div>
      
    </div>
  );
}
