import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import Category from "@/models/Category";
import { getSession } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, description } = await req.json();
    if (!title) return NextResponse.json({ error: "Category title is required" }, { status: 400 });

    const resolvedParams = await params;
    const { id } = resolvedParams;

    await connectDB();

    const election = await Election.findOne({ _id: id, adminId: session.userId });
    if (!election) return NextResponse.json({ error: "Election not found" }, { status: 404 });

    const newCategory = await Category.create({
      title,
      description,
      electionId: id,
    });

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error("POST Category Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
