import {
  BUILTIN_MCQ_QUESTIONS,
  BUILTIN_WRITING_PROMPTS,
  DEFAULT_TOPICS,
  SEED_LIVE_SURVEYS,
} from "./oe-question-bank";
import {
  AppUser,
  AttemptRecord,
  EmployeeQuizPreset,
  LiveSurveyQuestion,
  LiveSurveyResponse,
  McqQuestion,
  OeTopic,
  PlatformSettings,
  TopicWriteSubmission,
  UserRole,
  WritingPrompt,
} from "./oe-types";

const KEYS = {
  users: "oe_platform_users_v2",
  sessionUserId: "oe_platform_session_v2",
  settings: "oe_platform_settings_v2",
  topics: "oe_platform_topics_v2",
  mcqs: "oe_platform_mcqs_v2",
  writingPrompts: "oe_platform_writing_prompts_v2",
  surveys: "oe_platform_surveys_v2",
  surveyResponses: "oe_platform_survey_responses_v2",
  attempts: "oe_platform_attempts_v2",
  presets: "oe_platform_presets_v2",
  topicWrites: "oe_platform_topic_writes_v2",
} as const;

export const DEFAULT_SETTINGS: PlatformSettings = {
  organizationName: "Operational Excellence Academy",
  programTitle: "OE Writing Practice & Training Hub",
  passingScore: 75,
  questionsPerQuiz: 8,
  writingTasksPerQuiz: 1,
  timeLimitMinutes: 20,
  shuffleQuestions: true,
  shuffleOptions: true,
  allowLiveHintsInPractice: true,
};

