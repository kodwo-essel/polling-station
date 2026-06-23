import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import VoterGroup from "@/models/VoterGroup";
import Voter from "@/models/Voter";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const groups = await VoterGroup.find({ adminId: session.userId }).sort({ createdAt: -1 });
    
    const groupsWithCounts = await Promise.all(groups.map(async (g) => {
      const count = await Voter.countDocuments({ voterGroupId: g._id });
      return { ...g.toObject(), memberCount: count };
    }));

    return NextResponse.json(groupsWithCounts);
  } catch (error) {
    console.error("GET VoterGroups Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { name, description } = await req.json();
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

    await connectDB();
    const newGroup = await VoterGroup.create({
      name,
      description,
      adminId: session.userId,
    });

    return NextResponse.json({ ...newGroup.toObject(), memberCount: 0 }, { status: 201 });
  } catch (error) {
    console.error("POST VoterGroup Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
