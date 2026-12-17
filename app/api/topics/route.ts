import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { OeTopic } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db.collection<OeTopic>(COLLECTIONS.topics).find({}).toArray();
    return NextResponse.json({
      topics: docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const body = (await req.json()) as Partial<OeTopic>;
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Topic name is required" },
        { status: 400 }
      );
    }

    const topic: OeTopic = {
      id: body.id || `topic-${Date.now()}`,
      name: body.name.trim(),
      description:
        body.description?.trim() || "OE training topic created by Admin.",
      competency: body.competency || "Problem Clarity",
      createdBy: user.name,
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    await db.collection<OeTopic>(COLLECTIONS.topics).insertOne(topic);
    return NextResponse.json({ topic }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
