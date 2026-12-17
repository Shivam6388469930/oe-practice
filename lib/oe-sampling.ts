import {
  CompetencyArea,
  McqQuestion,
  PlatformSettings,
  QuestionSetChoice,
  QuestionSetId,
  SampledMcqQuestion,
  WritingPrompt,
} from "./oe-types";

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

export const SET_METADATA: Record<
  QuestionSetId,
  { id: QuestionSetId; name: string; subtitle: string; focus: string }
> = {
  "set-1": {
    id: "set-1",
    name: "Set A — Foundations & Observation Writing",
    subtitle: "Core OE clarity, measurable baselines & defect logging",
    focus: "Problem Statements, Baseline Metrics & Objective Observation",
  },
  "set-2": {
    id: "set-2",
    name: "Set B — Root Cause & Process Escalations",
    subtitle: "5-Why depth, systemic gaps & non-blaming language",
    focus: "Causal Reasoning, Containment vs. Corrective Actions",
  },
  "set-3": {
    id: "set-3",
    name: "Set C — Audit CAPA & Continuous Improvement",
    subtitle: "Verification methods, SLA impact & Kaizen articulation",
    focus: "Preventive Controls, Ownership & Audit-Ready OE Writing",
  },
};

export const ALL_COMPETENCIES: CompetencyArea[] = [
  "Problem Clarity",
  "Root Cause & 5-Why",
  "Metrics & Impact",
  "Actionable CAPA",
  "Objective Tone",
];

/**
 * Fisher-Yates shuffle returning a new array without mutating input.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

/**
 * Picks the next question set in rotation so re-attempts avoid repeating the same set.
 */
export function pickNextRotatedSet(
  lastSetId?: QuestionSetId | "mixed"
): QuestionSetId {
  if (lastSetId === "set-1") return "set-2";
  if (lastSetId === "set-2") return "set-3";
  if (lastSetId === "set-3") return "set-1";
  return "set-1";
}

/**
 * Samples MCQs fetched from MongoDB Atlas across competencies, shuffles question order,
 * and shuffles each question's option sequence (A/B/C/D).
 */
export function sampleMcqQuestions(params: {
  allQuestions: McqQuestion[];
  setChoice: QuestionSetChoice;
  count: number;
  topicIds?: string[];
  lastSetId?: QuestionSetId | "mixed";
  excludeIds?: string[];
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
}): { resolvedSetId: QuestionSetId | "mixed"; questions: SampledMcqQuestion[] } {
  const {
    allQuestions,
    setChoice,
    count,
    topicIds,
    lastSetId,
    excludeIds = [],
    shuffleQuestions = true,
    shuffleOptions = true,
  } = params;

  const resolvedSetId: QuestionSetId | "mixed" =
    setChoice === "auto" ? pickNextRotatedSet(lastSetId) : setChoice;

  const setFiltered =
    resolvedSetId === "mixed"
      ? [...allQuestions]
      : allQuestions.filter((q) => q.setId === resolvedSetId);

  const topicFiltered =
    topicIds && topicIds.length > 0
      ? setFiltered.filter((q) => topicIds.includes(q.topicId))
      : setFiltered;

  const pool =
    topicFiltered.length > 0
      ? topicFiltered
      : topicIds && topicIds.length > 0
      ? allQuestions.filter((q) => topicIds.includes(q.topicId))
      : setFiltered;

  const unseen = pool.filter((q) => !excludeIds.includes(q.id));
  const seen = pool.filter((q) => excludeIds.includes(q.id));

  const orderedPool = shuffleQuestions
    ? [...shuffleArray(unseen), ...shuffleArray(seen)]
    : [...unseen, ...seen];

  const selected: McqQuestion[] = [];
  const usedIds = new Set<string>();

  if (count < orderedPool.length) {
    for (const comp of ALL_COMPETENCIES) {
      if (selected.length >= count) break;
      const match = orderedPool.find(
        (q) => q.competency === comp && !usedIds.has(q.id)
      );
      if (match) {
        selected.push(match);
        usedIds.add(match.id);
      }
    }
  }

  for (const q of orderedPool) {
    if (selected.length >= count) break;
    if (!usedIds.has(q.id)) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  const finalOrder = shuffleQuestions ? shuffleArray(selected) : selected;

  const sampled: SampledMcqQuestion[] = finalOrder.map((q) => {
    const shuffledOptions = shuffleOptions
      ? shuffleArray(q.options)
      : [...q.options];
    return {
      ...q,
      shuffledOptions,
      optionLabels: shuffledOptions.map(
        (_, idx) => OPTION_LETTERS[idx] ?? String(idx + 1)
      ),
    };
  });

  return { resolvedSetId, questions: sampled };
}

/**
 * Samples writing prompts fetched from MongoDB Atlas matching the resolved set/topics.
 */
export function sampleWritingPrompts(params: {
  allPrompts: WritingPrompt[];
  resolvedSetId: QuestionSetId | "mixed";
  count: number;
  topicIds?: string[];
  excludeIds?: string[];
}): WritingPrompt[] {
  const { allPrompts, resolvedSetId, count, topicIds, excludeIds = [] } = params;
  const setFiltered =
    resolvedSetId === "mixed"
      ? [...allPrompts]
      : allPrompts.filter((p) => p.setId === resolvedSetId);

  const topicFiltered =
    topicIds && topicIds.length > 0
      ? setFiltered.filter((p) => topicIds.includes(p.topicId))
      : setFiltered;

  const pool =
    topicFiltered.length > 0
      ? topicFiltered
      : topicIds && topicIds.length > 0
      ? allPrompts.filter((p) => topicIds.includes(p.topicId))
      : setFiltered;

  const unseen = shuffleArray(pool.filter((p) => !excludeIds.includes(p.id)));
  const seen = shuffleArray(pool.filter((p) => excludeIds.includes(p.id)));
  return [...unseen, ...seen].slice(0, count);
}
