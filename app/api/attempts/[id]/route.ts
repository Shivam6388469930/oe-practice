import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { AttemptRecord } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const db = await getDb();
    const filter =
      user.role === "admin"
        ? { attemptId: id }
        : { attemptId: id, userId: user.id };
    await db.collection<AttemptRecord>(COLLECTIONS.attempts).deleteOne(filter);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
