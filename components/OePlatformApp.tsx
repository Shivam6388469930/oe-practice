"use client";

import React, { useState, useSyncExternalStore } from "react";
import {
  adminSeedTrainingData,
  loadAttempts,
  loadMcqs,
  loadPresets,
  loadSessionUser,
  loadSettings,
  loadSurveyResponses,
  loadSurveys,
  loadTopicWrites,
  loadTopics,
  loadUsers,
  loadWritingPrompts,
  saveAttempts,
  saveMcqs,
  savePresets,
  saveSessionUser,
  saveSettings,
  saveSurveyResponses,
  saveSurveys,
  saveTopicWrites,
  saveTopics,
  saveUsers,
  saveWritingPrompts,
} from "@/lib/oe-storage";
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
  WritingPrompt,
} from "@/lib/oe-types";
import AdminStudio from "./AdminStudio";
import AuthPortal from "./AuthPortal";
import EmployeeQuizManager from "./EmployeeQuizManager";
import {
  BookOpenIcon,
  LayersIcon,
  LogOutIcon,
  PollIcon,
  ShieldCheckIcon,
  SlidersIcon,
} from "./Icons";
import LiveSurveyBoard from "./LiveSurveyWidget";
import PracticeStudio from "./PracticeStudio";

type AppTab = "practice" | "quizzes" | "surveys" | "admin";

const emptySubscribe = () => () => {};

export default function OePlatformApp() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-600 shadow-sm">
          Loading OE Writing Practice Platform...
        </div>
      </div>
    );
  }

  return <OePlatformInner />;
}

