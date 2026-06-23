import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Category from "@/models/Category";
import Candidate from "@/models/Candidate";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const { id } = resolvedParams;

    await connectDB();
    
    const election = await Election.findOne({ _id: id, adminId: session.userId });
    if (!election) return NextResponse.json({ error: "Election not found" }, { status: 404 });

    const categories = await Category.find({ electionId: id }).sort({ createdAt: 1 });
    const candidates = await Candidate.find({ electionId: id }).sort({ createdAt: 1 });

    return NextResponse.json({ election, categories, candidates });
  } catch (error) {
    console.error("GET Election Details Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
