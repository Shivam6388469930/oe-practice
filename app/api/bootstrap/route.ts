import { NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { DEFAULT_SETTINGS } from "@/lib/oe-sampling";
import {
  AttemptRecord,
  EmployeeQuizPreset,
  LiveSurveyQuestion,
  LiveSurveyResponse,
  McqQuestion,
  OeTopic,
  PlatformSettings,
  TopicWriteSubmission,
  WritingPrompt,
} from "@/lib/oe-types";
import {
  DbUserDocument,
  getSessionUser,
  handleApiError,
  sanitizeUser,
} from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();

    const [
      settingsDoc,
      topicDocs,
      mcqDocs,
      promptDocs,
      surveyDocs,
      responseDocs,
      attemptDocs,
      presetDocs,
      writeDocs,
      userDocs,
    ] = await Promise.all([
      db
        .collection<{ key: string; value: PlatformSettings }>(
          COLLECTIONS.settings
        )
        .findOne({ key: "global" }),
      db.collection<OeTopic>(COLLECTIONS.topics).find({}).toArray(),
      db.collection<McqQuestion>(COLLECTIONS.questions).find({}).toArray(),
      db
        .collection<WritingPrompt>(COLLECTIONS.writingPrompts)
        .find({})
        .toArray(),
      db.collection<LiveSurveyQuestion>(COLLECTIONS.surveys).find({}).toArray(),
      db
        .collection<LiveSurveyResponse>(COLLECTIONS.surveyResponses)
        .find({})
        .sort({ submittedAt: -1 })
        .toArray(),
      db
        .collection<AttemptRecord>(COLLECTIONS.attempts)
        .find(user.role === "admin" ? {} : { userId: user.id })
        .sort({ completedAt: -1 })
        .limit(100)
        .toArray(),
      db
        .collection<EmployeeQuizPreset>(COLLECTIONS.presets)
        .find({ userId: user.id })
        .sort({ createdAt: -1 })
        .toArray(),
      db
        .collection<TopicWriteSubmission>(COLLECTIONS.topicWrites)
        .find(user.role === "admin" ? {} : { userId: user.id })
        .sort({ submittedAt: -1 })
        .limit(100)
        .toArray(),
      user.role === "admin"
        ? db.collection<DbUserDocument>(COLLECTIONS.users).find({}).toArray()
        : Promise.resolve([]),
    ]);

    const clean = <T extends object>(arr: T[]) =>
      arr.map((d) => stripMongoId(d as Record<string, unknown>));

    return NextResponse.json({
      user,
      settings: settingsDoc?.value
        ? { ...DEFAULT_SETTINGS, ...settingsDoc.value }
        : DEFAULT_SETTINGS,
      topics: clean(topicDocs),
      mcqs: clean(mcqDocs),
      writingPrompts: clean(promptDocs),
      surveys: clean(surveyDocs),
      surveyResponses: clean(responseDocs),
      attempts: clean(attemptDocs),
      presets: clean(presetDocs),
      topicWrites: clean(writeDocs),
      users: userDocs.map(sanitizeUser),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