function OePlatformInner() {
  const [users, setUsers] = useState<AppUser[]>(() => loadUsers());
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() =>
    loadSessionUser()
  );
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    const u = loadSessionUser();
    return u?.role === "admin" ? "admin" : "practice";
  });

  const [settings, setSettings] = useState<PlatformSettings>(() =>
    loadSettings()
  );
  const [topics, setTopics] = useState<OeTopic[]>(() => loadTopics());
  const [mcqs, setMcqs] = useState<McqQuestion[]>(() => loadMcqs());
  const [writingPrompts, setWritingPrompts] = useState<WritingPrompt[]>(() =>
    loadWritingPrompts()
  );
  const [surveys, setSurveys] = useState<LiveSurveyQuestion[]>(() =>
    loadSurveys()
  );
  const [surveyResponses, setSurveyResponses] = useState<LiveSurveyResponse[]>(
    () => loadSurveyResponses()
  );
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() =>
    loadAttempts()
  );
  const [presets, setPresets] = useState<EmployeeQuizPreset[]>(() =>
    loadPresets()
  );
  const [topicWrites, setTopicWrites] = useState<TopicWriteSubmission[]>(() =>
    loadTopicWrites()
  );

  const handleAuthenticated = (user: AppUser, updatedUsers?: AppUser[]) => {
    if (updatedUsers) setUsers(updatedUsers);
    setCurrentUser(user);
    setActiveTab(user.role === "admin" ? "admin" : "practice");
  };

  const handleLogout = () => {
    saveSessionUser(null);
    setCurrentUser(null);
  };

  if (!currentUser) {
    return (
      <AuthPortal
        organizationName={settings.organizationName}
        programTitle={settings.programTitle}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  // ==================== HANDLERS ====================
  const handleUpdateSettings = (next: PlatformSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleSeedData = (mode: "merge" | "reset") => {
    const seeded = adminSeedTrainingData(mode);
    setTopics(seeded.topics);
    setMcqs(seeded.mcqs);
    setWritingPrompts(seeded.writingPrompts);
    setSurveys(seeded.surveys);
  };

  const handleAddMcq = (q: McqQuestion) => {
    const next = [q, ...mcqs];
    setMcqs(next);
    saveMcqs(next);
  };

  const handleBulkImportMcqs = (qs: McqQuestion[]) => {
    const next = [...qs, ...mcqs];
    setMcqs(next);
    saveMcqs(next);
  };

  const handleDeleteMcq = (id: string) => {
    const next = mcqs.filter((q) => q.id !== id);
    setMcqs(next);
    saveMcqs(next);
  };

  const handleAddTopic = (t: OeTopic) => {
    const next = [...topics, t];
    setTopics(next);
    saveTopics(next);
  };

  const handleDeleteTopic = (id: string) => {
    const next = topics.filter((t) => t.id !== id);
    setTopics(next);
    saveTopics(next);
  };

  const handleAddWritingPrompt = (p: WritingPrompt) => {
    const next = [p, ...writingPrompts];
    setWritingPrompts(next);
    saveWritingPrompts(next);
  };

  const handleDeleteWritingPrompt = (id: string) => {
    const next = writingPrompts.filter((p) => p.id !== id);
    setWritingPrompts(next);
    saveWritingPrompts(next);
  };

  const handleAddSurvey = (s: LiveSurveyQuestion) => {
    const next = [s, ...surveys];
    setSurveys(next);
    saveSurveys(next);
  };

  const handleToggleSurvey = (id: string, field: "active" | "embedInQuiz") => {
    const next = surveys.map((s) =>
      s.id === id ? { ...s, [field]: !s[field] } : s
    );
    setSurveys(next);
    saveSurveys(next);
  };

  const handleDeleteSurvey = (id: string) => {
    const next = surveys.filter((s) => s.id !== id);
    setSurveys(next);
    saveSurveys(next);
  };

  const handleSubmitSurveyResponse = (resp: LiveSurveyResponse) => {
    // Update existing response for same user+survey (for pulse/rating) or append for open
    const targetSurvey = surveys.find((s) => s.id === resp.surveyId);
    let next: LiveSurveyResponse[];
    if (targetSurvey?.surveyType === "open") {
      next = [resp, ...surveyResponses];
    } else {
      const filtered = surveyResponses.filter(
        (r) => !(r.surveyId === resp.surveyId && r.userId === resp.userId)
      );
      next = [resp, ...filtered];
    }
    setSurveyResponses(next);
    saveSurveyResponses(next);
  };

  const handleRecordAttempt = (attempt: AttemptRecord) => {
    const next = [attempt, ...attempts];
    setAttempts(next);
    saveAttempts(next);
  };

  const handleDeleteAttempt = (attemptId: string) => {
    const next = attempts.filter((a) => a.attemptId !== attemptId);
    setAttempts(next);
    saveAttempts(next);
  };

  const handleClearAttempts = () => {
    setAttempts([]);
    saveAttempts([]);
  };

  const handleSavePreset = (preset: EmployeeQuizPreset) => {
    const next = [preset, ...presets];
    setPresets(next);
    savePresets(next);
  };

  const handleDeletePreset = (presetId: string) => {
    const next = presets.filter((p) => p.id !== presetId);
    setPresets(next);
    savePresets(next);
  };

  const handleSaveTopicWrite = (submission: TopicWriteSubmission) => {
    const next = [submission, ...topicWrites];
    setTopicWrites(next);
    saveTopicWrites(next);
  };

  const handleToggleUserTopicAssignment = (userId: string, topicId: string) => {
    const nextUsers = users.map((u) => {
      if (u.id !== userId) return u;
      const existing = u.assignedTopicIds ?? [];
      const updatedTopics = existing.includes(topicId)
        ? existing.filter((id) => id !== topicId)
        : [...existing, topicId];
      return { ...u, assignedTopicIds: updatedTopics };
    });
    setUsers(nextUsers);
    saveUsers(nextUsers);
    if (currentUser.id === userId) {
      const updatedMe = nextUsers.find((u) => u.id === userId);
      if (updatedMe) setCurrentUser(updatedMe);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-indigo-400 shadow-sm">
              <ShieldCheckIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                {settings.programTitle}
              </h1>
              <p className="text-xs text-slate-500">
                {settings.organizationName} · Topic-Wise Training &amp; Live
                Surveys
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap items-center gap-1.5">
              {currentUser.role === "admin" && (
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    activeTab === "admin"
                      ? "bg-amber-500 text-slate-950 shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <SlidersIcon className="h-4 w-4" />
                  Admin Studio
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab("practice")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  activeTab === "practice"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <BookOpenIcon className="h-4 w-4" />
                Topic Practice &amp; Write
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("quizzes")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  activeTab === "quizzes"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <LayersIcon className="h-4 w-4" />
                My Quizzes
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("surveys")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  activeTab === "surveys"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <PollIcon className="h-4 w-4" />
                Live Surveys
              </button>
            </nav>

            {/* User Badge + Logout */}
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-900">
                  {currentUser.name}
                </p>
                <p className="text-[10px] font-semibold uppercase text-slate-500">
                  {currentUser.role === "admin" ? "Admin" : "Employee"} ·{" "}
                  {currentUser.employeeId}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <LogOutIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {activeTab === "admin" && currentUser.role === "admin" && (
          <AdminStudio
            currentUser={currentUser}
            settings={settings}
            users={users}
            topics={topics}
            mcqs={mcqs}
            writingPrompts={writingPrompts}
            surveys={surveys}
            surveyResponses={surveyResponses}
            attempts={attempts}
            topicWrites={topicWrites}
            onUpdateSettings={handleUpdateSettings}
            onSeedData={handleSeedData}
            onAddMcq={handleAddMcq}
            onBulkImportMcqs={handleBulkImportMcqs}
            onDeleteMcq={handleDeleteMcq}
            onAddTopic={handleAddTopic}
            onDeleteTopic={handleDeleteTopic}
            onAddWritingPrompt={handleAddWritingPrompt}
            onDeleteWritingPrompt={handleDeleteWritingPrompt}
            onAddSurvey={handleAddSurvey}
            onToggleSurvey={handleToggleSurvey}
            onDeleteSurvey={handleDeleteSurvey}
            onToggleUserTopicAssignment={handleToggleUserTopicAssignment}
            onClearAttempts={handleClearAttempts}
          />
        )}

        {activeTab === "practice" && (
          <PracticeStudio
            key={`${mcqs.length}-${topics.length}`}
            currentUser={currentUser}
            topics={topics}
            allMcqs={mcqs}
            writingPrompts={writingPrompts}
            surveys={surveys}
            surveyResponses={surveyResponses}
            topicWrites={topicWrites}
            settings={settings}
            onSubmitSurveyResponse={handleSubmitSurveyResponse}
            onSaveTopicWrite={handleSaveTopicWrite}
            onGoToQuizManager={() => setActiveTab("quizzes")}
          />
        )}

        {activeTab === "quizzes" && (
          <EmployeeQuizManager
            currentUser={currentUser}
            topics={topics}
            allMcqs={mcqs}
            writingPrompts={writingPrompts}
            surveys={surveys}
            surveyResponses={surveyResponses}
            settings={settings}
            attempts={attempts}
            presets={presets}
            onRecordAttempt={handleRecordAttempt}
            onDeleteAttempt={handleDeleteAttempt}
            onSavePreset={handleSavePreset}
            onDeletePreset={handleDeletePreset}
            onSubmitSurveyResponse={handleSubmitSurveyResponse}
          />
        )}

        {activeTab === "surveys" && (
          <LiveSurveyBoard
            surveys={surveys}
            responses={surveyResponses}
            topics={topics}
            currentUser={currentUser}
            onSubmitResponse={handleSubmitSurveyResponse}
          />
        )}
      </main>
    </div>
  );
}