export const SEEDED_USERS: AppUser[] = [
  {
    id: "usr-admin-1",
    name: "R. Sharma (Admin)",
    email: "admin@oe.local",
    employeeId: "ADM-001",
    department: "Operational Excellence",
    role: "admin",
    password: "admin123",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "usr-emp-1",
    name: "Priya Deshmukh",
    email: "emp@oe.local",
    employeeId: "EMP-104",
    department: "Production Quality",
    role: "user",
    password: "emp123",
    assignedTopicIds: ["topic-clarity", "topic-root-cause", "topic-capa"],
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

// ==================== AUTH & USERS ====================
export function loadUsers(): AppUser[] {
  const existing = readJson<AppUser[] | null>(KEYS.users, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  writeJson(KEYS.users, SEEDED_USERS);
  return SEEDED_USERS;
}

export function saveUsers(users: AppUser[]): void {
  writeJson(KEYS.users, users);
}

export function loadSessionUser(): AppUser | null {
  if (typeof window === "undefined") return null;
  const userId = window.localStorage.getItem(KEYS.sessionUserId);
  if (!userId) return null;
  const users = loadUsers();
  return users.find((u) => u.id === userId) ?? null;
}

export function saveSessionUser(userId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (userId) window.localStorage.setItem(KEYS.sessionUserId, userId);
    else window.localStorage.removeItem(KEYS.sessionUserId);
  } catch {
    // ignore
  }
}

export function authenticateUser(
  identifier: string,
  password: string
): { user?: AppUser; error?: string } {
  const cleanId = identifier.trim().toLowerCase();
  const users = loadUsers();
  const found = users.find(
    (u) =>
      u.email.toLowerCase() === cleanId ||
      u.employeeId.toLowerCase() === cleanId
  );
  if (!found) {
    return { error: "Account not found. Please check your Email / Employee ID or register." };
  }
  if (found.password !== password) {
    return { error: "Incorrect password. Please try again." };
  }
  saveSessionUser(found.id);
  return { user: found };
}

export function registerUser(input: {
  name: string;
  email: string;
  employeeId: string;
  department: string;
  role: UserRole;
  password: string;
}): { user?: AppUser; users?: AppUser[]; error?: string } {
  const users = loadUsers();
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanEmpId = input.employeeId.trim().toUpperCase();

  if (
    users.some(
      (u) =>
        u.email.toLowerCase() === cleanEmail ||
        u.employeeId.toUpperCase() === cleanEmpId
    )
  ) {
    return {
      error: "An account with this Email or Employee ID already exists.",
    };
  }

  const newUser: AppUser = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: cleanEmail,
    employeeId: cleanEmpId,
    department: input.department.trim() || "Operations",
    role: input.role,
    password: input.password,
    assignedTopicIds:
      input.role === "user"
        ? DEFAULT_TOPICS.map((t) => t.id)
        : undefined,
    createdAt: new Date().toISOString(),
  };

  const updated = [newUser, ...users];
  saveUsers(updated);
  saveSessionUser(newUser.id);
  return { user: newUser, users: updated };
}

// ==================== SETTINGS ====================
export function loadSettings(): PlatformSettings {
  const saved = readJson<Partial<PlatformSettings>>(KEYS.settings, {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(settings: PlatformSettings): void {
  writeJson(KEYS.settings, settings);
}

// ==================== TOPICS ====================
export function loadTopics(): OeTopic[] {
  const existing = readJson<OeTopic[] | null>(KEYS.topics, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  writeJson(KEYS.topics, DEFAULT_TOPICS);
  return DEFAULT_TOPICS;
}

export function saveTopics(topics: OeTopic[]): void {
  writeJson(KEYS.topics, topics);
}

// ==================== MCQS & WRITING PROMPTS ====================
export function loadMcqs(): McqQuestion[] {
  const existing = readJson<McqQuestion[] | null>(KEYS.mcqs, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  writeJson(KEYS.mcqs, BUILTIN_MCQ_QUESTIONS);
  return BUILTIN_MCQ_QUESTIONS;
}

export function saveMcqs(mcqs: McqQuestion[]): void {
  writeJson(KEYS.mcqs, mcqs);
}

export function loadWritingPrompts(): WritingPrompt[] {
  const existing = readJson<WritingPrompt[] | null>(KEYS.writingPrompts, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  writeJson(KEYS.writingPrompts, BUILTIN_WRITING_PROMPTS);
  return BUILTIN_WRITING_PROMPTS;
}

export function saveWritingPrompts(prompts: WritingPrompt[]): void {
  writeJson(KEYS.writingPrompts, prompts);
}

// ==================== LIVE SURVEYS ====================
export function loadSurveys(): LiveSurveyQuestion[] {
  const existing = readJson<LiveSurveyQuestion[] | null>(KEYS.surveys, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  writeJson(KEYS.surveys, SEED_LIVE_SURVEYS);
  return SEED_LIVE_SURVEYS;
}

export function saveSurveys(surveys: LiveSurveyQuestion[]): void {
  writeJson(KEYS.surveys, surveys);
}

export function loadSurveyResponses(): LiveSurveyResponse[] {
  const existing = readJson<LiveSurveyResponse[] | null>(
    KEYS.surveyResponses,
    null
  );
  if (existing && Array.isArray(existing)) return existing;
  // Seed initial live survey votes so live charts show real-time baseline immediately
  const initialResponses: LiveSurveyResponse[] = [
    {
      id: "sr-seed-1",
      surveyId: "survey-confidence-5why",
      userId: "usr-emp-1",
      userName: "Priya Deshmukh",
      employeeId: "EMP-104",
      answer: "4 / 5",
      rating: 4,
      submittedAt: "2026-12-10T09:15:00.000Z",
    },
    {
      id: "sr-seed-2",
      surveyId: "survey-hardest-topic",
      userId: "usr-emp-1",
      userName: "Priya Deshmukh",
      employeeId: "EMP-104",
      answer: "Tracing 5-Why past human error",
      submittedAt: "2026-12-10T09:16:00.000Z",
    },
  ];
  writeJson(KEYS.surveyResponses, initialResponses);
  return initialResponses;
}

export function saveSurveyResponses(responses: LiveSurveyResponse[]): void {
  writeJson(KEYS.surveyResponses, responses);
}

// ==================== EMPLOYEE QUIZZES, ATTEMPTS & TOPIC WRITES ====================
export function loadAttempts(): AttemptRecord[] {
  const existing = readJson<AttemptRecord[]>(KEYS.attempts, []);
  return Array.isArray(existing) ? existing : [];
}

export function saveAttempts(attempts: AttemptRecord[]): void {
  writeJson(KEYS.attempts, attempts.slice(0, 100));
}

export function loadPresets(): EmployeeQuizPreset[] {
  const existing = readJson<EmployeeQuizPreset[]>(KEYS.presets, []);
  return Array.isArray(existing) ? existing : [];
}

export function savePresets(presets: EmployeeQuizPreset[]): void {
  writeJson(KEYS.presets, presets);
}

export function loadTopicWrites(): TopicWriteSubmission[] {
  const existing = readJson<TopicWriteSubmission[]>(KEYS.topicWrites, []);
  return Array.isArray(existing) ? existing : [];
}

export function saveTopicWrites(writes: TopicWriteSubmission[]): void {
  writeJson(KEYS.topicWrites, writes.slice(0, 100));
}

// ==================== ADMIN SEED ENGINE ====================
export function adminSeedTrainingData(mode: "merge" | "reset"): {
  topics: OeTopic[];
  mcqs: McqQuestion[];
  writingPrompts: WritingPrompt[];
  surveys: LiveSurveyQuestion[];
} {
  if (mode === "reset") {
    saveTopics(DEFAULT_TOPICS);
    saveMcqs(BUILTIN_MCQ_QUESTIONS);
    saveWritingPrompts(BUILTIN_WRITING_PROMPTS);
    saveSurveys(SEED_LIVE_SURVEYS);
    return {
      topics: DEFAULT_TOPICS,
      mcqs: BUILTIN_MCQ_QUESTIONS,
      writingPrompts: BUILTIN_WRITING_PROMPTS,
      surveys: SEED_LIVE_SURVEYS,
    };
  }

  const mergeById = <T extends { id: string }>(current: T[], seed: T[]): T[] => {
    const existingIds = new Set(current.map((item) => item.id));
    const additions = seed.filter((item) => !existingIds.has(item.id));
    return [...current, ...additions];
  };

  const topics = mergeById(loadTopics(), DEFAULT_TOPICS);
  const mcqs = mergeById(loadMcqs(), BUILTIN_MCQ_QUESTIONS);
  const writingPrompts = mergeById(loadWritingPrompts(), BUILTIN_WRITING_PROMPTS);
  const surveys = mergeById(loadSurveys(), SEED_LIVE_SURVEYS);

  saveTopics(topics);
  saveMcqs(mcqs);
  saveWritingPrompts(writingPrompts);
  saveSurveys(surveys);

  return { topics, mcqs, writingPrompts, surveys };
}
