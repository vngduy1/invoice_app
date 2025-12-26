import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/connectDB";
import UserModel from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(request: NextRequest) {
  try {
    const { firstName, lastName, currency } = await request.json();

    const session = await auth();
    console.log("session in user route", session);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const userDetails = await UserModel.findByIdAndUpdate(session.user?.id, {
      firstName,
      lastName,
      currency,
    });

    return NextResponse.json({
      message: "User updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error || error.message || "something went wrong" },
      { status: 500 }
    );
  }
}
