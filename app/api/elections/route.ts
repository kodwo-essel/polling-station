import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Voter from "@/models/Voter";
import VoterGroup from "@/models/VoterGroup";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const elections = await Election.find({ adminId: session.userId }).sort({ createdAt: -1 });
    
    const electionsWithStats = await Promise.all(elections.map(async (e) => {
      const totalVoters = await Voter.countDocuments({ voterGroupId: e.voterGroupId });
      const votesCast = await Voter.countDocuments({ votedElections: e._id });
      const group = await VoterGroup.findById(e.voterGroupId);
      
      // Calculate dynamic status based on dates only if not manually paused/completed
      let currentStatus = e.status;
      const now = new Date();
      
      if (currentStatus === "Scheduled" && now >= e.startDate) {
        currentStatus = "Active";
        await Election.updateOne({ _id: e._id }, { status: "Active" });
      } else if (currentStatus === "Active" && now > e.endDate) {
        currentStatus = "Completed";
        await Election.updateOne({ _id: e._id }, { status: "Completed" });
      }

      return { 
        ...e.toObject(), 
        status: currentStatus,
        totalVoters, 
        votesCast,
        voterGroupName: group ? group.name : "Unknown Group"
      };
    }));

    return NextResponse.json(electionsWithStats);
  } catch (error) {
    console.error("GET Elections Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, description, startDate, endDate, voterGroupId, isGeofenced, locationLat, locationLng, locationRadius } = await req.json();
    if (!title || !startDate || !endDate || !voterGroupId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (isGeofenced && (locationLat === undefined || locationLng === undefined)) {
      return NextResponse.json({ error: "Coordinates are required when geofencing is enabled" }, { status: 400 });
    }

    await connectDB();
    
    let status = "Scheduled";
    const now = new Date();
    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    if (now >= sDate && now <= eDate) status = "Active";
    else if (now > eDate) status = "Completed";

    const newElection = await Election.create({
      title,
      description,
      startDate: sDate,
      endDate: eDate,
      status,
      adminId: session.userId,
      voterGroupId,
      isGeofenced: isGeofenced || false,
      locationLat: isGeofenced ? locationLat : undefined,
      locationLng: isGeofenced ? locationLng : undefined,
      locationRadius: isGeofenced ? locationRadius || 50 : undefined,
    });

    const totalVoters = await Voter.countDocuments({ voterGroupId });

    return NextResponse.json({ ...newElection.toObject(), totalVoters, votesCast: 0 }, { status: 201 });
  } catch (error) {
    console.error("POST Election Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
