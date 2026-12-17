import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb, stripMongoId } from "@/lib/mongodb";
import { WritingPrompt } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const db = await getDb();
    const docs = await db
      .collection<WritingPrompt>(COLLECTIONS.writingPrompts)
      .find({})
      .toArray();
    return NextResponse.json({
      writingPrompts: docs.map((d) =>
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
    const body = (await req.json()) as Partial<WritingPrompt>;
    if (!body.title?.trim() || !body.context?.trim() || !body.weakDraft?.trim()) {
      return NextResponse.json(
        { error: "Title, verified context, and weak draft are required." },
        { status: 400 }
      );
    }

    const prompt: WritingPrompt = {
      id: body.id || `wp-${Date.now()}`,
      topicId: body.topicId || "topic-clarity",
      setId: body.setId || "set-1",
      title: body.title.trim(),
      competency: body.competency || "Problem Clarity",
      context: body.context.trim(),
      weakDraft: body.weakDraft.trim(),
      requirements: body.requirements ?? [
        "State process/location and timeframe",
        "Include quantified metrics vs. baseline/target",
        "Identify objective root cause without blame",
        "Specify owner, due date, and verification",
      ],
      keywordsHint: body.keywordsHint ?? [],
      modelAnswer:
        body.modelAnswer?.trim() ||
        "Include quantified actual vs. target, systemic cause, owner, deadline, and verification.",
      createdBy: user.name,
    };

    const db = await getDb();
    await db
      .collection<WritingPrompt>(COLLECTIONS.writingPrompts)
      .insertOne(prompt);
    return NextResponse.json({ writingPrompt: prompt }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
