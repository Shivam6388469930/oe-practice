import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { McqQuestion } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const topicId = req.nextUrl.searchParams.get("topicId");
    const setId = req.nextUrl.searchParams.get("setId");
    const filter: Record<string, string> = {};
    if (topicId && topicId !== "all") filter.topicId = topicId;
    if (setId && setId !== "mixed") filter.setId = setId;

    const db = await getDb();
    const docs = await db
      .collection<McqQuestion>(COLLECTIONS.questions)
      .find(filter)
      .toArray();
    return NextResponse.json({
      mcqs: docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>)),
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

    const body = (await req.json()) as McqQuestion | { questions: McqQuestion[] };
    const incoming = Array.isArray((body as { questions?: McqQuestion[] }).questions)
      ? (body as { questions: McqQuestion[] }).questions
      : [body as McqQuestion];

    const normalized: McqQuestion[] = incoming
      .filter(
        (q) =>
          q &&
          typeof q.prompt === "string" &&
          q.prompt.trim().length > 0 &&
          Array.isArray(q.options) &&
          q.options.length >= 2
      )
      .map((q, idx) => ({
        id: q.id || `adm-q-${Date.now()}-${idx}`,
        topicId: q.topicId || "topic-clarity",
        setId:
          q.setId === "set-1" || q.setId === "set-2" || q.setId === "set-3"
            ? q.setId
            : "set-1",
        competency: q.competency || "Problem Clarity",
        difficulty: q.difficulty || "Applied",
        scenario: q.scenario?.trim() || "Workplace OE scenario",
        prompt: q.prompt.trim(),
        options: q.options,
        explanation:
          q.explanation?.trim() ||
          "Follows standard Operational Excellence writing principles.",
        isCustom: true,
        createdBy: user.name,
      }));

    if (normalized.length === 0) {
      return NextResponse.json(
        { error: "Provide at least one valid question with 2+ options." },
        { status: 400 }
      );
    }

    const db = await getDb();
    await Promise.all(
      normalized.map((q) =>
        db
          .collection<McqQuestion>(COLLECTIONS.questions)
          .updateOne({ id: q.id }, { $set: q }, { upsert: true })
      )
    );

    return NextResponse.json(
      { inserted: normalized.length, questions: normalized },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
