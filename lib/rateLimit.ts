import "server-only";

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import RateLimit from "@/models/RateLimit";

type RateLimitRule = {
  name: string;
  limit: number;
  windowMs: number;
};

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

const TEN_MINUTES = 10 * 60 * 1000;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const RATE_LIMITS = {
  order: { name: "order", limit: 5, windowMs: TEN_MINUTES },
  appointment: { name: "appointment", limit: 5, windowMs: TEN_MINUTES },
  feedback: { name: "feedback", limit: 3, windowMs: TEN_MINUTES },
  adminLogin: { name: "admin-login", limit: 5, windowMs: FIFTEEN_MINUTES },
} satisfies Record<string, RateLimitRule>;

export function getClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip");

  if (realIp) {
    return realIp;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");

  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}

function getWindow(rule: RateLimitRule, ip: string) {
  const windowIndex = Math.floor(Date.now() / rule.windowMs);
  const expiresAt = new Date((windowIndex + 1) * rule.windowMs);

  return {
    key: `${rule.name}:${ip}:${windowIndex}`,
    expiresAt,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((expiresAt.getTime() - Date.now()) / 1000),
    ),
  };
}

export async function hitRateLimit(
  rule: RateLimitRule,
  ip: string,
): Promise<RateLimitResult> {
  const { key, expiresAt, retryAfterSeconds } = getWindow(rule, ip);

  try {
    await connectDB();

    const entry = await RateLimit.findOneAndUpdate(
      { key },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: "after" },
    ).lean();

    return {
      allowed: !entry || entry.count <= rule.limit,
      retryAfterSeconds,
    };
  } catch (error) {
    console.error("Rate limit error:", error);

    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export async function checkRateLimit(
  rule: RateLimitRule,
  ip: string,
): Promise<RateLimitResult> {
  const { key, retryAfterSeconds } = getWindow(rule, ip);

  try {
    await connectDB();

    const entry = await RateLimit.findOne({ key }).lean();

    return {
      allowed: !entry || entry.count < rule.limit,
      retryAfterSeconds,
    };
  } catch (error) {
    console.error("Rate limit error:", error);

    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export async function resetRateLimit(
  rule: RateLimitRule,
  ip: string,
): Promise<void> {
  const { key } = getWindow(rule, ip);

  try {
    await connectDB();
    await RateLimit.deleteOne({ key });
  } catch (error) {
    console.error("Rate limit error:", error);
  }
}

export function tooManyRequests(
  retryAfterSeconds: number,
  message = "Забагато запитів. Спробуйте ще раз за кілька хвилин.",
) {
  return NextResponse.json(
    { success: false, message },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    },
  );
}
