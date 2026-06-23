import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Voter from "@/models/Voter";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    await connectDB();

    const election = await Election.findById(id);
    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 });
    }

    if (election.status !== "Active") {
      return NextResponse.json({ error: "Election is not active" }, { status: 400 });
    }

    const voter = await Voter.findOne({
      voterGroupId: election.voterGroupId,
      email: email.toLowerCase()
    });

    if (!voter) {
      return NextResponse.json({ error: "You are not authorized to vote in this election." }, { status: 403 });
    }

    if (voter.votedElections && voter.votedElections.includes(id)) {
      return NextResponse.json({ error: "You have already cast your vote in this election." }, { status: 403 });
    }

    // Return the voter details (masking sensitive data if any)
    return NextResponse.json({
      _id: voter._id,
      name: voter.name,
      email: voter.email,
      photoUrl: voter.photoUrl
    });

  } catch (error) {
    console.error("Verify Voter Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
