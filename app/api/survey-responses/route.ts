import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { LiveSurveyQuestion, LiveSurveyResponse } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db
      .collection<LiveSurveyResponse>(COLLECTIONS.surveyResponses)
      .find({})
      .sort({ submittedAt: -1 })
      .toArray();
    return NextResponse.json({
      surveyResponses: docs.map((d) =>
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

    const body = (await req.json()) as {
      surveyId?: string;
      answer?: string;
      rating?: number;
    };
    if (!body.surveyId || !body.answer?.trim()) {
      return NextResponse.json(
        { error: "surveyId and answer are required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const survey = await db
      .collection<LiveSurveyQuestion>(COLLECTIONS.surveys)
      .findOne({ id: body.surveyId });

    const response: LiveSurveyResponse = {
      id: `sr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      surveyId: body.surveyId,
      userId: user.id,
      userName: user.name,
      employeeId: user.employeeId,
      answer: body.answer.trim(),
      rating: typeof body.rating === "number" ? body.rating : undefined,
      submittedAt: new Date().toISOString(),
    };

    if (survey?.surveyType === "open") {
      await db
        .collection<LiveSurveyResponse>(COLLECTIONS.surveyResponses)
        .insertOne(response);
    } else {
      await db
        .collection<LiveSurveyResponse>(COLLECTIONS.surveyResponses)
        .updateOne(
          { surveyId: body.surveyId, userId: user.id },
          { $set: response },
          { upsert: true }
        );
    }

    const all = await db
      .collection<LiveSurveyResponse>(COLLECTIONS.surveyResponses)
      .find({})
      .sort({ submittedAt: -1 })
      .toArray();

    return NextResponse.json({
      response,
      surveyResponses: all.map((d) =>
        stripMongoId(d as unknown as Record<string, unknown>)
      ),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
