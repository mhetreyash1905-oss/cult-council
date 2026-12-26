import { NextRequest, NextResponse } from "next/server";
import {
  verifyAdminPasskey,
  createAdminSessionToken,
  setAdminSessionCookie,
  checkAdminLoginRateLimit,
  recordFailedAdminLogin,
  resetAdminLoginAttempts,
} from "@/lib/flickr/adminAuth";
import { recordAuditAction } from "@/lib/flickr/killSwitch";
import { getClientInfo } from "@/lib/requestInfo";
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
      portal: "flickr-control",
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

  // 1. Rate limiting for brute-force protection
  const rateLimit = checkAdminLoginRateLimit(ip);
  if (!rateLimit.allowed) {
    await persistAccessLog(client, "LOGIN_FAILED", "FAILED", "Rate limited");
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Terminal locked for security. Try again in ${rateLimit.retryAfter || 900} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfter || 900) },
      }
    );
  }

  try {
    const body = await req.json();
    const { passkey } = body;

    const userAgent = client.userAgent;

    if (!passkey || typeof passkey !== "string") {
      recordFailedAdminLogin(ip);
      recordAuditAction("ADMIN_LOGIN_FAILED", "UNKNOWN", `Empty passkey from IP: ${ip} (${client.deviceSummary})`, ip, userAgent, "FAILED");
      await persistAccessLog(client, "LOGIN_FAILED", "FAILED", "Empty passkey");
      return NextResponse.json({ error: "Passkey is required." }, { status: 400 });
    }

    const isValid = verifyAdminPasskey(passkey);

    if (!isValid) {
      recordFailedAdminLogin(ip);
      const remainingAttempts = rateLimit.remaining - 1;
      recordAuditAction("ADMIN_LOGIN_FAILED", "UNKNOWN", `Invalid passkey from IP: ${ip} (${client.deviceSummary}, ${remainingAttempts} attempts remaining)`, ip, userAgent, "FAILED");
      await persistAccessLog(client, "LOGIN_FAILED", "FAILED", "Invalid passkey");
      return NextResponse.json(
        {
          error: "Invalid admin passkey.",
          remainingAttempts: Math.max(0, remainingAttempts),
        },
        { status: 401 }
      );
    }

    // Success: reset attempts, create secure signed session token
    resetAdminLoginAttempts(ip);
    const token = createAdminSessionToken();
    recordAuditAction("ADMIN_LOGIN_SUCCESS", "ADMIN", `Authenticated from IP: ${ip} (${client.deviceSummary})`, ip, userAgent, "SUCCESS");
    await persistAccessLog(client, "LOGIN_SUCCESS", "SUCCESS");

    const res = NextResponse.json(
      {
        success: true,
        message: "Terminal access granted.",
      },
      { status: 200 }
    );

    setAdminSessionCookie(res, token);
    return res;
  } catch (err) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
