"use client";

import React, { useState } from "react";
import {
  ALL_COMPETENCIES,
  SET_METADATA,
  shuffleArray,
} from "@/lib/oe-question-bank";
import {
  AppUser,
  AttemptRecord,
  CompetencyArea,
  LiveSurveyQuestion,
  LiveSurveyResponse,
  McqQuestion,
  OeTopic,
  PlatformSettings,
  QuestionSetId,
  TopicWriteSubmission,
  WritingPrompt,
} from "@/lib/oe-types";
import {
  LayersIcon,
  PollIcon,
  ShuffleIcon,
  SlidersIcon,
  UsersIcon,
} from "./Icons";

interface AdminStudioProps {
  currentUser: AppUser;
  settings: PlatformSettings;
  users: AppUser[];
  topics: OeTopic[];
  mcqs: McqQuestion[];
  writingPrompts: WritingPrompt[];
  surveys: LiveSurveyQuestion[];
  surveyResponses: LiveSurveyResponse[];
  attempts: AttemptRecord[];
  topicWrites: TopicWriteSubmission[];
  onUpdateSettings: (next: PlatformSettings) => void;
  onSeedData: (mode: "merge" | "reset") => void;
  onAddMcq: (q: McqQuestion) => void;
  onBulkImportMcqs: (qs: McqQuestion[]) => void;
  onDeleteMcq: (id: string) => void;
  onAddTopic: (t: OeTopic) => void;
  onDeleteTopic: (id: string) => void;
  onAddWritingPrompt: (p: WritingPrompt) => void;
  onDeleteWritingPrompt: (id: string) => void;
  onAddSurvey: (s: LiveSurveyQuestion) => void;
  onToggleSurvey: (id: string, field: "active" | "embedInQuiz") => void;
  onDeleteSurvey: (id: string) => void;
  onToggleUserTopicAssignment: (userId: string, topicId: string) => void;
  onClearAttempts: () => void;
}

type AdminSection = "seed-questions" | "topics-writing" | "surveys" | "users-data";

