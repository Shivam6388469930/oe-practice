import { NextRequest, NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import {
  DbUserDocument,
  handleApiError,
  hashPassword,
  sanitizeUser,
  setSessionCookie,
} from "@/lib/server-auth";
import { OeTopic, UserRole } from "@/lib/oe-types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      employeeId?: string;
      department?: string;
      role?: UserRole;
      password?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const employeeId = body.employeeId?.trim().toUpperCase() ?? "";
    const department = body.department?.trim() || "Operations";
    const role: UserRole = body.role === "admin" ? "admin" : "user";
    const password = body.password ?? "";

    if (!name || !email || !employeeId || password.length < 4) {
      return NextResponse.json(
        {
          error:
            "Name, Email, Employee/Admin ID, and Password (min 4 chars) are required.",
        },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existing = await db.collection<DbUserDocument>(COLLECTIONS.users).findOne({
      $or: [{ email }, { employeeId }],
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this Email or Employee ID already exists." },
        { status: 409 }
      );
    }

    let assignedTopicIds: string[] | undefined;
    if (role === "user") {
      const topics = await db
        .collection<OeTopic>(COLLECTIONS.topics)
        .find({}, { projection: { id: 1 } })
        .toArray();
      assignedTopicIds = topics.map((t) => t.id);
    }

    const newUserDoc: DbUserDocument = {
      id: `usr-${Date.now()}`,
      name,
      email,
      employeeId,
      department,
      role,
      passwordHash: hashPassword(password),
      assignedTopicIds,
      createdAt: new Date().toISOString(),
    };

    await db.collection<DbUserDocument>(COLLECTIONS.users).insertOne(newUserDoc);
    const safeUser = sanitizeUser(newUserDoc);
    await setSessionCookie(safeUser);

    return NextResponse.json({ user: safeUser }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
