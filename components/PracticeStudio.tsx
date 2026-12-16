"use client";

import React, { useMemo, useState } from "react";
import {
  SET_METADATA,
  sampleMcqQuestions,
} from "@/lib/oe-question-bank";
import { evaluateOeWriting } from "@/lib/oe-evaluator";
import {
  AppUser,
  LiveSurveyQuestion,
  LiveSurveyResponse,
  McqQuestion,
  OeTopic,
  PlatformSettings,
  QuestionSetChoice,
  SampledMcqQuestion,
  TopicWriteSubmission,
  WritingPrompt,
} from "@/lib/oe-types";
import {
  BookOpenIcon,
  CheckCircleIcon,
  LayersIcon,
  PenToolIcon,
  ShuffleIcon,
  SparklesIcon,
  XCircleIcon,
} from "./Icons";
import { LiveSurveyCard } from "./LiveSurveyWidget";

interface PracticeStudioProps {
  currentUser: AppUser;
  topics: OeTopic[];
  allMcqs: McqQuestion[];
  writingPrompts: WritingPrompt[];
  surveys: LiveSurveyQuestion[];
  surveyResponses: LiveSurveyResponse[];
  topicWrites: TopicWriteSubmission[];
  settings: PlatformSettings;
  onSubmitSurveyResponse: (resp: LiveSurveyResponse) => void;
  onSaveTopicWrite: (submission: TopicWriteSubmission) => void;
  onGoToQuizManager: () => void;
}

