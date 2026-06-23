import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Voter from "@/models/Voter";
import Candidate from "@/models/Candidate";

function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Radius of the earth in m
  const dLat = deg2rad(lat2-lat1);
  const dLon = deg2rad(lon2-lon1); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in m
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI/180);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const { voterId, selections, voterLat, voterLng } = await req.json();

    if (!voterId || !selections) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectDB();

    const election = await Election.findById(id);
    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 });
    }

    if (election.status !== "Active") {
      return NextResponse.json({ error: "Election is not active" }, { status: 400 });
    }

    if (election.isGeofenced) {
      if (voterLat === undefined || voterLng === undefined) {
        return NextResponse.json({ error: "Location coordinates required to vote in this election." }, { status: 400 });
      }

      const distance = getDistanceFromLatLonInMeters(
        voterLat, 
        voterLng, 
        election.locationLat!, 
        election.locationLng!
      );

      if (distance > (election.locationRadius || 50)) {
        return NextResponse.json({ 
          error: `You are too far from the polling station. You must be within ${election.locationRadius} meters to vote.` 
        }, { status: 403 });
      }
    }

    const voter = await Voter.findById(voterId);
    if (!voter || voter.voterGroupId.toString() !== election.voterGroupId.toString()) {
      return NextResponse.json({ error: "You are not authorized to vote in this election." }, { status: 403 });
    }

    if (voter.votedElections && voter.votedElections.includes(id)) {
      return NextResponse.json({ error: "You have already cast your vote in this election." }, { status: 403 });
    }

    // Process the ballot
    // Selections is a map of categoryId -> candidateId
    for (const [categoryId, candidateId] of Object.entries(selections)) {
      if (candidateId) {
        await Candidate.updateOne(
          { _id: candidateId, electionId: id, categoryId: categoryId },
          { $inc: { votes: 1 } }
        );
      }
    }

    // Mark voter as having voted
    await Voter.updateOne(
      { _id: voterId },
      { $push: { votedElections: id } }
    );

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Cast Vote Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
