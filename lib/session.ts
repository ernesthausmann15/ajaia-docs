import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";

/**
 * Mock auth with a signed cookie (ADR-004).
 * Cookie value: `<userId>.<HMAC-SHA256(userId, SESSION_SECRET) as base64url>`.
 * httpOnly + SameSite=Lax, and Secure in production over HTTPS.
 */
export const SESSION_COOKIE = "session";

export type SessionUser = { id: string; email: string; name: string };

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET must be set to a string of at least 16 characters");
  }
  return secret;
}

function signature(userId: string): string {
  return createHmac("sha256", getSecret()).update(userId).digest("base64url");
}

export function signSession(userId: string): string {
  return `${userId}.${signature(userId)}`;
}

/** Returns the user id if the token is untampered, otherwise null. */
export function verifySession(token: string | undefined | null): string | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const userId = token.slice(0, dot);
  const given = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(signature(userId));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return userId;
}

async function findUser(userId: string | null): Promise<SessionUser | null> {
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true },
  });
}

/** For API routes: the logged-in user, or a 401. */
export async function requireUser(req: NextRequest): Promise<SessionUser> {
  const user = await findUser(verifySession(req.cookies.get(SESSION_COOKIE)?.value));
  if (!user) throw new AppError(401, "UNAUTHENTICATED", "Please log in");
  return user;
}

/** For server components: the logged-in user, or null. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return findUser(verifySession(store.get(SESSION_COOKIE)?.value));
}

/**
 * Secure in production when the request came over HTTPS. On Render, TLS ends at
 * the load balancer, which sets x-forwarded-proto. A production build run over
 * plain http://localhost (CI, local `npm start`) still gets a working cookie.
 */
function isSecure(req: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? req.nextUrl.protocol.replace(":", "");
  return proto === "https";
}

export function setSessionCookie(req: NextRequest, res: NextResponse, userId: string): void {
  res.cookies.set(SESSION_COOKIE, signSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure(req),
    path: "/",
  });
}

export function clearSessionCookie(req: NextRequest, res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure(req),
    path: "/",
    maxAge: 0,
  });
}
