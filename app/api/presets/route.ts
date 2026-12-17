import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { EmployeeQuizPreset } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db
      .collection<EmployeeQuizPreset>(COLLECTIONS.presets)
      .find({ userId: user.id })
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json({
      presets: docs.map((d) =>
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
    const body = (await req.json()) as Partial<EmployeeQuizPreset>;
    const preset: EmployeeQuizPreset = {
      id: body.id || `preset-${Date.now()}`,
      userId: user.id,
      name: body.name?.trim() || "Custom OE Quiz",
      topicIds: Array.isArray(body.topicIds) ? body.topicIds : [],
      setChoice: body.setChoice || "auto",
      questionCount: body.questionCount || 8,
      includeWriting: Boolean(body.includeWriting),
      includeLiveSurvey: Boolean(body.includeLiveSurvey),
      shuffleOptions: body.shuffleOptions ?? true,
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    await db.collection<EmployeeQuizPreset>(COLLECTIONS.presets).insertOne(preset);
    return NextResponse.json({ preset }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
