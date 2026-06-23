import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Candidate from "@/models/Candidate";
import { getSession } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string; candidateId: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const { id, candidateId } = resolvedParams;

    await connectDB();

    const election = await Election.findOne({ _id: id, adminId: session.userId });
    if (!election) return NextResponse.json({ error: "Election not found" }, { status: 404 });

    const candidate = await Candidate.findOne({ _id: candidateId, electionId: id });
    if (!candidate) return NextResponse.json({ error: "Candidate not found" }, { status: 404 });

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const bio = formData.get("bio") as string;
    const photo = formData.get("photo") as File | null;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    let photoUrl = candidate.photoUrl;

    if (photo && photo.size > 0) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
        return NextResponse.json({ error: "Cloudinary credentials missing in .env" }, { status: 500 });
      }

      const arrayBuffer = await photo.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Data = buffer.toString("base64");
      const dataUri = `data:${photo.type || "image/jpeg"};base64,${base64Data}`;

      const uploadResult = await cloudinary.uploader.upload(dataUri, {
        folder: "polling_station_candidates",
      });

      photoUrl = uploadResult.secure_url;
    }

    candidate.name = name;
    candidate.bio = bio;
    candidate.photoUrl = photoUrl;
    await candidate.save();

    return NextResponse.json(candidate);
  } catch (error) {
    console.error("PUT Candidate Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
