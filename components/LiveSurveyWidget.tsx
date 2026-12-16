"use client";

import React, { useMemo, useState } from "react";
import {
  AppUser,
  LiveSurveyQuestion,
  LiveSurveyResponse,
  OeTopic,
} from "@/lib/oe-types";
import { CheckCircleIcon, PollIcon } from "./Icons";

interface LiveSurveyCardProps {
  survey: LiveSurveyQuestion;
  currentUser: AppUser;
  responses: LiveSurveyResponse[];
  topics: OeTopic[];
  compact?: boolean;
  onSubmitResponse: (resp: LiveSurveyResponse) => void;
}

function createSurveyResponseId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sr-${crypto.randomUUID()}`;
  }
  return `sr-${Math.floor(Math.random() * 1_000_000)}`;
}

export function LiveSurveyCard({
  survey,
  currentUser,
  responses,
  topics,
  compact = false,
  onSubmitResponse,
}: LiveSurveyCardProps) {
  const surveyResponses = useMemo(
    () => responses.filter((r) => r.surveyId === survey.id),
    [responses, survey.id]
  );

  const userExisting = useMemo(
    () => surveyResponses.find((r) => r.userId === currentUser.id),
    [surveyResponses, currentUser.id]
  );

  const [openText, setOpenText] = useState("");

  const topicName = topics.find((t) => t.id === survey.topicId)?.name;

  const submitVote = (answer: string, rating?: number) => {
    const record: LiveSurveyResponse = {
      id: createSurveyResponseId(),
      surveyId: survey.id,
      userId: currentUser.id,
      userName: currentUser.name,
      employeeId: currentUser.employeeId,
      answer,
      rating,
      submittedAt: new Date().toISOString(),
    };
    onSubmitResponse(record);
    setOpenText("");
  };

  const averageRating = useMemo(() => {
    const rated = surveyResponses.filter((r) => typeof r.rating === "number");
    if (rated.length === 0) return null;
    const sum = rated.reduce((s, r) => s + (r.rating ?? 0), 0);
    return (sum / rated.length).toFixed(1);
  }, [surveyResponses]);

  return (
    <div
      className={`rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 shadow-sm ${
        compact ? "p-4" : "p-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
            <PollIcon className="h-3 w-3" />
            Live Survey
          </span>
          {topicName && (
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
              {topicName}
            </span>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {surveyResponses.length} live response
          {surveyResponses.length === 1 ? "" : "s"}
        </span>
      </div>

      <h4 className="mt-2.5 text-sm font-bold text-slate-900">
        {survey.question}
      </h4>

      {/* Survey Input */}
      {survey.surveyType === "rating" && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5].map((num) => {
              const selected = userExisting?.rating === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => submitVote(`${num} / 5`, num)}
                  className={`flex h-9 w-12 items-center justify-center rounded-xl border text-xs font-bold transition ${
                    selected
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                  }`}
                >
                  {num} ★
                </button>
              );
            })}
            {averageRating && (
              <span className="ml-2 text-xs font-bold text-indigo-700">
                Live Avg: {averageRating} / 5.0
              </span>
            )}
          </div>
          {surveyResponses.length > 0 && (
            <div className="space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = surveyResponses.filter(
                  (r) => r.rating === star
                ).length;
                const pct = Math.round((count / surveyResponses.length) * 100);
                return (
                  <div key={star} className="flex items-center gap-2 text-[11px]">
                    <span className="w-8 font-semibold text-slate-600">
                      {star} ★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-12 text-right font-semibold text-slate-600">
                      {pct}% ({count})
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {survey.surveyType === "pulse" && survey.options && (
        <div className="mt-3 space-y-2">
          {survey.options.map((opt) => {
            const votes = surveyResponses.filter((r) => r.answer === opt).length;
            const pct =
              surveyResponses.length > 0
                ? Math.round((votes / surveyResponses.length) * 100)
                : 0;
            const isMine = userExisting?.answer === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => submitVote(opt)}
                className={`relative w-full overflow-hidden rounded-xl border p-2.5 text-left transition ${
                  isMine
                    ? "border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600"
                    : "border-slate-200 bg-white hover:border-indigo-300"
                }`}
              >
                <div
                  className="absolute inset-y-0 left-0 bg-indigo-100/70 transition-all"
                  style={{ width: `${pct}%` }}
                />
                <div className="relative flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                    {isMine && (
                      <CheckCircleIcon className="h-3.5 w-3.5 text-indigo-600" />
                    )}
                    {opt}
                  </span>
                  <span className="font-bold text-slate-700">
                    {pct}% ({votes})
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {survey.surveyType === "open" && (
        <div className="mt-3 space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={openText}
              onChange={(e) => setOpenText(e.target.value)}
              placeholder="Share your response in real time..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={!openText.trim()}
              onClick={() => submitVote(openText.trim())}
              className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
            >
              Submit
            </button>
          </div>
          {surveyResponses.length > 0 && (
            <div className="max-h-32 space-y-1.5 overflow-y-auto">
              {surveyResponses.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700"
                >
                  <span className="font-bold text-slate-900">
                    {r.userName}:
                  </span>{" "}
                  {r.answer}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface LiveSurveyBoardProps {
  surveys: LiveSurveyQuestion[];
  responses: LiveSurveyResponse[];
  topics: OeTopic[];
  currentUser: AppUser;
  onSubmitResponse: (resp: LiveSurveyResponse) => void;
}

export default function LiveSurveyBoard({
  surveys,
  responses,
  topics,
  currentUser,
  onSubmitResponse,
}: LiveSurveyBoardProps) {
  const activeSurveys = surveys.filter((s) => s.active);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <PollIcon className="h-3.5 w-3.5" />
          Live Training Surveys &amp; Pulse Results
        </div>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          Real-Time Training Survey Board
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Vote in active surveys created by Admins—also embedded directly inside
          your practice and quiz sessions. Results update immediately.
        </p>
      </div>

      {activeSurveys.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No active live surveys right now. Admins can add new survey questions
          from Admin Studio.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {activeSurveys.map((survey) => (
            <LiveSurveyCard
              key={survey.id}
              survey={survey}
              currentUser={currentUser}
              responses={responses}
              topics={topics}
              onSubmitResponse={onSubmitResponse}
            />
          ))}
        </div>
      )}
    </div>
  );
}
