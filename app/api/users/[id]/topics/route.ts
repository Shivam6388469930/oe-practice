import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { DbUserDocument, getSessionUser, handleApiError, sanitizeUser } from "@/lib/server-auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getSessionUser();
    if (!admin || admin.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { id } = await params;
    const body = (await req.json()) as { topicId?: string };
    if (!body.topicId) {
      return NextResponse.json({ error: "topicId is required" }, { status: 400 });
    }

    const db = await getDb();
    const target = await db
      .collection<DbUserDocument>(COLLECTIONS.users)
      .findOne({ id });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const current = target.assignedTopicIds ?? [];
    const updatedTopics = current.includes(body.topicId)
      ? current.filter((t) => t !== body.topicId)
      : [...current, body.topicId];

    await db
      .collection<DbUserDocument>(COLLECTIONS.users)
      .updateOne({ id }, { $set: { assignedTopicIds: updatedTopics } });

    return NextResponse.json({
      user: sanitizeUser({ ...target, assignedTopicIds: updatedTopics }),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
