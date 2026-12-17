import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import {
  DbUserDocument,
  handleApiError,
  sanitizeUser,
  setSessionCookie,
  verifyPassword,
} from "@/lib/server-auth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = body.identifier?.trim() ?? "";
    const password = body.password ?? "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email / Employee ID and password are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const userDoc = await db
      .collection<DbUserDocument>(COLLECTIONS.users)
      .findOne({
        $or: [
          { email: identifier.toLowerCase() },
          { employeeId: identifier.toUpperCase() },
        ],
      });

    if (!userDoc || !verifyPassword(password, userDoc.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid Email / Employee ID or password." },
        { status: 401 }
      );
    }

    const safeUser = sanitizeUser(userDoc);
    await setSessionCookie(safeUser);

    return NextResponse.json({ user: safeUser });
  } catch (err) {
    return handleApiError(err);
  }
}
