import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminPasskey,
  createAdminSessionToken,
  setAdminSessionCookie,
  checkAdminLoginRateLimit,
  recordFailedAdminLogin,
  resetAdminLoginAttempts,
} from "@/lib/adminAuth";
import { getClientInfo } from "@/lib/requestInfo";
import { recordAuditAction } from "@/lib/flickr/killSwitch";
import { connectDB } from "@/lib/db";
import { AdminAccessLog } from "@/models/AdminAccessLog";

async function persistAccessLog(
  info: ReturnType<typeof getClientInfo>,
  action: "LOGIN_SUCCESS" | "LOGIN_FAILED",
  status: "SUCCESS" | "FAILED",
  reason?: string
) {
  try {
    await connectDB();
    await AdminAccessLog.create({
      ip: info.ip,
      rawIp: info.rawIp,
      forwardedFor: info.forwardedFor || undefined,
      portal: "godmodelol",
      action,
      status,
      userAgent: info.userAgent,
      deviceSummary: info.deviceSummary,
      reason,
    });
  } catch (err) {
    console.warn("[AdminAccessLog] Failed to persist log:", err);
  }
}

export async function POST(req: NextRequest) {
  const client = getClientInfo(req);
  const ip = client.ip;

  // Rate limiting check
  const rateLimit = checkAdminLoginRateLimit(ip);
  if (!rateLimit.allowed) {
    recordAuditAction(
      "ADMIN_LOGIN_LOCKED",
      "UNKNOWN",
      `Rate-limited login attempt from IP: ${ip} (${client.deviceSummary})`,
      ip,
      client.userAgent,
      "FAILED"
    );
    await persistAccessLog(client, "LOGIN_FAILED", "FAILED", "Rate limited");
    return NextResponse.json(
      {
        error: `Too many failed attempts. Terminal locked for security. Try again in ${rateLimit.retryAfter || 900} seconds.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { passkey } = body;

    if (!passkey || typeof passkey !== "string") {
      recordFailedAdminLogin(ip);
      recordAuditAction(
        "ADMIN_LOGIN_FAILED",
        "UNKNOWN",
        `Empty passkey from IP: ${ip} (${client.deviceSummary})`,
        ip,
        client.userAgent,
        "FAILED"
      );
      await persistAccessLog(client, "LOGIN_FAILED", "FAILED", "Empty passkey");
      return NextResponse.json({ error: "Passkey is required." }, { status: 400 });
    }

    const isValid = verifyAdminPasskey(passkey);
    if (!isValid) {
      recordFailedAdminLogin(ip);
      recordAuditAction(
        "ADMIN_LOGIN_FAILED",
        "UNKNOWN",
        `Invalid passkey from IP: ${ip} (${client.deviceSummary})`,
        ip,
        client.userAgent,
        "FAILED"
      );
      await persistAccessLog(client, "LOGIN_FAILED", "FAILED", "Invalid passkey");
      return NextResponse.json(
        { error: "Invalid administrative passkey. Access denied." },
        { status: 401 }
      );
    }

    // Success
    resetAdminLoginAttempts(ip);
    const token = createAdminSessionToken();
    recordAuditAction(
      "ADMIN_LOGIN_SUCCESS",
      "ADMIN",
      `Portal unlocked from IP: ${ip} (${client.deviceSummary})`,
      ip,
      client.userAgent,
      "SUCCESS"
    );
    await persistAccessLog(client, "LOGIN_SUCCESS", "SUCCESS");

    const response = NextResponse.json({
      success: true,
      message: "Administrative clearance verified. Terminal unlocked.",
    });

    setAdminSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Server authentication error." },
      { status: 500 }
    );
  }
}
