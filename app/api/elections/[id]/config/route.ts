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
    const { isGeofenced, locationLat, locationLng, locationRadius } = await req.json();

    await connectDB();

    const updateData: any = {
      isGeofenced: isGeofenced || false,
    };

    if (isGeofenced) {
      updateData.locationLat = locationLat;
      updateData.locationLng = locationLng;
      updateData.locationRadius = locationRadius ? Number(locationRadius) : 50;
    } else {
      updateData.$unset = { locationLat: 1, locationLng: 1, locationRadius: 1 };
    }

    const election = await Election.findOneAndUpdate(
      { _id: id, adminId: session.userId },
      updateData,
      { new: true }
    );

    if (!election) return NextResponse.json({ error: "Election not found" }, { status: 404 });

    return NextResponse.json(election);
  } catch (error) {
    console.error("PUT Election Config Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
