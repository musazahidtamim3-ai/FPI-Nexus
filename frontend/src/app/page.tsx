"use client";

import { Button } from "@heroui/react";
import {
  ArrowRight,
  Database,
  Globe,
  GraduationCap,
  LogIn,
  RefreshCw,
  Server,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { getDashboardPathForUser, useAuth } from "@/context/AuthContext";
import { useHealth } from "@/hooks/useHealth";

export default function HomePage() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data, isLoading, isError, error, refetch, isFetching } = useHealth();

  const portalName = user
    ? `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal`
    : null;

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#f2f6fb] text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Subtle Ambient Light Fields */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[500px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-300/30 via-indigo-200/25 to-sky-300/30 blur-[130px]" />
      <div className="pointer-events-none absolute right-[-8%] bottom-[-12%] h-[420px] w-[420px] rounded-full bg-blue-400/20 blur-[120px]" />


      {/* Center Focused Entry Gateway (No Card Box) */}
      <section className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-6 my-auto text-center">
        {/* Institutional Eyebrow Pill */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
          <span>Feni Government Polytechnic Institute</span>
        </div>

        {/* Clear Welcome Title */}
        <h1 className="font-heading text-4xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-[54px]">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-[#2563EB] to-indigo-600 bg-clip-text text-transparent">
            FPI NEXUS
          </span>
        </h1>

        {/* Clear Instruction Subtitle */}
        <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
          Centralized Institute Management System. Please sign in with your
          institutional credentials to access your dashboard.
        </p>

        {/* Unmistakable Primary Action CTA */}
        <div className="mt-8 flex flex-col items-center gap-3">
          {isAuthLoading ? (
            <div className="h-12 w-56 animate-pulse rounded-xl bg-slate-900/10" />
          ) : isAuthenticated && user ? (
            <>
              <Button
                as={Link}
                href={getDashboardPathForUser(user)}
                color="primary"
                size="lg"
                className="h-12 rounded-xl bg-gradient-to-r from-[#2563EB] to-indigo-600 px-8 text-base font-semibold text-white shadow-[0_12px_28px_-6px_rgba(37,99,235,0.45)] transition-all hover:brightness-105 active:scale-[0.99]"
                endContent={<ArrowRight className="h-4 w-4" />}
              >
                Continue to {portalName}
              </Button>
              <p className="text-xs text-slate-500">
                Signed in as <span className="font-medium text-slate-700">{user.email}</span>
              </p>
            </>
          ) : (
            <>
              <Button
                as={Link}
                href="/login"
                color="primary"
                size="lg"
                className="h-12 rounded-xl bg-gradient-to-r from-[#2563EB] to-indigo-600 px-8 text-base font-semibold text-white shadow-[0_12px_28px_-6px_rgba(37,99,235,0.45)] transition-all hover:brightness-105 active:scale-[0.99]"
                startContent={<LogIn className="h-4 w-4" />}
                endContent={<ArrowRight className="h-4 w-4" />}
              >
                Sign In to Your Portal
              </Button>
              <p className="text-xs text-slate-500">
                Admin, Faculty &amp; Student accounts are routed automatically
              </p>
            </>
          )}
        </div>
      </section>

      {/* Bottom Glass Status & Telemetry Bar (Subtle, Non-Competing) */}
      <footer className="relative z-10 border-t border-white/80 bg-white/55 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-3.5 text-xs text-slate-600 sm:flex-row">
          {/* Left: Live System Telemetry */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <div className="inline-flex items-center gap-2 font-medium text-slate-800">
              <span className="relative flex h-2 w-2">
                {!isLoading && !isError && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${isLoading
                      ? "bg-slate-400"
                      : isError
                        ? "bg-red-500"
                        : "bg-emerald-500"
                    }`}
                />
              </span>
              <span>
                {isLoading
                  ? "Checking System..."
                  : isError
                    ? "Backend Offline"
                    : "System Online"}
              </span>
            </div>

            {isError ? (
              <span className="text-red-600">
                ({error instanceof Error ? error.message : "Network error"})
              </span>
            ) : data ? (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="text-slate-300">|</span>
                <span className="inline-flex items-center gap-1">
                  <Server className="h-3 w-3 text-blue-600" />
                  {data.data.service}
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Database className="h-3 w-3 text-indigo-600" />
                  {data.data.database}
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 capitalize">
                  <Globe className="h-3 w-3 text-emerald-600" />
                  {data.data.environment}
                </span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void refetch()}
              aria-label="Recheck backend health"
              title="Recheck Health"
              className="inline-flex items-center gap-1 rounded-md border border-slate-900/10 bg-white/70 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
            >
              <RefreshCw
                className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`}
              />
              <span>Recheck</span>
            </button>
          </div>

          {/* Right: Access Policy */}
          <span className="text-[11px] text-slate-500">
            Role-Based Access Control • FPI Administration
          </span>
        </div>
      </footer>
    </main>
  );
}