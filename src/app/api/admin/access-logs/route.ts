import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectDB } from "@/lib/db";
import { AdminAccessLog } from "@/models/AdminAccessLog";

export async function GET(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const logs = await AdminAccessLog.find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({
      logs: JSON.parse(JSON.stringify(logs)),
      total: logs.length,
    });
  } catch (err) {
    console.error("[AdminAccessLog] GET error:", err);
    return NextResponse.json({ error: "Failed to load access logs." }, { status: 500 });
  }
}
