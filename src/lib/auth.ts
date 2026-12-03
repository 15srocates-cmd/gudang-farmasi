import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "ifk_session";

function getSecret() {
  return process.env.SESSION_SECRET || "ifk-gudang-farmasi-dinkes-secret-2026";
}

export interface SessionPayload {
  userId: number;
  name: string;
  email: string;
  role: string;
  exp: number;
}

export function signSession(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");

  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Mengembalikan ID user yang sedang login (atau fallback user pertama jika belum login).
 */
export async function getActorUserId(): Promise<number> {
  const session = await getCurrentSession();
  if (session?.userId) return session.userId;
  const fallback = await prisma.user.findFirst({ orderBy: { id: "asc" } });
  if (!fallback) throw new Error("User sistem belum tersedia.");
  return fallback.id;
}
