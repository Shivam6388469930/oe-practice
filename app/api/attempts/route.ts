import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { AttemptRecord } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db
      .collection<AttemptRecord>(COLLECTIONS.attempts)
      .find(user.role === "admin" ? {} : { userId: user.id })
      .sort({ completedAt: -1 })
      .limit(100)
      .toArray();
    return NextResponse.json({
      attempts: docs.map((d) =>
        stripMongoId(d as unknown as Record<string, unknown>)
      ),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as AttemptRecord;
    const record: AttemptRecord = {
      ...body,
      userId: user.id,
      employeeName: user.name,
      employeeId: user.employeeId,
      department: user.department,
    };

    const db = await getDb();
    await db.collection<AttemptRecord>(COLLECTIONS.attempts).insertOne(record);
    return NextResponse.json({ attempt: record }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const db = await getDb();
    await db.collection<AttemptRecord>(COLLECTIONS.attempts).deleteMany({});
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
