import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COLLECTIONS, getDb, MongoConfigError, stripMongoId } from "./mongodb";
import { AppUser, UserRole } from "./oe-types";

const SESSION_COOKIE_NAME = "oe_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface DbUserDocument extends AppUser {
  passwordHash: string;
}

interface SessionPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    "oe-training-dev-secret-change-in-production"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) return false;
  const candidateHex = crypto.scryptSync(password, salt, 64).toString("hex");
  const a = Buffer.from(originalHex, "hex");
  const b = Buffer.from(candidateHex, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.userId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: AppUser): Promise<void> {
  const cookieStore = await cookies();
  const token = signSessionToken({
    userId: user.id,
    role: user.role,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function sanitizeUser(doc: DbUserDocument): AppUser {
  const clean = stripMongoId(doc as unknown as Record<string, unknown>);
  const { passwordHash, ...safeUser } = clean as unknown as DbUserDocument;
  void passwordHash;
  return safeUser;
}

export async function getSessionUser(): Promise<AppUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const payload = verifySessionToken(raw);
  if (!payload) return null;

  const db = await getDb();
  const doc = await db
    .collection<DbUserDocument>(COLLECTIONS.users)
    .findOne({ id: payload.userId });
  if (!doc) return null;
  return sanitizeUser(doc);
}

export function handleApiError(err: unknown) {
  if (err instanceof MongoConfigError) {
    return NextResponse.json(
      { error: err.message, code: "DB_NOT_CONFIGURED" },
      { status: 503 }
    );
  }
  const message =
    err instanceof Error ? err.message : "Unexpected database/server error";
  return NextResponse.json(
    { error: message, code: "SERVER_ERROR" },
    { status: 500 }
  );
}
