import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Voter from "@/models/Voter";
import Election from "@/models/Election";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    await connectDB();

    const election = await Election.findById(id);
    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 });
    }

    // Find all voters in the same voter group
    const voters = await Voter.find({ voterGroupId: election.voterGroupId }).sort({ name: 1 });

    return NextResponse.json(voters);

  } catch (error) {
    console.error("Get Voters Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
