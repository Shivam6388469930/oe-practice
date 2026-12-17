"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { DEFAULT_SETTINGS } from "@/lib/oe-sampling";
import {
  AppUser,
  AttemptRecord,
  BootstrapPayload,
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

export default function OePlatformApp() {
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string>("");
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>("practice");

  const [users, setUsers] = useState<AppUser[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [topics, setTopics] = useState<OeTopic[]>([]);
  const [mcqs, setMcqs] = useState<McqQuestion[]>([]);
  const [writingPrompts, setWritingPrompts] = useState<WritingPrompt[]>([]);
  const [surveys, setSurveys] = useState<LiveSurveyQuestion[]>([]);
  const [surveyResponses, setSurveyResponses] = useState<LiveSurveyResponse[]>(
    []
  );
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [presets, setPresets] = useState<EmployeeQuizPreset[]>([]);
  const [topicWrites, setTopicWrites] = useState<TopicWriteSubmission[]>([]);

  const applyBootstrap = useCallback((boot: BootstrapPayload) => {
    setCurrentUser(boot.user);
    setSettings(boot.settings);
    setTopics(boot.topics);
    setMcqs(boot.mcqs);
    setWritingPrompts(boot.writingPrompts);
    setSurveys(boot.surveys);
    setSurveyResponses(boot.surveyResponses);
    setAttempts(boot.attempts);
    setPresets(boot.presets);
    setTopicWrites(boot.topicWrites);
    setUsers(boot.users);
    setActiveTab(boot.user.role === "admin" ? "admin" : "practice");
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setApiError("");
    try {
      const me = await apiRequest<{ user: AppUser | null }>("/api/auth/me");
      if (!me.user) {
        setCurrentUser(null);
        return;
      }
      const boot = await apiRequest<BootstrapPayload>("/api/bootstrap");
      applyBootstrap(boot);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Failed to connect to MongoDB Atlas."
      );
    } finally {
      setLoading(false);
    }
  }, [applyBootstrap]);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{ user: AppUser | null }>("/api/auth/me")
      .then(async (me) => {
        if (cancelled) return;
        if (!me.user) {
          setCurrentUser(null);
          return;
        }
        const boot = await apiRequest<BootstrapPayload>("/api/bootstrap");
        if (!cancelled) applyBootstrap(boot);
      })
      .catch((err) => {
        if (!cancelled) {
          setApiError(
            err instanceof Error
              ? err.message
              : "Failed to connect to MongoDB Atlas."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [applyBootstrap]);

  const handleAuthenticated = async (user: AppUser) => {
    setCurrentUser(user);
    await loadWorkspace();
  };

  const handleLogout = async () => {
    await apiRequest("/api/auth/logout", { method: "POST" }).catch(() => { });
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-600 shadow-sm">
          Loading...
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthPortal
        organizationName={settings.organizationName}
        programTitle={settings.programTitle}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  // ==================== API-BACKED MUTATIONS ====================
  const notifyError = (err: unknown) => {
    const msg = err instanceof Error ? err.message : "Database request failed.";
    setApiError(msg);
    window.setTimeout(() => setApiError(""), 5000);
  };

  const handleUpdateSettings = async (next: PlatformSettings) => {
    setSettings(next);
    try {
      await apiRequest("/api/settings", {
        method: "PUT",
        body: JSON.stringify(next),
      });
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddMcq = async (q: McqQuestion) => {
    try {
      const res = await apiRequest<{ questions: McqQuestion[] }>(
        "/api/questions",
        {
          method: "POST",
          body: JSON.stringify(q),
        }
      );
      setMcqs((prev) => [...res.questions, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleBulkImportMcqs = async (qs: McqQuestion[]) => {
    try {
      const res = await apiRequest<{ questions: McqQuestion[] }>(
        "/api/questions",
        {
          method: "POST",
          body: JSON.stringify({ questions: qs }),
        }
      );
      setMcqs((prev) => [...res.questions, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteMcq = async (id: string) => {
    try {
      await apiRequest(`/api/questions/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setMcqs((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddTopic = async (t: OeTopic) => {
    try {
      const res = await apiRequest<{ topic: OeTopic }>("/api/topics", {
        method: "POST",
        body: JSON.stringify(t),
      });
      setTopics((prev) => [...prev, res.topic]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteTopic = async (id: string) => {
    try {
      await apiRequest(`/api/topics/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setTopics((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddWritingPrompt = async (p: WritingPrompt) => {
    try {
      const res = await apiRequest<{ writingPrompt: WritingPrompt }>(
        "/api/writing-prompts",
        {
          method: "POST",
          body: JSON.stringify(p),
        }
      );
      setWritingPrompts((prev) => [res.writingPrompt, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteWritingPrompt = async (id: string) => {
    try {
      await apiRequest(`/api/writing-prompts/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setWritingPrompts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddSurvey = async (s: LiveSurveyQuestion) => {
    try {
      const res = await apiRequest<{ survey: LiveSurveyQuestion }>(
        "/api/surveys",
        {
          method: "POST",
          body: JSON.stringify(s),
        }
      );
      setSurveys((prev) => [res.survey, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleToggleSurvey = async (
    id: string,
    field: "active" | "embedInQuiz"
  ) => {
    try {
      const res = await apiRequest<{ survey: LiveSurveyQuestion }>(
        `/api/surveys/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ field }),
        }
      );
      setSurveys((prev) => prev.map((s) => (s.id === id ? res.survey : s)));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteSurvey = async (id: string) => {
    try {
      await apiRequest(`/api/surveys/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setSurveys((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSubmitSurveyResponse = async (resp: LiveSurveyResponse) => {
    try {
      const res = await apiRequest<{ surveyResponses: LiveSurveyResponse[] }>(
        "/api/survey-responses",
        {
          method: "POST",
          body: JSON.stringify({
            surveyId: resp.surveyId,
            answer: resp.answer,
            rating: resp.rating,
          }),
        }
      );
      setSurveyResponses(res.surveyResponses);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleRecordAttempt = async (attempt: AttemptRecord) => {
    try {
      const res = await apiRequest<{ attempt: AttemptRecord }>("/api/attempts", {
        method: "POST",
        body: JSON.stringify(attempt),
      });
      setAttempts((prev) => [res.attempt, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeleteAttempt = async (attemptId: string) => {
    try {
      await apiRequest(`/api/attempts/${encodeURIComponent(attemptId)}`, {
        method: "DELETE",
      });
      setAttempts((prev) => prev.filter((a) => a.attemptId !== attemptId));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleClearAttempts = async () => {
    try {
      await apiRequest("/api/attempts", { method: "DELETE" });
      setAttempts([]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSavePreset = async (preset: EmployeeQuizPreset) => {
    try {
      const res = await apiRequest<{ preset: EmployeeQuizPreset }>(
        "/api/presets",
        {
          method: "POST",
          body: JSON.stringify(preset),
        }
      );
      setPresets((prev) => [res.preset, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleDeletePreset = async (presetId: string) => {
    try {
      await apiRequest(`/api/presets/${encodeURIComponent(presetId)}`, {
        method: "DELETE",
      });
      setPresets((prev) => prev.filter((p) => p.id !== presetId));
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSaveTopicWrite = async (submission: TopicWriteSubmission) => {
    try {
      const res = await apiRequest<{ submission: TopicWriteSubmission }>(
        "/api/topic-writes",
        {
          method: "POST",
          body: JSON.stringify(submission),
        }
      );
      setTopicWrites((prev) => [res.submission, ...prev]);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleToggleUserTopicAssignment = async (
    userId: string,
    topicId: string
  ) => {
    try {
      const res = await apiRequest<{ user: AppUser }>(
        `/api/users/${encodeURIComponent(userId)}/topics`,
        {
          method: "PATCH",
          body: JSON.stringify({ topicId }),
        }
      );
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      if (currentUser.id === userId) {
        setCurrentUser(res.user);
      }
    } catch (err) {
      notifyError(err);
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
                {settings.organizationName} · MongoDB Atlas Backend
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap items-center gap-1.5">
              {currentUser.role === "admin" && (
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${activeTab === "admin"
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${activeTab === "practice"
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${activeTab === "quizzes"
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${activeTab === "surveys"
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
        {apiError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800">
            {apiError}
          </div>
        )}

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
