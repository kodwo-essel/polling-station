import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Election from "@/models/Election";
import { getSession } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const { id } = resolvedParams;
    const { status } = await req.json();

    if (!["Scheduled", "Active", "Paused", "Completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await connectDB();

    const election = await Election.findOneAndUpdate(
      { _id: id, adminId: session.userId },
      { status },
      { new: true }
    );

    if (!election) return NextResponse.json({ error: "Election not found" }, { status: 404 });

    return NextResponse.json(election);
  } catch (error) {
    console.error("PUT Election Status Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
