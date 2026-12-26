import type { NextRequest } from "next/server";

export interface ClientInfo {
  ip: string;
  rawIp: string;
  forwardedFor: string;
  userAgent: string;
  deviceSummary: string;
}

function normalizeIp(candidate: string): string {
  const trimmed = candidate.trim();
  if (!trimmed) return "";
  // Strip IPv6-mapped IPv4 prefix (e.g. ::ffff:203.0.113.5 -> 203.0.113.5)
  if (trimmed.startsWith("::ffff:")) {
    return trimmed.slice(7);
  }
  return trimmed;
}

export function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return normalizeIp(cfIp);

  const trueClientIp = req.headers.get("true-client-ip");
  if (trueClientIp) return normalizeIp(trueClientIp);

  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return normalizeIp(vercelIp.split(",")[0]);

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return normalizeIp(forwarded.split(",")[0]);

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return normalizeIp(realIp);

  return "127.0.0.1";
}

function parseDeviceSummary(userAgent: string): string {
  if (!userAgent) return "Unknown Device";

  let browser = "Unknown Browser";
  if (/Edg\//i.test(userAgent)) browser = "Edge";
  else if (/Chrome\//i.test(userAgent) && !/Chromium/i.test(userAgent)) browser = "Chrome";
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox";
  else if (/Safari\//i.test(userAgent) && !/Chrome/i.test(userAgent)) browser = "Safari";
  else if (/curl/i.test(userAgent)) browser = "curl";
  else if (/PowerShell/i.test(userAgent)) browser = "PowerShell";

  let os = "Unknown OS";
  if (/Windows NT/i.test(userAgent)) os = "Windows";
  else if (/iPhone|iPad|iPod/i.test(userAgent)) os = "iOS";
  else if (/Android/i.test(userAgent)) os = "Android";
  else if (/Mac OS X/i.test(userAgent)) os = "macOS";
  else if (/Linux/i.test(userAgent)) os = "Linux";

  return `${browser} on ${os}`;
}

export function getClientInfo(req: NextRequest): ClientInfo {
  const rawIp =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("true-client-ip") ||
    req.headers.get("x-vercel-forwarded-for") ||
    req.headers.get("x-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    "::1";

  const ip = getClientIp(req);
  const forwardedFor = req.headers.get("x-forwarded-for") || "";
  const userAgent = req.headers.get("user-agent") || "Unknown Client";
  const deviceSummary = parseDeviceSummary(userAgent);

  return {
    ip,
    rawIp: rawIp.trim(),
    forwardedFor,
    userAgent,
    deviceSummary,
  };
}
