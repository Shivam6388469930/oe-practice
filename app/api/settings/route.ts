import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { DEFAULT_SETTINGS } from "@/lib/oe-sampling";
import { PlatformSettings } from "@/lib/oe-types";
import { getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const db = await getDb();
    const doc = await db
      .collection<{ key: string; value: PlatformSettings }>(COLLECTIONS.settings)
      .findOne({ key: "global" });
    return NextResponse.json({
      settings: doc?.value
        ? { ...DEFAULT_SETTINGS, ...doc.value }
        : DEFAULT_SETTINGS,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const body = (await req.json()) as PlatformSettings;
    const db = await getDb();
    await db
      .collection<{ key: string; value: PlatformSettings }>(COLLECTIONS.settings)
      .updateOne(
        { key: "global" },
        { $set: { key: "global", value: body } },
        { upsert: true }
      );
    return NextResponse.json({ settings: body });
  } catch (err) {
    return handleApiError(err);
  }
}
