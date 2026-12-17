import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser, handleApiError } from "@/lib/server-auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