export default function PracticeStudio({
  currentUser,
  topics,
  allMcqs,
  writingPrompts,
  surveys,
  surveyResponses,
  topicWrites,
  settings,
  onSubmitSurveyResponse,
  onSaveTopicWrite,
  onGoToQuizManager,
}: PracticeStudioProps) {
  const [activeLab, setActiveLab] = useState<"mcq" | "writing">("mcq");

  // --- Topic-Wise MCQ Practice State ---
  const [selectedTopicId, setSelectedTopicId] = useState<string>("all");
  const [selectedSet, setSelectedSet] = useState<QuestionSetChoice>("mixed");
  const [sampleSize, setSampleSize] = useState<number>(5);
  const [sampledQuestions, setSampledQuestions] = useState<SampledMcqQuestion[]>(
    () =>
      sampleMcqQuestions({
        allQuestions: allMcqs,
        setChoice: "mixed",
        count: 5,
        excludeIds: [],
        shuffleQuestions: true,
        shuffleOptions: true,
      }).questions
  );
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [shuffleNonce, setShuffleNonce] = useState<number>(1);

  // --- Topic Write State ---
  const [writeTopicId, setWriteTopicId] = useState<string>(
    topics[0]?.id ?? "topic-clarity"
  );
  const [writeMode, setWriteMode] = useState<"prompt" | "custom">("prompt");
  const [promptIdx, setPromptIdx] = useState<number>(0);
  const [customScenario, setCustomScenario] = useState<string>("");
  const [draftText, setDraftText] = useState<string>("");
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<string>("");

  const handleResample = (
    nextTopicId: string = selectedTopicId,
    nextSet: QuestionSetChoice = selectedSet,
    nextSize: number = sampleSize
  ) => {
    const res = sampleMcqQuestions({
      allQuestions: allMcqs,
      setChoice: nextSet,
      count: nextSize,
      topicIds: nextTopicId === "all" ? undefined : [nextTopicId],
      excludeIds: seenIds,
      shuffleQuestions: settings.shuffleQuestions,
      shuffleOptions: settings.shuffleOptions,
    });
    setSampledQuestions(res.questions);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setShuffleNonce((n) => n + 1);
  };

  const currentQuestion = sampledQuestions[currentIdx];
  const chosenOptionId = currentQuestion
    ? selectedAnswers[currentQuestion.id]
    : undefined;
  const chosenOption = currentQuestion?.shuffledOptions.find(
    (o) => o.id === chosenOptionId
  );

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (selectedAnswers[questionId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setSeenIds((prev) =>
      prev.includes(questionId) ? prev : [...prev, questionId]
    );
  };

  const embeddedSurveys = useMemo(
    () => surveys.filter((s) => s.active && s.embedInQuiz),
    [surveys]
  );

  const matchedInlineSurvey = useMemo(() => {
    if (embeddedSurveys.length === 0) return null;
    if (currentQuestion) {
      const topicMatch = embeddedSurveys.find(
        (s) => s.topicId === currentQuestion.topicId
      );
      if (topicMatch) return topicMatch;
    }
    return embeddedSurveys[currentIdx % embeddedSurveys.length];
  }, [embeddedSurveys, currentQuestion, currentIdx]);

  const practiceStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    const byTopic: Record<string, { correct: number; total: number }> = {};
    for (const t of topics) {
      byTopic[t.id] = { correct: 0, total: 0 };
    }

    for (const q of sampledQuestions) {
      const picked = selectedAnswers[q.id];
      if (picked) {
        answered += 1;
        if (!byTopic[q.topicId]) byTopic[q.topicId] = { correct: 0, total: 0 };
        byTopic[q.topicId].total += 1;
        const opt = q.shuffledOptions.find((o) => o.id === picked);
        if (opt?.isCorrect) {
          correct += 1;
          byTopic[q.topicId].correct += 1;
        }
      }
    }
    return {
      answered,
      correct,
      accuracy: answered > 0 ? Math.round((correct / answered) * 100) : 0,
      byTopic,
    };
  }, [sampledQuestions, selectedAnswers, topics]);

  // --- Topic Writing Helpers ---
  const activeWriteTopic =
    topics.find((t) => t.id === writeTopicId) ?? topics[0];

  const topicPrompts = useMemo(() => {
    const filtered = writingPrompts.filter((p) => p.topicId === writeTopicId);
    return filtered.length > 0 ? filtered : writingPrompts;
  }, [writingPrompts, writeTopicId]);

  const activePrompt = topicPrompts[promptIdx % Math.max(1, topicPrompts.length)];

  const liveEvaluation = useMemo(
    () =>
      evaluateOeWriting(
        draftText,
        writeMode === "prompt" ? activePrompt : undefined,
        settings.passingScore
      ),
    [draftText, writeMode, activePrompt, settings.passingScore]
  );

  const userTopicWrites = useMemo(
    () => topicWrites.filter((w) => w.userId === currentUser.id),
    [topicWrites, currentUser.id]
  );

  const handleSaveWrite = () => {
    if (!draftText.trim()) return;
    const submission: TopicWriteSubmission = {
      id: `tw-${Date.now()}`,
      userId: currentUser.id,
      employeeId: currentUser.employeeId,
      userName: currentUser.name,
      topicId: activeWriteTopic?.id ?? writeTopicId,
      topicName: activeWriteTopic?.name ?? "OE Topic",
      promptId: writeMode === "prompt" ? activePrompt?.id : undefined,
      promptTitle:
        writeMode === "prompt"
          ? activePrompt?.title ?? "Topic Writing Prompt"
          : "Custom Workplace Topic Entry",
      customScenario:
        writeMode === "custom" ? customScenario.trim() || undefined : undefined,
      responseText: draftText.trim(),
      evaluation: liveEvaluation,
      submittedAt: new Date().toISOString(),
    };
    onSaveTopicWrite(submission);
    setSavedNotice(
      `Saved to your Topic Writing log (${liveEvaluation.totalScore}/100)!`
    );
    window.setTimeout(() => setSavedNotice(""), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <SparklesIcon className="h-3.5 w-3.5" />
              Topic-Wise Training Lab · Real-Time Evaluation &amp; Live Surveys
            </div>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              OE Topic Practice, Live Surveys &amp; Topic Writing
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Practice by OE topic across 3 rotating sets with shuffled options,
              answer embedded live pulse surveys, and draft topic-wise OE
              statements with instant scoring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveLab("mcq")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeLab === "mcq"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <BookOpenIcon className="h-4 w-4" />
              Topic Quiz Practice
            </button>
            <button
              type="button"
              onClick={() => setActiveLab("writing")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeLab === "writing"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <PenToolIcon className="h-4 w-4" />
              Topic Write Lab
            </button>
          </div>
        </div>
      </div>

      {activeLab === "mcq" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Topic Pills + Question Stage */}
          <div className="space-y-4 lg:col-span-8">
            {/* Topic Filter Bar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <LayersIcon className="h-4 w-4 text-indigo-600" />
                Filter by OE Topic ({topics.length} Topics)
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopicId("all");
                    handleResample("all", selectedSet, sampleSize);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedTopicId === "all"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  All Topics ({allMcqs.length})
                </button>
                {topics.map((t) => {
                  const count = allMcqs.filter((q) => q.topicId === t.id).length;
                  const isAssigned = currentUser.assignedTopicIds?.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSelectedTopicId(t.id);
                        handleResample(t.id, selectedSet, sampleSize);
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        selectedTopicId === t.id
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {t.name} ({count})
                      {isAssigned ? " ★" : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sampling Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Question Set
                  </label>
                  <select
                    value={selectedSet}
                    onChange={(e) => {
                      const val = e.target.value as QuestionSetChoice;
                      setSelectedSet(val);
                      handleResample(selectedTopicId, val, sampleSize);
                    }}
                    className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="mixed">Mixed (All 3 Sets)</option>
                    <option value="set-1">Set A — Foundations</option>
                    <option value="set-2">Set B — Root Cause</option>
                    <option value="set-3">Set C — Audit CAPA</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Sample Size
                  </label>
                  <select
                    value={sampleSize}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSampleSize(val);
                      handleResample(selectedTopicId, selectedSet, val);
                    }}
                    className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value={5}>5 Questions</option>
                    <option value={8}>8 Questions</option>
                    <option value={10}>10 Questions</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleResample(selectedTopicId, selectedSet, sampleSize)
                }
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <ShuffleIcon className="h-4 w-4" />
                Re-Sample &amp; Shuffle (#{shuffleNonce})
              </button>
            </div>

            {/* Question Card */}
            {currentQuestion ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                      Q{currentIdx + 1} / {sampledQuestions.length}
                    </span>
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {topics.find((t) => t.id === currentQuestion.topicId)?.name ??
                        currentQuestion.competency}
                    </span>
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                      {SET_METADATA[currentQuestion.setId].name.split("—")[0].trim()}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    Option order randomized
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Workplace Scenario
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800">
                    {currentQuestion.scenario}
                  </p>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {currentQuestion.prompt}
                </h3>

                <div className="mt-4 space-y-3">
                  {currentQuestion.shuffledOptions.map((opt, idx) => {
                    const label = currentQuestion.optionLabels[idx];
                    const isPicked = chosenOptionId === opt.id;
                    const isAnswered = Boolean(chosenOptionId);

                    let cardStyle =
                      "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40";
                    if (isAnswered) {
                      if (opt.isCorrect) {
                        cardStyle =
                          "border-emerald-500 bg-emerald-50/80 ring-1 ring-emerald-500";
                      } else if (isPicked && !opt.isCorrect) {
                        cardStyle =
                          "border-rose-400 bg-rose-50/80 ring-1 ring-rose-400";
                      } else {
                        cardStyle = "border-slate-200 bg-slate-50/50 opacity-75";
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, opt.id)
                        }
                        className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${cardStyle}`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            isAnswered && opt.isCorrect
                              ? "bg-emerald-600 text-white"
                              : isAnswered && isPicked && !opt.isCorrect
                              ? "bg-rose-600 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {label}
                        </span>
                        <span className="flex-1 text-sm leading-relaxed text-slate-800">
                          {opt.text}
                        </span>
                        {isAnswered && opt.isCorrect && (
                          <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
                        )}
                        {isAnswered && isPicked && !opt.isCorrect && (
                          <XCircleIcon className="h-5 w-5 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {chosenOption && (
                  <div
                    className={`mt-5 rounded-xl border p-4 ${
                      chosenOption.isCorrect
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-rose-200 bg-rose-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {chosenOption.isCorrect ? (
                        <CheckCircleIcon className="h-5 w-5 text-emerald-700" />
                      ) : (
                        <XCircleIcon className="h-5 w-5 text-rose-700" />
                      )}
                      <span
                        className={`text-sm font-bold ${
                          chosenOption.isCorrect
                            ? "text-emerald-900"
                            : "text-rose-900"
                        }`}
                      >
                        {chosenOption.isCorrect
                          ? "Real-Time Evaluation: Spot On!"
                          : "Real-Time Evaluation: Needs Adjustment"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-800">
                      {chosenOption.feedback}
                    </p>
                    <p className="mt-2 border-t border-black/10 pt-2 text-xs leading-relaxed text-slate-700">
                      <strong>OE Principle:</strong>{" "}
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    {sampledQuestions.map((q, idx) => {
                      const ans = selectedAnswers[q.id];
                      const opt = q.shuffledOptions.find((o) => o.id === ans);
                      let pillClass = "bg-slate-100 text-slate-600";
                      if (idx === currentIdx) {
                        pillClass = "bg-slate-900 text-white";
                      } else if (ans && opt?.isCorrect) {
                        pillClass = "bg-emerald-100 text-emerald-800";
                      } else if (ans && !opt?.isCorrect) {
                        pillClass = "bg-rose-100 text-rose-800";
                      }
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          className={`h-8 w-8 rounded-lg text-xs font-bold transition ${pillClass}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={currentIdx >= sampledQuestions.length - 1}
                    onClick={() =>
                      setCurrentIdx((i) =>
                        Math.min(sampledQuestions.length - 1, i + 1)
                      )
                    }
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                  >
                    Next Question
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                No questions found for this topic yet. Switch to &ldquo;All
                Topics&rdquo; or ask Admin to seed questions.
              </div>
            )}

            {/* Embedded Live Survey inside Question Flow */}
            {matchedInlineSurvey && (
              <LiveSurveyCard
                survey={matchedInlineSurvey}
                currentUser={currentUser}
                responses={surveyResponses}
                topics={topics}
                compact
                onSubmitResponse={onSubmitSurveyResponse}
              />
            )}
          </div>

          {/* Right: Topic Mastery Telemetry */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Topic-Wise Session Score
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Answered</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {practiceStats.answered}
                    <span className="text-sm font-medium text-slate-400">
                      /{sampledQuestions.length}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3">
                  <p className="text-xs text-indigo-600">Accuracy</p>
                  <p className="mt-1 text-2xl font-bold text-indigo-900">
                    {practiceStats.accuracy}%
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Topic Breakdown
                </p>
                {topics.map((t) => {
                  const stat = practiceStats.byTopic[t.id] ?? {
                    correct: 0,
                    total: 0,
                  };
                  const pct =
                    stat.total > 0
                      ? Math.round((stat.correct / stat.total) * 100)
                      : 0;
                  return (
                    <div key={t.id}>
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span className="truncate pr-2">{t.name}</span>
                        <span className="shrink-0">
                          {stat.total > 0
                            ? `${stat.correct}/${stat.total} (${pct}%)`
                            : "—"}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-slate-50 p-5 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900">
                Manage Your Own Quizzes
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Build custom topic quizzes, save presets, rotate Sets A/B/C on
                every attempt, and manage your quiz history.
              </p>
              <button
                type="button"
                onClick={onGoToQuizManager}
                className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                Open My Quiz Manager →
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ================= TOPIC-WISE OE WRITING LAB ================= */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {/* Topic Selector */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Select OE Writing Topic
                  </label>
                  <select
                    value={writeTopicId}
                    onChange={(e) => {
                      setWriteTopicId(e.target.value);
                      setPromptIdx(0);
                      setDraftText("");
                      setShowModelAnswer(false);
                    }}
                    className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setWriteMode("prompt")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      writeMode === "prompt"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    Guided Prompt
                  </button>
                  <button
                    type="button"
                    onClick={() => setWriteMode("custom")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      writeMode === "custom"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600"
                    }`}
                  >
                    Custom Topic Write
                  </button>
                </div>
              </div>

              {activeWriteTopic && (
                <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                  <strong>Topic Focus:</strong> {activeWriteTopic.description}
                </p>
              )}
            </div>

            {/* Guided Prompt or Custom Scenario Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              {writeMode === "prompt" && activePrompt ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        Prompt {(promptIdx % topicPrompts.length) + 1} of{" "}
                        {topicPrompts.length}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-slate-900">
                        {activePrompt.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPromptIdx((i) => (i + 1) % topicPrompts.length);
                        setDraftText("");
                        setShowModelAnswer(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <ShuffleIcon className="h-3.5 w-3.5" />
                      Next Topic Prompt
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Verified Operational Facts
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-800">
                        {activePrompt.context}
                      </p>
                    </div>

                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                        Weak Employee Draft (Needs Rewrite)
                      </p>
                      <p className="mt-1 text-sm italic text-rose-900">
                        &ldquo;{activePrompt.weakDraft}&rdquo;
                      </p>
                    </div>

                    <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {activePrompt.requirements.map((req) => (
                        <li
                          key={req}
                          className="flex items-start gap-1.5 text-xs text-slate-700"
                        >
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="space-y-3 border-b border-slate-100 pb-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Write Your Own Workplace Topic Entry
                  </h3>
                  <p className="text-xs text-slate-600">
                    Describe any real issue or improvement from your department
                    for <strong>{activeWriteTopic?.name}</strong>, then draft
                    your OE statement below for live rubric scoring.
                  </p>
                  <input
                    type="text"
                    value={customScenario}
                    onChange={(e) => setCustomScenario(e.target.value)}
                    placeholder="Optional short scenario title (e.g., Shift B labeling delay on Line 4)..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              )}

              {/* Live Editor */}
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-800">
                    Your OE Statement (Live Scoring)
                  </label>
                  <span className="text-xs font-medium text-slate-500">
                    {liveEvaluation.wordCount} words
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Write a factual OE statement including process/location, quantified gap vs. baseline/target, systemic root cause, owner, deadline, and verification..."
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!draftText.trim()}
                      onClick={handleSaveWrite}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-40"
                    >
                      Save Topic Writing
                    </button>
                    {writeMode === "prompt" && activePrompt && (
                      <button
                        type="button"
                        onClick={() => setDraftText(activePrompt.weakDraft)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Test Weak Draft
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDraftText("")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  </div>

                  {settings.allowLiveHintsInPractice &&
                    writeMode === "prompt" &&
                    activePrompt && (
                      <button
                        type="button"
                        onClick={() => setShowModelAnswer((v) => !v)}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        {showModelAnswer
                          ? "Hide Model Answer"
                          : "Show Model Answer"}
                      </button>
                    )}
                </div>

                {savedNotice && (
                  <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                    {savedNotice}
                  </p>
                )}

                {showModelAnswer && writeMode === "prompt" && activePrompt && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Benchmark OE Statement
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-emerald-950">
                      {activePrompt.modelAnswer}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Live Rubric + User's Saved Topic Writings */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Real-Time OE Rubric Score
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-slate-900">
                      {liveEvaluation.totalScore}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">
                      / 100
                    </span>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    liveEvaluation.passed
                      ? "bg-emerald-100 text-emerald-800"
                      : liveEvaluation.totalScore > 0
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {liveEvaluation.gradeLabel}
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    liveEvaluation.passed
                      ? "bg-emerald-600"
                      : liveEvaluation.totalScore >= 50
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${liveEvaluation.totalScore}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Training target benchmark: {settings.passingScore}/100
              </p>

              <div className="mt-5 space-y-2.5">
                {liveEvaluation.criteria.map((c) => (
                  <div
                    key={c.key}
                    className={`rounded-xl border p-3 ${
                      c.passed
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        {c.passed ? (
                          <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-amber-500" />
                        )}
                        {c.label}
                      </span>
                      <span className="text-xs font-bold text-slate-700">
                        {c.score}/{c.maxScore}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{c.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Saved Topic Writings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900">
                My Saved Topic Writings ({userTopicWrites.length})
              </h4>
              {userTopicWrites.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  Draft a statement and click &ldquo;Save Topic Writing&rdquo;
                  to track your progress by topic.
                </p>
              ) : (
                <div className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                  {userTopicWrites.map((tw) => (
                    <div
                      key={tw.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-indigo-700">
                          {tw.topicName}
                        </span>
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                          {tw.evaluation.totalScore}/100
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-900">
                        {tw.customScenario || tw.promptTitle}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                        {tw.responseText}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
