"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_COMPETENCIES,
  SET_METADATA,
  pickNextRotatedSet,
  sampleMcqQuestions,
  sampleWritingPrompts,
} from "@/lib/oe-question-bank";
import { evaluateOeWriting } from "@/lib/oe-evaluator";
import {
  AppUser,
  AttemptRecord,
  CompetencyArea,
  EmployeeQuizPreset,
  LiveSurveyQuestion,
  LiveSurveyResponse,
  McqAnswerReview,
  McqQuestion,
  OeTopic,
  PlatformSettings,
  QuestionSetChoice,
  QuestionSetId,
  SampledMcqQuestion,
  WritingPrompt,
  WritingSubmissionReview,
} from "@/lib/oe-types";
import {
  CheckCircleIcon,
  ClockIcon,
  LayersIcon,
  ShuffleIcon,
  XCircleIcon,
} from "./Icons";
import { LiveSurveyCard } from "./LiveSurveyWidget";

interface EmployeeQuizManagerProps {
  currentUser: AppUser;
  topics: OeTopic[];
  allMcqs: McqQuestion[];
  writingPrompts: WritingPrompt[];
  surveys: LiveSurveyQuestion[];
  surveyResponses: LiveSurveyResponse[];
  settings: PlatformSettings;
  attempts: AttemptRecord[];
  presets: EmployeeQuizPreset[];
  onRecordAttempt: (attempt: AttemptRecord) => void;
  onDeleteAttempt: (attemptId: string) => void;
  onSavePreset: (preset: EmployeeQuizPreset) => void;
  onDeletePreset: (presetId: string) => void;
  onSubmitSurveyResponse: (resp: LiveSurveyResponse) => void;
}

type QuizStage = "manager" | "active" | "result";

