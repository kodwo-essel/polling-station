import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Candidate from "@/models/Candidate";
import Category from "@/models/Category";
import { getSession } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const { id } = resolvedParams;

    await connectDB();

    const election = await Election.findOne({ _id: id, adminId: session.userId });
    if (!election) return NextResponse.json({ error: "Election not found" }, { status: 404 });

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const bio = formData.get("bio") as string;
    const categoryId = formData.get("categoryId") as string;
    const photo = formData.get("photo") as File | null;

    if (!name || !categoryId) {
      return NextResponse.json({ error: "Name and Category are required" }, { status: 400 });
    }

    const category = await Category.findOne({ _id: categoryId, electionId: id });
    if (!category) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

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
        folder: "polling_station_candidates",
      });

      photoUrl = uploadResult.secure_url;
    }

    const newCandidate = await Candidate.create({ 
      name, 
      bio, 
      photoUrl: photoUrl || undefined,
      categoryId,
      electionId: id 
    });

    return NextResponse.json(newCandidate, { status: 201 });
  } catch (error) {
    console.error("POST Candidate Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
