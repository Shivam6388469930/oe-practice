import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { LiveSurveyQuestion } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db
      .collection<LiveSurveyQuestion>(COLLECTIONS.surveys)
      .find({})
      .toArray();
    return NextResponse.json({
      surveys: docs.map((d) =>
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
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const body = (await req.json()) as Partial<LiveSurveyQuestion>;
    if (!body.question?.trim()) {
      return NextResponse.json(
        { error: "Survey question is required." },
        { status: 400 }
      );
    }

    const survey: LiveSurveyQuestion = {
      id: body.id || `sv-${Date.now()}`,
      question: body.question.trim(),
      surveyType: body.surveyType || "pulse",
      options: body.options,
      topicId: body.topicId || undefined,
      active: body.active ?? true,
      embedInQuiz: body.embedInQuiz ?? true,
      createdBy: user.name,
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    await db.collection<LiveSurveyQuestion>(COLLECTIONS.surveys).insertOne(survey);
    return NextResponse.json({ survey }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
