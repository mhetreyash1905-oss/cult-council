import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { EventProposal } from "@/models/EventProposal";
import { rateLimiter } from "@/lib/rateLimit";

const proposalSchema = z.object({
  eventName: z.string().trim().min(3, "Event name must be at least 3 characters.").max(140),
  society: z.string().trim().min(2, "Please select a society or council body.").max(80),
  category: z.string().trim().min(2, "Please select an event category.").max(60),
  proposedDate: z.string().min(1, "Please select a preferred event date."),
  alternateDate: z.string().optional().default(""),
  venue: z.string().trim().min(2, "Please suggest a preferred venue.").max(120),
  expectedFootfall: z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === "") return undefined;
      const num = typeof val === "string" ? Number(val) : val;
      return Number.isFinite(num) && num > 0 ? Math.floor(num) : undefined;
    }),
  estimatedBudget: z.string().trim().max(80).optional().default(""),
  eventIdea: z.string().trim().min(20, "Please describe your event idea in at least 20 characters.").max(2500),
  requirements: z.string().trim().max(1000).optional().default(""),
  organizerName: z.string().trim().min(2, "Please enter your name.").max(100),
  organizerEmail: z.string().trim().email("Please enter a valid email address."),
  organizerPhone: z.string().trim().max(20).optional().default(""),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const rate = rateLimiter.check(`event-suggest:${ip}`);

  if (!rate.success) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute before trying again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = proposalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const proposedDate = new Date(data.proposedDate);
  if (Number.isNaN(proposedDate.getTime())) {
    return NextResponse.json(
      { error: "Invalid preferred event date." },
      { status: 400 }
    );
  }

  let alternateDate: Date | undefined;
  if (data.alternateDate) {
    const parsedAlt = new Date(data.alternateDate);
    if (!Number.isNaN(parsedAlt.getTime())) {
      alternateDate = parsedAlt;
    }
  }

  try {
    await connectDB();
    const created = await EventProposal.create({
      eventName: data.eventName,
      society: data.society,
      category: data.category,
      proposedDate,
      alternateDate,
      venue: data.venue,
      expectedFootfall: data.expectedFootfall,
      estimatedBudget: data.estimatedBudget || undefined,
      eventIdea: data.eventIdea,
      requirements: data.requirements || undefined,
      organizerName: data.organizerName,
      organizerEmail: data.organizerEmail,
      organizerPhone: data.organizerPhone || undefined,
      status: "pending",
    });

    return NextResponse.json(
      {
        id: String(created._id),
        message: "Your event proposal has been submitted to the Cultural Council.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[EventProposal] Failed to save proposal:", err);
    return NextResponse.json(
      { error: "Could not submit your proposal right now. Please try again later." },
      { status: 500 }
    );
  }
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
