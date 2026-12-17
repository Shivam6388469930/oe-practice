"use client";

import React, { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { AppUser, UserRole } from "@/lib/oe-types";
import { ShieldCheckIcon, SparklesIcon, UsersIcon } from "./Icons";

interface AuthPortalProps {
  organizationName: string;
  programTitle: string;
  onAuthenticated: (user: AppUser) => void;
}

interface HealthState {
  checked: boolean;
  ok: boolean;
  configured: boolean;
  error?: string;
  counts?: {
    users: number;
    topics: number;
    questions: number;
    surveys: number;
  };
}

export default function AuthPortal({
  organizationName,
  programTitle,
  onAuthenticated,
}: AuthPortalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [health, setHealth] = useState<HealthState>({
    checked: false,
    ok: false,
    configured: false,
  });

  // Login State
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register State
  const [role, setRole] = useState<UserRole>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState("Operations");
  const [regPassword, setRegPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then(async (r) => {
        const data = await r.json();
        if (!active) return;
        setHealth({
          checked: true,
          ok: Boolean(data.ok),
          configured: Boolean(data.configured),
          error: data.error,
          counts: data.counts,
        });
      })
      .catch(() => {
        if (!active) return;
        setHealth({
          checked: true,
          ok: false,
          configured: false,
          error: "Could not reach backend health endpoint.",
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !loginPassword) {
      setError("Please enter your Email / Employee ID and password.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const data = await apiRequest<{ user: AppUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password: loginPassword }),
      });
      onAuthenticated(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !email.trim() ||
      !employeeId.trim() ||
      regPassword.length < 4
    ) {
      setError(
        "Please fill Name, Email, Employee ID, and a Password (min 4 characters)."
      );
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const data = await apiRequest<{ user: AppUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          employeeId,
          department,
          role,
          password: regPassword,
        }),
      });
      onAuthenticated(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-indigo-50 px-4 py-10">
      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Feature Highlight */}
        <div className="flex flex-col justify-between bg-slate-900 p-8 text-white lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
              <SparklesIcon className="h-3.5 w-3.5" />
              {organizationName}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight">
              {programTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Full-stack MongoDB Atlas OE training hub: topic-wise practice,
              3-set shuffled quizzes, live embedded pulse surveys, and real-time
              writing evaluation.
            </p>

            <ul className="mt-6 space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                <span>
                  <strong className="text-white">MongoDB Atlas Backend:</strong>{" "}
                  All users, topics, Set A/B/C questions, surveys, and employee
                  quiz records live in MongoDB Atlas.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
                <span>
                  <strong className="text-white">Admin Studio:</strong> Add
                  topics, seed/import question sets, create live surveys, and
                  assign topic focus per employee.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                <span>
                  <strong className="text-white">Employee Practice:</strong>{" "}
                  Topic-wise quizzes, live writing rubric, custom quiz builder,
                  and live survey polls (no certificates).
                </span>
              </li>
            </ul>
          </div>

          {/* MongoDB Atlas Status */}
          <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-800/80 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                MongoDB Atlas Status
              </p>
              {health.checked && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    health.ok
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {health.ok ? "Connected" : "Setup Needed"}
                </span>
              )}
            </div>

            {!health.checked ? (
              <p className="mt-2 text-xs text-slate-400">
                Checking Atlas connection...
              </p>
            ) : health.ok ? (
              <p className="mt-2 text-xs text-slate-300">
                Database ready · {health.counts?.users ?? 0} users ·{" "}
                {health.counts?.topics ?? 0} topics ·{" "}
                {health.counts?.questions ?? 0} questions ·{" "}
                {health.counts?.surveys ?? 0} surveys
              </p>
            ) : (
              <div className="mt-2 space-y-1 text-[11px] text-amber-200">
                <p>{health.error}</p>
                <p className="text-slate-400">
                  Update <code className="text-slate-200">.env.local</code> with
                  your Atlas <code className="text-slate-200">MONGODB_URI</code>
                  , then optionally run{" "}
                  <code className="text-slate-200">npm run seed</code>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Login / Register Forms */}
        <div className="p-8 lg:col-span-7">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Register Account
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Welcome Back
                </h2>
                <p className="text-xs text-slate-500">
                  Sign in with your registered Email or Employee/Admin ID.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Email or Employee ID
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g., emp@oe.local or EMP-104"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? "Signing In..." : "Sign In to Platform →"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create Account in MongoDB Atlas
                </h2>
                <p className="text-xs text-slate-500">
                  Register as an Employee (User) or Admin / Trainer.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                    role === "user"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <UsersIcon className="h-4 w-4" />
                  Employee (User)
                </button>
                <button
                  type="button"
                  onClick={() => setRole("admin")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                    role === "admin"
                      ? "border-amber-600 bg-amber-50 text-amber-900"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <ShieldCheckIcon className="h-4 w-4" />
                  Admin / Trainer
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Rahul Verma"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Employee / Admin ID *
                  </label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder={role === "admin" ? "ADM-002" : "EMP-205"}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Quality / Operations"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Password (min 4 chars) *
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting
                  ? "Creating Account..."
                  : "Register & Enter Platform →"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
