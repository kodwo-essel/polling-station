import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Category from "@/models/Category";
import Candidate from "@/models/Candidate";
import VoteClientPage from "./VoteClientPage";

export default async function VotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();

  // Validate the election exists and is active (public access)
  const election = await Election.findById(id);
  
  if (!election) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-slate-100 text-center">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Election Not Found</h1>
          <p className="text-slate-500">This election does not exist or you do not have access to it.</p>
        </div>
      </div>
    );
  }

  if (election.status !== "Active") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-slate-100 text-center">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">Election Not Active</h1>
          <p className="text-slate-500">This election is currently {election.status.toLowerCase()}. You can only vote in active elections.</p>
        </div>
      </div>
    );
  }

  // Fetch categories and candidates
  const categories = await Category.find({ electionId: id });
  const candidates = await Candidate.find({ electionId: id });

  // Serialize for client component
  const serializedElection = {
    _id: election._id.toString(),
    title: election.title,
    description: election.description
  };

  const serializedCategories = categories.map(c => ({
    _id: c._id.toString(),
    title: c.title,
    description: c.description
  }));

  const serializedCandidates = candidates.map(c => ({
    _id: c._id.toString(),
    name: c.name,
    bio: c.bio,
    photoUrl: c.photoUrl,
    categoryId: c.categoryId.toString()
  }));

  return (
    <VoteClientPage 
      election={serializedElection} 
      categories={serializedCategories} 
      candidates={serializedCandidates} 
    />
  );
}
