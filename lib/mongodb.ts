import fs from "node:fs";
import path from "node:path";
import { Db, MongoClient, ServerApiVersion } from "mongodb";

export class MongoConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MongoConfigError";
  }
}

export const COLLECTIONS = {
  users: "users",
  settings: "settings",
  topics: "topics",
  questions: "questions",
  writingPrompts: "writing_prompts",
  surveys: "surveys",
  surveyResponses: "survey_responses",
  attempts: "attempts",
  presets: "quiz_presets",
  topicWrites: "topic_writes",
} as const;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoIndexesReady: boolean | undefined;
}

function readLocalEnvOverride(key: string): string | null {
  try {
    const envPath = path.resolve(process.cwd(), ".env.local");
    if (!fs.existsSync(envPath)) return null;
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      if (trimmed.slice(0, eq).trim() === key) {
        return trimmed.slice(eq + 1).trim();
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function getMongoUri(): string | null {
  const uri = (
    readLocalEnvOverride("MONGODB_URI") ||
    process.env.MONGODB_URI ||
    ""
  ).trim();
  if (!uri) return null;
  if (
    uri.includes("<username>") ||
    uri.includes("<password>") ||
    uri.includes("<cluster>")
  ) {
    return null;
  }
  return uri;
}

export function getMongoDbName(): string {
  return (
    readLocalEnvOverride("MONGODB_DB") ||
    process.env.MONGODB_DB ||
    "oe_training"
  ).trim();
}

export function isMongoConfigured(): boolean {
  return getMongoUri() !== null;
}

async function getClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new MongoConfigError(
      "MONGODB_URI is not configured. Add your MongoDB Atlas connection string to .env.local."
    );
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalThis._mongoClientPromise = client.connect().catch((err) => {
      globalThis._mongoClientPromise = undefined;
      throw err;
    });
  }

  return globalThis._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  const dbName = getMongoDbName();
  const db = client.db(dbName);

  if (!globalThis._mongoIndexesReady) {
    globalThis._mongoIndexesReady = true;
    await Promise.all([
      db.collection(COLLECTIONS.users).createIndex({ email: 1 }, { unique: true }),
      db
        .collection(COLLECTIONS.users)
        .createIndex({ employeeId: 1 }, { unique: true }),
      db.collection(COLLECTIONS.topics).createIndex({ id: 1 }, { unique: true }),
      db
        .collection(COLLECTIONS.questions)
        .createIndex({ id: 1 }, { unique: true }),
      db
        .collection(COLLECTIONS.questions)
        .createIndex({ setId: 1, topicId: 1 }),
      db
        .collection(COLLECTIONS.writingPrompts)
        .createIndex({ id: 1 }, { unique: true }),
      db
        .collection(COLLECTIONS.surveys)
        .createIndex({ id: 1 }, { unique: true }),
      db
        .collection(COLLECTIONS.surveyResponses)
        .createIndex({ surveyId: 1, userId: 1 }),
      db
        .collection(COLLECTIONS.attempts)
        .createIndex({ userId: 1, completedAt: -1 }),
      db
        .collection(COLLECTIONS.presets)
        .createIndex({ userId: 1, createdAt: -1 }),
      db
        .collection(COLLECTIONS.topicWrites)
        .createIndex({ userId: 1, submittedAt: -1 }),
    ]).catch(() => {
      globalThis._mongoIndexesReady = false;
    });
  }

  return db;
}

export function stripMongoId<T extends Record<string, unknown>>(
  doc: T
): Omit<T, "_id"> {
  const { _id, ...rest } = doc;
  void _id;
  return rest;
}
