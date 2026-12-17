import { NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import {
  DbUserDocument,
  getSessionUser,
  handleApiError,
  sanitizeUser,
} from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const db = await getDb();
    const docs = await db
      .collection<DbUserDocument>(COLLECTIONS.users)
      .find({})
      .toArray();
    return NextResponse.json({ users: docs.map(sanitizeUser) });
  } catch (err) {
    return handleApiError(err);
  }
}
