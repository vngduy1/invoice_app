import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/connectDB";
import SettingsModel from "@/models/Settings.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { logo, signature } = await request.json();

    await connectDB();

    const settings = await SettingsModel.findOne({ userId: session.user.id });
    const payload = {
      userId: session.user.id,
      ...(logo && { invoiceLogo: logo }),
      ...(signature && { signature: signature }),
    };
    if (settings) {
      const updateSettings = await SettingsModel.findByIdAndUpdate(
        settings._id,
        payload
      );
      return NextResponse.json(
        { message: "Settings updated successfully" },
        { status: 200 }
      );
    }

    const createSettings = await SettingsModel.create(payload);

    return NextResponse.json(
      { message: "Settings created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: error || error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const getData = await SettingsModel.findOne({ userId: session.user.id });

    return NextResponse.json(
      { message: "Settings fetched successfully", data: getData },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: error || error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
