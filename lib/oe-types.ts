export type UserRole = "admin" | "user";

export type QuestionSetId = "set-1" | "set-2" | "set-3";

export type QuestionSetChoice = QuestionSetId | "mixed" | "auto";

export type CompetencyArea =
  | "Problem Clarity"
  | "Root Cause & 5-Why"
  | "Metrics & Impact"
  | "Actionable CAPA"
  | "Objective Tone";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  role: UserRole;
  assignedTopicIds?: string[];
  createdAt: string;
}

export interface OeTopic {
  id: string;
  name: string;
  description: string;
  competency: CompetencyArea;
  createdBy: string;
  createdAt: string;
}

export interface McqOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface McqQuestion {
  id: string;
  topicId: string;
  setId: QuestionSetId;
  competency: CompetencyArea;
  difficulty: "Core" | "Applied" | "Advanced";
  scenario: string;
  prompt: string;
  options: McqOption[];
  explanation: string;
  isSeeded?: boolean;
  isCustom?: boolean;
  createdBy?: string;
}

export interface SampledMcqQuestion extends McqQuestion {
  shuffledOptions: McqOption[];
  optionLabels: string[];
}

export interface WritingPrompt {
  id: string;
  topicId: string;
  setId: QuestionSetId;
  title: string;
  competency: CompetencyArea;
  context: string;
  weakDraft: string;
  requirements: string[];
  keywordsHint: string[];
  modelAnswer: string;
  isSeeded?: boolean;
  createdBy?: string;
}

export interface CriterionResult {
  key:
    | "specificity"
    | "metrics"
    | "rootCause"
    | "actionability"
    | "objectivity";
  label: string;
  score: number;
  maxScore: number;
  passed: boolean;
  feedback: string;
}

export interface WritingEvaluation {
  totalScore: number;
  passed: boolean;
  wordCount: number;
  criteria: CriterionResult[];
  strengths: string[];
  improvements: string[];
  gradeLabel: "Exemplary" | "Strong" | "Needs Refinement" | "Incomplete";
}

export interface McqAnswerReview {
  questionId: string;
  topicId: string;
  prompt: string;
  competency: CompetencyArea;
  selectedOptionId: string | null;
  selectedOptionText: string | null;
  correctOptionId: string;
  correctOptionText: string;
  isCorrect: boolean;
  feedback: string;
  explanation: string;
}

export interface WritingSubmissionReview {
  promptId: string;
  topicId: string;
  title: string;
  responseText: string;
  evaluation: WritingEvaluation;
}

export interface LiveSurveyQuestion {
  id: string;
  question: string;
  surveyType: "pulse" | "rating" | "open";
  options?: string[];
  topicId?: string;
  active: boolean;
  embedInQuiz: boolean;
  createdBy: string;
  createdAt: string;
}

export interface LiveSurveyResponse {
  id: string;
  surveyId: string;
  userId: string;
  userName: string;
  employeeId: string;
  answer: string;
  rating?: number;
  submittedAt: string;
}

export interface TopicWriteSubmission {
  id: string;
  userId: string;
  employeeId: string;
  userName: string;
  topicId: string;
  topicName: string;
  promptId?: string;
  promptTitle: string;
  customScenario?: string;
  responseText: string;
  evaluation: WritingEvaluation;
  submittedAt: string;
}

export interface EmployeeQuizPreset {
  id: string;
  userId: string;
  name: string;
  topicIds: string[];
  setChoice: QuestionSetChoice;
  questionCount: number;
  includeWriting: boolean;
  includeLiveSurvey: boolean;
  shuffleOptions: boolean;
  createdAt: string;
}

export interface AttemptRecord {
  attemptId: string;
  userId: string;
  employeeName: string;
  employeeId: string;
  department: string;
  quizTitle: string;
  setId: QuestionSetId | "mixed";
  setLabel: string;
  topicIds: string[];
  attemptNumber: number;
  mcqCorrect: number;
  mcqTotal: number;
  mcqPercent: number;
  writingScore: number;
  finalScore: number;
  passingScore: number;
  passed: boolean;
  completedAt: string;
  durationSeconds: number;
  mcqReviews: McqAnswerReview[];
  writingReviews: WritingSubmissionReview[];
  surveySubmittedCount: number;
  competencyBreakdown: Record<CompetencyArea, { correct: number; total: number }>;
}

export interface PlatformSettings {
  organizationName: string;
  programTitle: string;
  passingScore: number;
  questionsPerQuiz: number;
  writingTasksPerQuiz: number;
  timeLimitMinutes: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  allowLiveHintsInPractice: boolean;
}

export interface BootstrapPayload {
  user: AppUser;
  settings: PlatformSettings;
  topics: OeTopic[];
  mcqs: McqQuestion[];
  writingPrompts: WritingPrompt[];
  surveys: LiveSurveyQuestion[];
  surveyResponses: LiveSurveyResponse[];
  attempts: AttemptRecord[];
  presets: EmployeeQuizPreset[];
  topicWrites: TopicWriteSubmission[];
  users: AppUser[];
}
