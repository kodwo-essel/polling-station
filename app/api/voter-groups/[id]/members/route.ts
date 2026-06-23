import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Voter from "@/models/Voter";
import VoterGroup from "@/models/VoterGroup";
import { getSession } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const { id } = resolvedParams;

    await connectDB();
    
    const group = await VoterGroup.findOne({ _id: id, adminId: session.userId });
    if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });

    const voters = await Voter.find({ voterGroupId: id }).sort({ createdAt: -1 });
    return NextResponse.json({ group, voters });
  } catch (error) {
    console.error("GET Voters Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const { id } = resolvedParams;

    await connectDB();

    const group = await VoterGroup.findOne({ _id: id, adminId: session.userId });
    if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const photo = formData.get("photo") as File | null;

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email required" }, { status: 400 });
    }

    const existing = await Voter.findOne({ email, voterGroupId: id });
    if (existing) return NextResponse.json({ error: "Voter already exists in this group" }, { status: 409 });

    let photoUrl = "";

    if (photo && photo.size > 0) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
        return NextResponse.json({ error: "Cloudinary credentials missing in .env. Please restart your server." }, { status: 500 });
      }

      const arrayBuffer = await photo.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Data = buffer.toString("base64");
      const dataUri = `data:${photo.type || "image/jpeg"};base64,${base64Data}`;

      const uploadResult = await cloudinary.uploader.upload(dataUri, {
        folder: "polling_station_voters",
      });

      photoUrl = uploadResult.secure_url;
    }

    const newVoter = await Voter.create({ 
      name, 
      email, 
      photoUrl: photoUrl || undefined,
      voterGroupId: id 
    });

    return NextResponse.json(newVoter, { status: 201 });
  } catch (error) {
    console.error("POST Voter Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