export default function EmployeeQuizManager({
  currentUser,
  topics,
  allMcqs,
  writingPrompts,
  surveys,
  surveyResponses,
  settings,
  attempts,
  presets,
  onRecordAttempt,
  onDeleteAttempt,
  onSavePreset,
  onDeletePreset,
  onSubmitSurveyResponse,
}: EmployeeQuizManagerProps) {
  const [stage, setStage] = useState<QuizStage>("manager");

  // Builder / Quiz Config State
  const [quizTitle, setQuizTitle] = useState<string>("My OE Training Quiz");
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [setChoice, setSetChoice] = useState<QuestionSetChoice>("auto");
  const [questionCount, setQuestionCount] = useState<number>(
    settings.questionsPerQuiz
  );
  const [includeWriting, setIncludeWriting] = useState<boolean>(
    settings.writingTasksPerQuiz > 0
  );
  const [includeSurvey, setIncludeSurvey] = useState<boolean>(true);
  const [shuffleOptions, setShuffleOptions] = useState<boolean>(
    settings.shuffleOptions
  );

  // Active Quiz Session
  const [activeTitle, setActiveTitle] = useState<string>("My OE Training Quiz");
  const [activeSetId, setActiveSetId] = useState<QuestionSetId | "mixed">("set-1");
  const [activeTopicIds, setActiveTopicIds] = useState<string[]>([]);
  const [examMcqs, setExamMcqs] = useState<SampledMcqQuestion[]>([]);
  const [examWritingPrompts, setExamWritingPrompts] = useState<WritingPrompt[]>(
    []
  );
  const [examSurveys, setExamSurveys] = useState<LiveSurveyQuestion[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [writingDrafts, setWritingDrafts] = useState<Record<string, string>>({});
  const [currentMcqIdx, setCurrentMcqIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    settings.timeLimitMinutes * 60
  );
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [latestResult, setLatestResult] = useState<AttemptRecord | null>(null);
  const deadlineRef = useRef<number>(0);

  const userAttempts = useMemo(
    () => attempts.filter((a) => a.userId === currentUser.id),
    [attempts, currentUser.id]
  );

  const userPresets = useMemo(
    () => presets.filter((p) => p.userId === currentUser.id),
    [presets, currentUser.id]
  );

  const lastAttempt = userAttempts[0];
  const recommendedNextSet = pickNextRotatedSet(lastAttempt?.setId);

  const toggleTopicSelection = (topicId: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  };

  const handleSavePreset = () => {
    const preset: EmployeeQuizPreset = {
      id: `preset-${Date.now()}`,
      userId: currentUser.id,
      name: quizTitle.trim() || `Custom Quiz (${userPresets.length + 1})`,
      topicIds: selectedTopicIds,
      setChoice,
      questionCount,
      includeWriting,
      includeLiveSurvey: includeSurvey,
      shuffleOptions,
      createdAt: new Date().toISOString(),
    };
    onSavePreset(preset);
  };

  const launchQuiz = useCallback(
    (config?: {
      title?: string;
      topicIds?: string[];
      setChoice?: QuestionSetChoice;
      questionCount?: number;
      includeWriting?: boolean;
      includeSurvey?: boolean;
      shuffleOptions?: boolean;
    }) => {
      const cfgTitle = config?.title ?? (quizTitle.trim() || "OE Training Quiz");
      const cfgTopics = config?.topicIds ?? selectedTopicIds;
      const cfgSet = config?.setChoice ?? setChoice;
      const cfgCount = config?.questionCount ?? questionCount;
      const cfgWriting = config?.includeWriting ?? includeWriting;
      const cfgSurvey = config?.includeSurvey ?? includeSurvey;
      const cfgShuffleOpts = config?.shuffleOptions ?? shuffleOptions;

      const excludeIds = lastAttempt
        ? lastAttempt.mcqReviews.map((r) => r.questionId)
        : [];

      const { resolvedSetId, questions } = sampleMcqQuestions({
        allQuestions: allMcqs,
        setChoice: cfgSet,
        count: cfgCount,
        topicIds: cfgTopics.length > 0 ? cfgTopics : undefined,
        lastSetId: lastAttempt?.setId,
        excludeIds,
        shuffleQuestions: settings.shuffleQuestions,
        shuffleOptions: cfgShuffleOpts,
      });

      const wExclude = lastAttempt
        ? lastAttempt.writingReviews.map((w) => w.promptId)
        : [];
      const wTasks = cfgWriting
        ? sampleWritingPrompts({
            allPrompts: writingPrompts,
            resolvedSetId,
            count: Math.max(1, settings.writingTasksPerQuiz),
            topicIds: cfgTopics.length > 0 ? cfgTopics : undefined,
            excludeIds: wExclude,
          })
        : [];

      const activeEmbeddedSurveys = cfgSurvey
        ? surveys.filter((s) => s.active && s.embedInQuiz)
        : [];

      const now = Date.now();
      deadlineRef.current = now + settings.timeLimitMinutes * 60 * 1000;

      setActiveTitle(cfgTitle);
      setActiveSetId(resolvedSetId);
      setActiveTopicIds(cfgTopics);
      setExamMcqs(questions);
      setExamWritingPrompts(wTasks);
      setExamSurveys(activeEmbeddedSurveys);
      setMcqAnswers({});
      setWritingDrafts({});
      setCurrentMcqIdx(0);
      setSecondsLeft(settings.timeLimitMinutes * 60);
      setStartedAtMs(now);
      setStage("active");
    },
    [
      quizTitle,
      selectedTopicIds,
      setChoice,
      questionCount,
      includeWriting,
      includeSurvey,
      shuffleOptions,
      lastAttempt,
      allMcqs,
      writingPrompts,
      surveys,
      settings,
    ]
  );

  const handleSubmitQuiz = useCallback(() => {
    const mcqReviews: McqAnswerReview[] = examMcqs.map((q) => {
      const selectedId = mcqAnswers[q.id] ?? null;
      const selectedOpt = q.shuffledOptions.find((o) => o.id === selectedId);
      const correctOpt = q.shuffledOptions.find((o) => o.isCorrect)!;
      return {
        questionId: q.id,
        topicId: q.topicId,
        prompt: q.prompt,
        competency: q.competency,
        selectedOptionId: selectedId,
        selectedOptionText: selectedOpt?.text ?? null,
        correctOptionId: correctOpt.id,
        correctOptionText: correctOpt.text,
        isCorrect: Boolean(selectedOpt?.isCorrect),
        feedback:
          selectedOpt?.feedback ?? "No option selected for this question.",
        explanation: q.explanation,
      };
    });

    const mcqCorrect = mcqReviews.filter((r) => r.isCorrect).length;
    const mcqTotal = mcqReviews.length;
    const mcqPercent =
      mcqTotal > 0 ? Math.round((mcqCorrect / mcqTotal) * 100) : 0;

    const writingReviews: WritingSubmissionReview[] = examWritingPrompts.map(
      (wp) => {
        const responseText = writingDrafts[wp.id] ?? "";
        const evaluation = evaluateOeWriting(
          responseText,
          wp,
          settings.passingScore
        );
        return {
          promptId: wp.id,
          topicId: wp.topicId,
          title: wp.title,
          responseText,
          evaluation,
        };
      }
    );

    const writingScore =
      writingReviews.length > 0
        ? Math.round(
            writingReviews.reduce(
              (sum, w) => sum + w.evaluation.totalScore,
              0
            ) / writingReviews.length
          )
        : 100;

    const finalScore =
      writingReviews.length > 0
        ? Math.round(mcqPercent * 0.7 + writingScore * 0.3)
        : mcqPercent;

    const passed = finalScore >= settings.passingScore;

    const competencyBreakdown: Record<
      CompetencyArea,
      { correct: number; total: number }
    > = {
      "Problem Clarity": { correct: 0, total: 0 },
      "Root Cause & 5-Why": { correct: 0, total: 0 },
      "Metrics & Impact": { correct: 0, total: 0 },
      "Actionable CAPA": { correct: 0, total: 0 },
      "Objective Tone": { correct: 0, total: 0 },
    };

    for (const r of mcqReviews) {
      competencyBreakdown[r.competency].total += 1;
      if (r.isCorrect) competencyBreakdown[r.competency].correct += 1;
    }

    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedAtMs) / 1000)
    );

    const setLabel =
      activeSetId === "mixed"
        ? "Mixed Set (A+B+C Sample)"
        : SET_METADATA[activeSetId].name;

    const surveySubmittedCount = examSurveys.filter((s) =>
      surveyResponses.some(
        (r) => r.surveyId === s.id && r.userId === currentUser.id
      )
    ).length;

    const record: AttemptRecord = {
      attemptId: `att-${Date.now()}`,
      userId: currentUser.id,
      employeeName: currentUser.name,
      employeeId: currentUser.employeeId,
      department: currentUser.department,
      quizTitle: activeTitle,
      setId: activeSetId,
      setLabel,
      topicIds: activeTopicIds,
      attemptNumber: userAttempts.length + 1,
      mcqCorrect,
      mcqTotal,
      mcqPercent,
      writingScore,
      finalScore,
      passingScore: settings.passingScore,
      passed,
      completedAt: new Date().toISOString(),
      durationSeconds,
      mcqReviews,
      writingReviews,
      surveySubmittedCount,
      competencyBreakdown,
    };

    setLatestResult(record);
    onRecordAttempt(record);
    setStage("result");
  }, [
    examMcqs,
    mcqAnswers,
    examWritingPrompts,
    writingDrafts,
    settings.passingScore,
    startedAtMs,
    activeSetId,
    activeTitle,
    activeTopicIds,
    examSurveys,
    surveyResponses,
    currentUser,
    userAttempts.length,
    onRecordAttempt,
  ]);

  const submitRef = useRef(handleSubmitQuiz);
  useEffect(() => {
    submitRef.current = handleSubmitQuiz;
  }, [handleSubmitQuiz]);

  useEffect(() => {
    if (stage !== "active") return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        submitRef.current();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  // Topic-wise mastery across all of this employee's saved attempts
  const topicMastery = useMemo(() => {
    const map: Record<string, { correct: number; total: number }> = {};
    for (const t of topics) map[t.id] = { correct: 0, total: 0 };
    for (const att of userAttempts) {
      for (const r of att.mcqReviews) {
        if (!map[r.topicId]) map[r.topicId] = { correct: 0, total: 0 };
        map[r.topicId].total += 1;
        if (r.isCorrect) map[r.topicId].correct += 1;
      }
    }
    return map;
  }, [topics, userAttempts]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (stage === "manager") {
    return (
      <div className="space-y-6">
        {/* Quiz Builder + Presets */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Build & Launch Custom Quiz */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="border-b border-slate-100 pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <LayersIcon className="h-3.5 w-3.5" />
                Employee Quiz Manager · No Certificate Mode
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Customize &amp; Manage Your Practice Quiz
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Choose topics, set rotation (Sets A/B/C), live survey inclusion,
                and option shuffling. Save presets for repeated training drills.
              </p>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Quiz Title
                  </label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g., Daily 5-Why & CAPA Drill"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Question Set Rotation
                  </label>
                  <select
                    value={setChoice}
                    onChange={(e) =>
                      setSetChoice(e.target.value as QuestionSetChoice)
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium"
                  >
                    <option value="auto">
                      Auto-Rotate Next Set (→{" "}
                      {SET_METADATA[recommendedNextSet].name.split("—")[0].trim()}
                      )
                    </option>
                    <option value="set-1">Set A — Foundations</option>
                    <option value="set-2">Set B — Root Cause</option>
                    <option value="set-3">Set C — Audit CAPA</option>
                    <option value="mixed">Mixed (All 3 Sets)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Topics to Include (Leave unselected for All Topics)
                  </label>
                  {selectedTopicIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedTopicIds([])}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Reset to All
                    </button>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {topics.map((t) => {
                    const active = selectedTopicIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTopicSelection(t.id)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Number of Questions
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value={5}>5 Questions</option>
                    <option value={8}>8 Questions</option>
                    <option value={10}>10 Questions</option>
                    <option value={15}>15 Questions</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end space-y-2 text-xs font-semibold text-slate-700">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={shuffleOptions}
                      onChange={(e) => setShuffleOptions(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    Shuffle Option Order (A/B/C/D)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeWriting}
                      onChange={(e) => setIncludeWriting(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    Include Topic Writing Evaluation (30%)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeSurvey}
                      onChange={(e) => setIncludeSurvey(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    Include Live Survey Questions
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={handleSavePreset}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  + Save as My Quiz Preset
                </button>
                <button
                  type="button"
                  onClick={() => launchQuiz()}
                  className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800"
                >
                  Start Quiz Now →
                </button>
              </div>
            </div>
          </div>

          {/* Right: Saved Presets & Topic Mastery */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">
                My Saved Quiz Presets ({userPresets.length})
              </h3>
              {userPresets.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Save a custom topic/set configuration to launch it in 1 click
                  anytime.
                </p>
              ) : (
                <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto pr-1">
                  {userPresets.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {p.questionCount} Qs ·{" "}
                          {p.topicIds.length === 0
                            ? "All Topics"
                            : `${p.topicIds.length} Topic(s)`}{" "}
                          · {p.setChoice.toUpperCase()}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            launchQuiz({
                              title: p.name,
                              topicIds: p.topicIds,
                              setChoice: p.setChoice,
                              questionCount: p.questionCount,
                              includeWriting: p.includeWriting,
                              includeSurvey: p.includeLiveSurvey,
                              shuffleOptions: p.shuffleOptions,
                            })
                          }
                          className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                        >
                          Launch
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePreset(p.id)}
                          className="rounded-lg bg-rose-50 px-2 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">
                My Topic-Wise Mastery
              </h3>
              <div className="mt-3 space-y-2.5">
                {topics.map((t) => {
                  const st = topicMastery[t.id] ?? { correct: 0, total: 0 };
                  const pct =
                    st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
                  return (
                    <div key={t.id}>
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span className="truncate pr-2">{t.name}</span>
                        <span>
                          {st.total > 0
                            ? `${st.correct}/${st.total} (${pct}%)`
                            : "No attempts"}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Employee Quiz Attempt History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                My Quiz Attempts ({userAttempts.length})
              </h3>
              <p className="text-xs text-slate-500">
                Review past evaluations, retake with auto-rotated sets, or
                remove old practice attempts.
              </p>
            </div>
          </div>

          {userAttempts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No quiz attempts recorded yet for {currentUser.name}. Launch a
              quiz above to begin!
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-4">Quiz</th>
                    <th className="py-2.5 pr-4">Set</th>
                    <th className="py-2.5 pr-4">MCQ / Writing</th>
                    <th className="py-2.5 pr-4">Score</th>
                    <th className="py-2.5 pr-4">Benchmark</th>
                    <th className="py-2.5 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {userAttempts.map((att) => (
                    <tr key={att.attemptId}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-900">
                          {att.quizTitle} (#{att.attemptNumber})
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(att.completedAt).toLocaleString()}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700">
                        {att.setLabel}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700">
                        {att.mcqCorrect}/{att.mcqTotal} ({att.mcqPercent}%)
                        {att.writingReviews.length > 0
                          ? ` · Write ${att.writingScore}%`
                          : ""}
                      </td>
                      <td className="py-3 pr-4 font-bold text-slate-900">
                        {att.finalScore}%
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            att.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {att.passed ? "Target Met" : "Practice More"}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setLatestResult(att);
                              setStage("result");
                            }}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            Review
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(att.attemptId)}
                            className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (stage === "active") {
    const answeredMcqCount = Object.keys(mcqAnswers).length;
    const currentQ = examMcqs[currentMcqIdx];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {currentUser.name} ({currentUser.employeeId}) · Attempt #
              {userAttempts.length + 1}
            </p>
            <h2 className="text-base font-bold text-slate-900">
              {activeTitle} —{" "}
              {activeSetId === "mixed"
                ? "Mixed Sets"
                : SET_METADATA[activeSetId].name}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold ${
                secondsLeft <= 120
                  ? "bg-rose-100 text-rose-800"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              <ClockIcon className="h-4 w-4" />
              {formatTimer(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={() => setStage("manager")}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Exit Quiz
            </button>
            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Submit &amp; Evaluate
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {currentQ && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                    Question {currentMcqIdx + 1} of {examMcqs.length}
                  </span>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {topics.find((t) => t.id === currentQ.topicId)?.name ??
                      currentQ.competency}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Scenario
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800">
                    {currentQ.scenario}
                  </p>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {currentQ.prompt}
                </h3>

                <div className="mt-4 space-y-2.5">
                  {currentQ.shuffledOptions.map((opt, idx) => {
                    const isSelected = mcqAnswers[currentQ.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setMcqAnswers((prev) => ({
                            ...prev,
                            [currentQ.id]: opt.id,
                          }))
                        }
                        className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                          isSelected
                            ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            isSelected
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {currentQ.optionLabels[idx]}
                        </span>
                        <span className="text-sm leading-relaxed text-slate-800">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={currentMcqIdx === 0}
                    onClick={() => setCurrentMcqIdx((i) => Math.max(0, i - 1))}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentMcqIdx >= examMcqs.length - 1}
                    onClick={() =>
                      setCurrentMcqIdx((i) =>
                        Math.min(examMcqs.length - 1, i + 1)
                      )
                    }
                    className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                  >
                    Next Question
                  </button>
                </div>
              </div>
            )}

            {/* Topic Writing Section inside Quiz */}
            {examWritingPrompts.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                  Section 2 · Topic Writing Evaluation (30% Weight)
                </span>
                {examWritingPrompts.map((wp, idx) => {
                  const text = writingDrafts[wp.id] ?? "";
                  return (
                    <div key={wp.id} className="mt-4 space-y-3">
                      <h3 className="text-base font-bold text-slate-900">
                        Task {idx + 1}: {wp.title}
                      </h3>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
                        <p className="leading-relaxed">{wp.context}</p>
                        <p className="mt-2 italic text-rose-800">
                          Weak Draft: &ldquo;{wp.weakDraft}&rdquo;
                        </p>
                      </div>
                      <textarea
                        rows={5}
                        value={text}
                        onChange={(e) =>
                          setWritingDrafts((prev) => ({
                            ...prev,
                            [wp.id]: e.target.value,
                          }))
                        }
                        placeholder="Draft your factual OE statement..."
                        className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Live Survey Questions Embedded in Quiz */}
            {examSurveys.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600">
                  Section 3 · Live Training Survey Questions
                </h3>
                {examSurveys.map((sv) => (
                  <LiveSurveyCard
                    key={sv.id}
                    survey={sv}
                    currentUser={currentUser}
                    responses={surveyResponses}
                    topics={topics}
                    compact
                    onSubmitResponse={onSubmitSurveyResponse}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Quiz Navigator
              </h3>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {answeredMcqCount} of {examMcqs.length} MCQs answered
              </p>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {examMcqs.map((q, idx) => {
                  const isAnswered = Boolean(mcqAnswers[q.id]);
                  const isCurrent = idx === currentMcqIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentMcqIdx(idx)}
                      className={`h-10 rounded-xl text-xs font-bold transition ${
                        isCurrent
                          ? "bg-slate-900 text-white ring-2 ring-slate-900 ring-offset-2"
                          : isAnswered
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== EVALUATION RESULT (NO CERTIFICATE) ====================
  if (!latestResult) return null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                latestResult.passed
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {latestResult.passed ? (
                <>
                  <CheckCircleIcon className="h-4 w-4" />
                  TRAINING BENCHMARK MET ({latestResult.finalScore}%)
                </>
              ) : (
                <>
                  <XCircleIcon className="h-4 w-4" />
                  CONTINUE PRACTICING ({latestResult.finalScore}%)
                </>
              )}
            </span>

            <h2 className="text-2xl font-extrabold text-slate-900">
              Evaluation Summary · {latestResult.quizTitle}
            </h2>
            <p className="text-sm text-slate-600">
              Completed <strong>{latestResult.setLabel}</strong> (Attempt #
              {latestResult.attemptNumber}) in{" "}
              {Math.floor(latestResult.durationSeconds / 60)}m{" "}
              {latestResult.durationSeconds % 60}s. Practice benchmark:{" "}
              {latestResult.passingScore}%.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                launchQuiz({
                  title: latestResult.quizTitle,
                  topicIds: latestResult.topicIds,
                  setChoice: "auto",
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
            >
              <ShuffleIcon className="h-4 w-4" />
              Retake with Next Set (
              {SET_METADATA[pickNextRotatedSet(latestResult.setId)].name
                .split("—")[0]
                .trim()}
              )
            </button>
            <button
              type="button"
              onClick={() => setStage("manager")}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Quiz Manager
            </button>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            MCQ Accuracy
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {latestResult.mcqPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {latestResult.mcqCorrect} of {latestResult.mcqTotal} correct
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            OE Writing Rubric
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {latestResult.writingReviews.length > 0
              ? `${latestResult.writingScore}%`
              : "Skipped"}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {latestResult.writingReviews.length > 0
              ? latestResult.writingReviews[0].evaluation.gradeLabel
              : "MCQ-only quiz"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Competency Breakdown
          </p>
          <div className="mt-2 space-y-1">
            {ALL_COMPETENCIES.map((c) => {
              const st = latestResult.competencyBreakdown[c];
              if (!st || st.total === 0) return null;
              return (
                <div key={c} className="flex justify-between text-xs">
                  <span className="text-slate-700">{c}</span>
                  <span className="font-bold text-slate-900">
                    {st.correct}/{st.total}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Writing Review */}
      {latestResult.writingReviews.map((wr) => (
        <div
          key={wr.promptId}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              Topic Writing Feedback: {wr.title}
            </h3>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">
              {wr.evaluation.totalScore}/100
            </span>
          </div>
          <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-800">
            {wr.responseText || "(No response submitted)"}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {wr.evaluation.criteria.map((c) => (
              <div
                key={c.key}
                className={`rounded-xl border p-3 ${
                  c.passed
                    ? "border-emerald-200 bg-emerald-50/50"
                    : "border-amber-200 bg-amber-50/50"
                }`}
              >
                <p className="text-xs font-bold text-slate-800">{c.label}</p>
                <p className="mt-1 text-lg font-extrabold text-slate-900">
                  {c.score}/{c.maxScore}
                </p>
                <p className="mt-1 text-[11px] text-slate-600">{c.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Question Review */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          Question-by-Question Feedback
        </h3>
        <div className="mt-4 space-y-3">
          {latestResult.mcqReviews.map((rev, idx) => (
            <div
              key={rev.questionId}
              className={`rounded-xl border p-4 ${
                rev.isCorrect
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-rose-200 bg-rose-50/40"
              }`}
            >
              <p className="text-sm font-bold text-slate-900">
                {idx + 1}. {rev.prompt}
              </p>
              <p className="mt-1.5 text-xs text-slate-700">
                <strong>Your Answer:</strong>{" "}
                {rev.selectedOptionText ?? "Not answered"}
              </p>
              {!rev.isCorrect && (
                <p className="mt-1 text-xs text-emerald-800">
                  <strong>Recommended OE Choice:</strong>{" "}
                  {rev.correctOptionText}
                </p>
              )}
              <p className="mt-1.5 text-xs text-slate-600">
                <strong>Explanation:</strong> {rev.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
