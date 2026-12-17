import { NextResponse } from "next/server";
import { COLLECTIONS, getDb, isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error:
          "MONGODB_URI is not configured in .env.local. Set your MongoDB Atlas connection string.",
      },
      { status: 503 }
    );
  }

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    const [usersCount, topicsCount, questionsCount, surveysCount] =
      await Promise.all([
        db.collection(COLLECTIONS.users).countDocuments(),
        db.collection(COLLECTIONS.topics).countDocuments(),
        db.collection(COLLECTIONS.questions).countDocuments(),
        db.collection(COLLECTIONS.surveys).countDocuments(),
      ]);
    return NextResponse.json({
      ok: true,
      configured: true,
      counts: {
        users: usersCount,
        topics: topicsCount,
        questions: questionsCount,
        surveys: surveysCount,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        error: err instanceof Error ? err.message : "Failed to ping MongoDB Atlas",
      },
      { status: 503 }
    );
  }
}
