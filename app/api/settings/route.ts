import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSession } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    
    // Get user without password hash
    const user = await User.findById(session.userId).select("-passwordHash");
    
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Settings GET Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { fullName, organizationName, email, profilePhoto, organizationLogo } = await req.json();

    if (!fullName || !organizationName || !email) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    await connectDB();

    // Check if email is already taken by another user
    const existingUser = await User.findOne({ email, _id: { $ne: session.userId } });
    if (existingUser) {
      return NextResponse.json({ error: "Email is already in use by another account" }, { status: 400 });
    }

    let finalProfilePhoto = profilePhoto;
    let finalOrgLogo = organizationLogo;

    if (profilePhoto && profilePhoto.startsWith("data:image")) {
      const uploadResult = await cloudinary.uploader.upload(profilePhoto, {
        folder: "pollingstation_profiles",
      });
      finalProfilePhoto = uploadResult.secure_url;
    }

    if (organizationLogo && organizationLogo.startsWith("data:image")) {
      const uploadResult = await cloudinary.uploader.upload(organizationLogo, {
        folder: "pollingstation_orgs",
      });
      finalOrgLogo = uploadResult.secure_url;
    }

    const user = await User.findByIdAndUpdate(
      session.userId,
      { fullName, organizationName, email, profilePhoto: finalProfilePhoto, organizationLogo: finalOrgLogo },
      { new: true }
    ).select("-passwordHash");

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Settings PUT Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
