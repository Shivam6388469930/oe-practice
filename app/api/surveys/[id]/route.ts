import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { LiveSurveyQuestion } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { id } = await params;
    const body = (await req.json()) as { field?: "active" | "embedInQuiz" };
    if (body.field !== "active" && body.field !== "embedInQuiz") {
      return NextResponse.json({ error: "Invalid field" }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db
      .collection<LiveSurveyQuestion>(COLLECTIONS.surveys)
      .findOne({ id });
    if (!existing) {
      return NextResponse.json({ error: "Survey not found" }, { status: 404 });
    }

    const nextVal = !existing[body.field];
    await db
      .collection<LiveSurveyQuestion>(COLLECTIONS.surveys)
      .updateOne({ id }, { $set: { [body.field]: nextVal } });

    const updated = {
      ...stripMongoId(existing as unknown as Record<string, unknown>),
      [body.field]: nextVal,
    };
    return NextResponse.json({ survey: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { id } = await params;
    const db = await getDb();
    await db.collection<LiveSurveyQuestion>(COLLECTIONS.surveys).deleteOne({ id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
