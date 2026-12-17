import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { TopicWriteSubmission } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db
      .collection<TopicWriteSubmission>(COLLECTIONS.topicWrites)
      .find(user.role === "admin" ? {} : { userId: user.id })
      .sort({ submittedAt: -1 })
      .limit(100)
      .toArray();
    return NextResponse.json({
      topicWrites: docs.map((d) =>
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
    const body = (await req.json()) as TopicWriteSubmission;
    const submission: TopicWriteSubmission = {
      ...body,
      id: body.id || `tw-${Date.now()}`,
      userId: user.id,
      employeeId: user.employeeId,
      userName: user.name,
      submittedAt: new Date().toISOString(),
    };
    const db = await getDb();
    await db
      .collection<TopicWriteSubmission>(COLLECTIONS.topicWrites)
      .insertOne(submission);
    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