export default function AdminStudio({
  currentUser,
  settings,
  users,
  topics,
  mcqs,
  writingPrompts,
  surveys,
  surveyResponses,
  attempts,
  topicWrites,
  onUpdateSettings,
  onSeedData,
  onAddMcq,
  onBulkImportMcqs,
  onDeleteMcq,
  onAddTopic,
  onDeleteTopic,
  onAddWritingPrompt,
  onDeleteWritingPrompt,
  onAddSurvey,
  onToggleSurvey,
  onDeleteSurvey,
  onToggleUserTopicAssignment,
  onClearAttempts,
}: AdminStudioProps) {
  const [section, setSection] = useState<AdminSection>("seed-questions");
  const [seedNotice, setSeedNotice] = useState("");

  // Question Bank Inspector & Add Form
  const [inspectSet, setInspectSet] = useState<QuestionSetId>("set-1");
  const [previewOrderMap, setPreviewOrderMap] = useState<
    Record<string, string[]>
  >({});
  const [newSetId, setNewSetId] = useState<QuestionSetId>("set-1");
  const [newTopicId, setNewTopicId] = useState<string>(
    topics[0]?.id ?? "topic-clarity"
  );
  const [newCompetency, setNewCompetency] =
    useState<CompetencyArea>("Problem Clarity");
  const [newScenario, setNewScenario] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [optCorrect, setOptCorrect] = useState("");
  const [optWrong1, setOptWrong1] = useState("");
  const [optWrong2, setOptWrong2] = useState("");
  const [optWrong3, setOptWrong3] = useState("");
  const [newExplanation, setNewExplanation] = useState("");
  const [qMsg, setQMsg] = useState("");
  const [bulkJson, setBulkJson] = useState("");

  // Topic & Topic Prompt Form
  const [topicName, setTopicName] = useState("");
  const [topicDesc, setTopicDesc] = useState("");
  const [topicComp, setTopicComp] = useState<CompetencyArea>("Problem Clarity");
  const [wpTopicId, setWpTopicId] = useState<string>(
    topics[0]?.id ?? "topic-clarity"
  );
  const [wpSetId, setWpSetId] = useState<QuestionSetId>("set-1");
  const [wpTitle, setWpTitle] = useState("");
  const [wpContext, setWpContext] = useState("");
  const [wpWeakDraft, setWpWeakDraft] = useState("");
  const [wpModelAnswer, setWpModelAnswer] = useState("");

  // Live Survey Form
  const [svQuestion, setSvQuestion] = useState("");
  const [svType, setSvType] = useState<"pulse" | "rating" | "open">("pulse");
  const [svOptionsRaw, setSvOptionsRaw] = useState(
    "Very Confident, Somewhat Confident, Need More Practice"
  );
  const [svTopicId, setSvTopicId] = useState<string>(
    topics[0]?.id ?? "topic-clarity"
  );
  const [svEmbedInQuiz, setSvEmbedInQuiz] = useState<boolean>(true);

  const handleSeedClick = (mode: "merge" | "reset") => {
    onSeedData(mode);
    setSeedNotice(
      mode === "merge"
        ? "Seeded all default Topics, 30 Set A/B/C Questions, Writing Prompts, and Live Surveys (existing custom items preserved)."
        : "Reset and re-seeded all Question Sets, Topics, Writing Prompts, and Live Surveys to factory defaults."
    );
    window.setTimeout(() => setSeedNotice(""), 5000);
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newScenario.trim() ||
      !newPrompt.trim() ||
      !optCorrect.trim() ||
      !optWrong1.trim() ||
      !optWrong2.trim()
    ) {
      setQMsg(
        "Fill scenario, prompt, correct option, and at least 2 distractors."
      );
      return;
    }

    const options = [
      {
        id: "a",
        text: optCorrect.trim(),
        isCorrect: true,
        feedback: "Correct OE option added by Admin.",
      },
      {
        id: "b",
        text: optWrong1.trim(),
        isCorrect: false,
        feedback: "Distractor: missing factual OE metrics or clarity.",
      },
      {
        id: "c",
        text: optWrong2.trim(),
        isCorrect: false,
        feedback: "Distractor: review OE root cause or tone standards.",
      },
    ];
    if (optWrong3.trim()) {
      options.push({
        id: "d",
        text: optWrong3.trim(),
        isCorrect: false,
        feedback: "Distractor: incomplete OE action/framing.",
      });
    }

    onAddMcq({
      id: `adm-q-${Date.now()}`,
      topicId: newTopicId,
      setId: newSetId,
      competency: newCompetency,
      difficulty: "Applied",
      scenario: newScenario.trim(),
      prompt: newPrompt.trim(),
      options,
      explanation:
        newExplanation.trim() ||
        "Follows standard Operational Excellence writing principles.",
      isCustom: true,
      createdBy: currentUser.name,
    });

    setNewScenario("");
    setNewPrompt("");
    setOptCorrect("");
    setOptWrong1("");
    setOptWrong2("");
    setOptWrong3("");
    setNewExplanation("");
    setQMsg("Admin question added to bank!");
  };

  const handleBulkSeedImport = () => {
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) {
        setQMsg("Bulk JSON must be an array of question objects.");
        return;
      }
      const valid: McqQuestion[] = parsed.map((item, idx) => ({
        id: item.id || `seed-json-${Date.now()}-${idx}`,
        topicId: item.topicId || topics[0]?.id || "topic-clarity",
        setId:
          item.setId === "set-1" ||
          item.setId === "set-2" ||
          item.setId === "set-3"
            ? item.setId
            : "set-1",
        competency: ALL_COMPETENCIES.includes(item.competency)
          ? item.competency
          : "Problem Clarity",
        difficulty: "Applied",
        scenario: String(item.scenario || "Operational workplace scenario."),
        prompt: String(item.prompt || "Select the best OE statement."),
        options: Array.isArray(item.options) ? item.options : [],
        explanation: String(
          item.explanation || "Seeded by Admin via JSON import."
        ),
        isCustom: true,
        createdBy: currentUser.name,
      }));
      const filtered = valid.filter((q) => q.options.length >= 2);
      if (filtered.length === 0) {
        setQMsg("No valid questions found (each needs at least 2 options).");
        return;
      }
      onBulkImportMcqs(filtered);
      setBulkJson("");
      setQMsg(`Imported ${filtered.length} seeded question(s) into bank.`);
    } catch {
      setQMsg("Invalid JSON format. Check brackets and quotes.");
    }
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim()) return;
    onAddTopic({
      id: `topic-${Date.now()}`,
      name: topicName.trim(),
      description:
        topicDesc.trim() || "Custom OE training topic added by Admin.",
      competency: topicComp,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString(),
    });
    setTopicName("");
    setTopicDesc("");
  };

  const handleCreateWritingPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wpTitle.trim() || !wpContext.trim() || !wpWeakDraft.trim()) return;
    const topicObj = topics.find((t) => t.id === wpTopicId);
    onAddWritingPrompt({
      id: `wp-adm-${Date.now()}`,
      topicId: wpTopicId,
      setId: wpSetId,
      title: wpTitle.trim(),
      competency: topicObj?.competency ?? "Problem Clarity",
      context: wpContext.trim(),
      weakDraft: wpWeakDraft.trim(),
      requirements: [
        "State process/location and timeframe",
        "Include quantified metrics vs. baseline/target",
        "Identify objective root cause without blame",
        "Specify owner, due date, and verification",
      ],
      keywordsHint: [],
      modelAnswer:
        wpModelAnswer.trim() ||
        "Include quantified actual vs. target, systemic cause, owner, deadline, and verification.",
      createdBy: currentUser.name,
    });
    setWpTitle("");
    setWpContext("");
    setWpWeakDraft("");
    setWpModelAnswer("");
  };

  const handleCreateSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!svQuestion.trim()) return;
    const options =
      svType === "pulse"
        ? svOptionsRaw
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    onAddSurvey({
      id: `sv-${Date.now()}`,
      question: svQuestion.trim(),
      surveyType: svType,
      options,
      topicId: svTopicId || undefined,
      active: true,
      embedInQuiz: svEmbedInQuiz,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString(),
    });
    setSvQuestion("");
  };

  const filteredQuestions = mcqs.filter((q) => q.setId === inspectSet);

  return (
    <div className="space-y-6">
      {/* Admin Top Header & Sub-Navigation */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              Admin Control Center · {currentUser.name}
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Admin Seed, Topic, Survey &amp; Employee Data Studio
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Seed question sets (A/B/C), manage OE topics and writing prompts,
              publish live surveys inside quizzes, and inspect employee data.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSeedClick("merge")}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
            >
              Seed / Restore Default Data
            </button>
            <button
              type="button"
              onClick={() => handleSeedClick("reset")}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Reset Bank to Factory Seed
            </button>
          </div>
        </div>

        {seedNotice && (
          <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
            {seedNotice}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setSection("seed-questions")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              section === "seed-questions"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <SlidersIcon className="h-4 w-4" />
            Seed &amp; Questions ({mcqs.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("topics-writing")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              section === "topics-writing"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <LayersIcon className="h-4 w-4" />
            Topics &amp; Topic Write ({topics.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("surveys")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              section === "surveys"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <PollIcon className="h-4 w-4" />
            Live Surveys ({surveys.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("users-data")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              section === "users-data"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <UsersIcon className="h-4 w-4" />
            Users &amp; Employee Data ({users.length})
          </button>
        </div>
      </div>

      {/* SECTION 1: SEED & QUESTION BANK */}
      {section === "seed-questions" && (
        <div className="space-y-6">
          {/* Platform Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600">
              Platform Quiz Defaults
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Organization
                </label>
                <input
                  type="text"
                  value={settings.organizationName}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      organizationName: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Program Title
                </label>
                <input
                  type="text"
                  value={settings.programTitle}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      programTitle: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Benchmark Score (%)
                </label>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={settings.passingScore}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      passingScore: Number(e.target.value) || 75,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Default Quiz Questions
                </label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={settings.questionsPerQuiz}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      questionsPerQuiz: Number(e.target.value) || 8,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Quiz Timer (Mins)
                </label>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={settings.timeLimitMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      timeLimitMinutes: Number(e.target.value) || 20,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Add Question & Bulk JSON Seed */}
            <div className="space-y-4 lg:col-span-5">
              <form
                onSubmit={handleCreateQuestion}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">
                  Admin Add Question
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={newSetId}
                    onChange={(e) =>
                      setNewSetId(e.target.value as QuestionSetId)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                  >
                    <option value="set-1">Set A</option>
                    <option value="set-2">Set B</option>
                    <option value="set-3">Set C</option>
                  </select>
                  <select
                    value={newTopicId}
                    onChange={(e) => setNewTopicId(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newCompetency}
                    onChange={(e) =>
                      setNewCompetency(e.target.value as CompetencyArea)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                  >
                    {ALL_COMPETENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={2}
                  value={newScenario}
                  onChange={(e) => setNewScenario(e.target.value)}
                  placeholder="Workplace scenario..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="Question prompt..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={optCorrect}
                  onChange={(e) => setOptCorrect(e.target.value)}
                  placeholder="Correct option..."
                  className="w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={optWrong1}
                  onChange={(e) => setOptWrong1(e.target.value)}
                  placeholder="Distractor option 1..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={optWrong2}
                  onChange={(e) => setOptWrong2(e.target.value)}
                  placeholder="Distractor option 2..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={optWrong3}
                  onChange={(e) => setOptWrong3(e.target.value)}
                  placeholder="Distractor option 3 (optional)..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="OE principle explanation..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                {qMsg && (
                  <p className="text-xs font-semibold text-indigo-700">
                    {qMsg}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  + Add Question to Set
                </button>
              </form>

              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h4 className="text-sm font-bold text-slate-900">
                  Bulk JSON Seed Questions
                </h4>
                <textarea
                  rows={3}
                  value={bulkJson}
                  onChange={(e) => setBulkJson(e.target.value)}
                  placeholder='[{"setId":"set-1","topicId":"topic-clarity","scenario":"...","prompt":"...","options":[{"id":"a","text":"...","isCorrect":true,"feedback":"..."},{"id":"b","text":"...","isCorrect":false,"feedback":"..."}]}]'
                  className="w-full rounded-lg border border-slate-300 p-2.5 font-mono text-[11px]"
                />
                <button
                  type="button"
                  onClick={handleBulkSeedImport}
                  className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Import JSON Seed Questions
                </button>
              </div>
            </div>

            {/* Question Bank Inspector */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Seeded &amp; Admin Questions ({mcqs.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    {SET_METADATA[inspectSet].name}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {(["set-1", "set-2", "set-3"] as QuestionSetId[]).map(
                    (sid) => (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => setInspectSet(sid)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                          inspectSet === sid
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {SET_METADATA[sid].name.split("—")[0].trim()}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
                {filteredQuestions.map((q, idx) => {
                  const customOrder = previewOrderMap[q.id];
                  const displayOpts = customOrder
                    ? customOrder
                        .map((id) => q.options.find((o) => o.id === id)!)
                        .filter(Boolean)
                    : q.options;

                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/80 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-indigo-700">
                            #{idx + 1} ·{" "}
                            {topics.find((t) => t.id === q.topicId)?.name ??
                              q.competency}
                          </span>
                          <p className="mt-0.5 text-xs font-bold text-slate-900">
                            {q.prompt}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewOrderMap((prev) => ({
                                ...prev,
                                [q.id]: shuffleArray(
                                  q.options.map((o) => o.id)
                                ),
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                          >
                            <ShuffleIcon className="h-3 w-3" />
                            Shuffle
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMcq(q.id)}
                            className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 space-y-1">
                        {displayOpts.map((o, oIdx) => (
                          <p
                            key={o.id}
                            className={`text-[11px] ${
                              o.isCorrect
                                ? "font-semibold text-emerald-700"
                                : "text-slate-600"
                            }`}
                          >
                            {["A", "B", "C", "D", "E"][oIdx]}. {o.text}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: TOPICS & TOPIC WRITING PROMPTS */}
      {section === "topics-writing" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <form
              onSubmit={handleCreateTopic}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-slate-900">
                Create New OE Topic
              </h3>
              <input
                type="text"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="Topic Title (e.g., 6. Gemba & Visual Standards)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={topicDesc}
                onChange={(e) => setTopicDesc(e.target.value)}
                placeholder="Topic focus & description..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={topicComp}
                onChange={(e) =>
                  setTopicComp(e.target.value as CompetencyArea)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {ALL_COMPETENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                + Add Topic
              </button>
            </form>

            <form
              onSubmit={handleCreateWritingPrompt}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-slate-900">
                Add Topic Writing Prompt
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={wpTopicId}
                  onChange={(e) => setWpTopicId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  value={wpSetId}
                  onChange={(e) => setWpSetId(e.target.value as QuestionSetId)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                >
                  <option value="set-1">Set A</option>
                  <option value="set-2">Set B</option>
                  <option value="set-3">Set C</option>
                </select>
              </div>
              <input
                type="text"
                value={wpTitle}
                onChange={(e) => setWpTitle(e.target.value)}
                placeholder="Prompt Title..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={wpContext}
                onChange={(e) => setWpContext(e.target.value)}
                placeholder="Verified operational facts..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={wpWeakDraft}
                onChange={(e) => setWpWeakDraft(e.target.value)}
                placeholder="Weak employee draft to rewrite..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={wpModelAnswer}
                onChange={(e) => setWpModelAnswer(e.target.value)}
                placeholder="Benchmark OE model answer..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                + Add Topic Writing Prompt
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">
                Active OE Topics ({topics.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {topics.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {t.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {t.description}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-indigo-700">
                        {mcqs.filter((q) => q.topicId === t.id).length} MCQs ·{" "}
                        {writingPrompts.filter((p) => p.topicId === t.id).length}{" "}
                        Writing Prompts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTopic(t.id)}
                      className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">
                Topic Writing Prompts ({writingPrompts.length})
              </h3>
              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                {writingPrompts.map((wp) => (
                  <div
                    key={wp.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {wp.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {topics.find((t) => t.id === wp.topicId)?.name} ·{" "}
                        {wp.setId.toUpperCase()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteWritingPrompt(wp.id)}
                      className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: LIVE SURVEYS */}
      {section === "surveys" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateSurvey}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
          >
            <h3 className="text-base font-bold text-slate-900">
              Add Live Survey Question
            </h3>
            <p className="text-xs text-slate-500">
              Embedded surveys appear directly inside employee practice &amp;
              quiz sessions with real-time poll bars.
            </p>
            <textarea
              rows={2}
              value={svQuestion}
              onChange={(e) => setSvQuestion(e.target.value)}
              placeholder="Live survey question..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={svType}
                onChange={(e) =>
                  setSvType(e.target.value as "pulse" | "rating" | "open")
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="pulse">Pulse Poll (Choices)</option>
                <option value="rating">1–5 Star Confidence</option>
                <option value="open">Open Comment</option>
              </select>
              <select
                value={svTopicId}
                onChange={(e) => setSvTopicId(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="">All Topics</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            {svType === "pulse" && (
              <input
                type="text"
                value={svOptionsRaw}
                onChange={(e) => setSvOptionsRaw(e.target.value)}
                placeholder="Comma-separated options..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            )}
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={svEmbedInQuiz}
                onChange={(e) => setSvEmbedInQuiz(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Embed inside Quiz &amp; Practice Questions
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              + Publish Live Survey
            </button>
          </form>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <h3 className="text-base font-bold text-slate-900">
              Live Surveys &amp; Response Counts ({surveyResponses.length}{" "}
              total votes)
            </h3>
            {surveys.map((sv) => {
              const count = surveyResponses.filter(
                (r) => r.surveyId === sv.id
              ).length;
              return (
                <div
                  key={sv.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-800">
                        {sv.surveyType} · {count} votes
                      </span>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {sv.question}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSurvey(sv.id)}
                      className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => onToggleSurvey(sv.id, "active")}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        sv.active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {sv.active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSurvey(sv.id, "embedInQuiz")}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        sv.embedInQuiz
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {sv.embedInQuiz
                        ? "Embedded in Questions"
                        : "Board Only"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 4: USERS & EMPLOYEE DATA */}
      {section === "users-data" && (
        <div className="space-y-6">
          {/* Topic-Wise User Assignments */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">
              Registered Users &amp; Topic-Wise Focus Assignment
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Click topic pills per employee to assign recommended focus topics
              (marked with ★ in their practice view).
            </p>
            <div className="mt-4 space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {u.name}{" "}
                        <span className="font-mono text-xs text-slate-500">
                          ({u.employeeId})
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">
                        {u.email} · {u.department}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        u.role === "admin"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-indigo-100 text-indigo-800"
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>

                  {u.role === "user" && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topics.map((t) => {
                        const assigned = u.assignedTopicIds?.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() =>
                              onToggleUserTopicAssignment(u.id, t.id)
                            }
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                              assigned
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 bg-white text-slate-600"
                            }`}
                          >
                            {assigned ? "★ " : "+ "}
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Employee Quiz Attempts & Topic Writing Submissions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  All Employee Quiz Attempts ({attempts.length})
                </h3>
                {attempts.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAttempts}
                    className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {attempts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No employee quiz attempts yet.
                  </p>
                ) : (
                  attempts.map((a) => (
                    <div
                      key={a.attemptId}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {a.employeeName} ({a.employeeId})
                        </p>
                        <p className="text-slate-600">
                          {a.quizTitle} · {a.setLabel}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-900 px-2.5 py-1 font-bold text-white">
                        {a.finalScore}%
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">
                Employee Topic Writing Submissions ({topicWrites.length})
              </h3>
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {topicWrites.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No saved topic writings yet.
                  </p>
                ) : (
                  topicWrites.map((tw) => (
                    <div
                      key={tw.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-900">
                          {tw.userName} · {tw.topicName}
                        </span>
                        <span className="text-indigo-700">
                          {tw.evaluation.totalScore}/100
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{tw.responseText}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
