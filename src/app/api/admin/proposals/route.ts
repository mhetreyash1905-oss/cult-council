import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectDB } from "@/lib/db";
import { EventProposal } from "@/models/EventProposal";

const updateStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "reviewed", "approved", "declined"]),
});

export async function GET(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const proposals = await EventProposal.find({})
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ proposals: JSON.parse(JSON.stringify(proposals)) });
  } catch (err) {
    console.error("[AdminProposals] GET error:", err);
    return NextResponse.json({ error: "Failed to load proposals." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateStatusSchema.safeParse(body);
  if (!parsed.success || !mongoose.Types.ObjectId.isValid(parsed.data.id)) {
    return NextResponse.json({ error: "Invalid status update payload." }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await EventProposal.findByIdAndUpdate(
      parsed.data.id,
      { status: parsed.data.status },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    }

    return NextResponse.json({ proposal: JSON.parse(JSON.stringify(updated)) });
  } catch (err) {
    console.error("[AdminProposals] PATCH error:", err);
    return NextResponse.json({ error: "Failed to update proposal." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Valid proposal ID is required." }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await EventProposal.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[AdminProposals] DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete proposal." }, { status: 500 });
  }
}
