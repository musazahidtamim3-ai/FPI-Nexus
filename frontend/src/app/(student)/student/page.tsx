
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Award,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  Megaphone,
  TrendingUp,
} from "lucide-react";
import {
  studentService,
  StudentOverview,
} from "@/services/student.service";

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-slate-900">
        {value}
      </h3>

      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

export default function StudentDashboard() {
  const { data, isLoading, isError, error } = useQuery<StudentOverview>({
    queryKey: ["student-overview"],
    queryFn: studentService.getOverview,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
        <p className="font-semibold text-red-600">
          Unable to load dashboard
        </p>
        <p className="mt-2 text-sm text-slate-500">
          {error instanceof Error
            ? error.message
            : "Please try again later."}
        </p>
      </div>
    );
  }

  const attendance = data.attendance;
  const performance = data.performance;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 to-purple-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-violet-100">
              STUDENT PORTAL
            </p>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Welcome to FPI NEXUS
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
              Keep track of your academic progress, attendance,
              examinations and study activities.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
                Semester {data.student.semester}
              </span>

              <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
                {performance.totalResults} Published Results
              </span>
            </div>
          </div>

          <div className="hidden rounded-2xl bg-white/10 p-5 sm:block">
            <GraduationCap size={64} strokeWidth={1.3} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <SectionTitle
          title="Academic Overview"
          subtitle="Your academic performance at a glance."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Attendance Rate"
            value={`${attendance.attendanceRate}%`}
            subtitle={`${attendance.present} present · ${attendance.absent} absent`}
            icon={Activity}
          />

          <StatCard
            title="Average GPA"
            value={performance.averageGpa.toFixed(2)}
            subtitle={`${performance.totalResults} published results`}
            icon={Award}
          />

          <StatCard
            title="Average Percentage"
            value={`${performance.averagePercentage}%`}
            subtitle={`${performance.passed} passed · ${performance.failed} failed`}
            icon={TrendingUp}
          />

          <StatCard
            title="Upcoming Exams"
            value={data.upcomingExams.length}
            subtitle="Scheduled examinations"
            icon={CalendarDays}
          />
        </div>
      </section>

      {/* Attendance and Performance */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Attendance Summary"
            subtitle="Your overall attendance record."
          />

          <div className="mt-6 flex items-center gap-6">
            <div
              className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#7c3aed ${attendance.attendanceRate * 3.6
                  }deg, #ede9fe 0deg)`,
              }}
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white">
                <span className="text-2xl font-bold text-slate-900">
                  {attendance.attendanceRate}%
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              {[
                { label: "Present", value: attendance.present, color: "bg-violet-600" },
                { label: "Late", value: attendance.late, color: "bg-amber-500" },
                { label: "Absent", value: attendance.absent, color: "bg-red-500" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                    {item.label}
                  </div>
                  <span className="font-semibold text-slate-900">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Total attendance records: {attendance.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Academic Performance"
            subtitle="Your published examination results."
          />

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">Passed</p>
              <h3 className="mt-2 text-3xl font-bold text-emerald-700">
                {performance.passed}
              </h3>
            </div>

            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-sm text-red-700">Failed</p>
              <h3 className="mt-2 text-3xl font-bold text-red-700">
                {performance.failed}
              </h3>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-500">
              Average GPA
            </span>
            <span className="text-lg font-bold text-violet-700">
              {performance.averageGpa.toFixed(2)}
            </span>
          </div>
        </div>
      </section>

      {/* Upcoming Exams and Routine */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Upcoming Examinations"
            subtitle="Your next scheduled examinations."
          />

          {data.upcomingExams.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
              No upcoming examinations.
            </p>
          ) : (
            <div className="space-y-3">
              {data.upcomingExams.map((exam) => (
                <div
                  key={exam._id}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-4"
                >
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <CalendarDays size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-800">
                      {exam.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {exam.examType || "Examination"}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs font-semibold text-violet-700">
                    {formatDate(exam.startDate)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Class Routine"
            subtitle="Your scheduled classes."
          />

          {data.routine.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
              No routine available.
            </p>
          ) : (
            <div className="space-y-3">
              {data.routine.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-4"
                >
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <Clock3 size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-800">
                      {item.subject?.name || "Subject unavailable"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.dayOfWeek}
                      {item.teacher?.user?.fullName
                        ? ` · ${item.teacher.user.fullName}`
                        : ""}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs font-semibold text-violet-700">
                    {item.startTime} - {item.endTime}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Notices */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <SectionTitle
          title="Recent Notices"
          subtitle="Important announcements for students."
        />

        {data.recentNotices.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            No recent notices.
          </p>
        ) : (
          <div className="space-y-3">
            {data.recentNotices.map((notice) => (
              <div
                key={notice._id}
                className="flex gap-4 rounded-xl border border-slate-100 p-4"
              >
                <div className="h-fit rounded-xl bg-violet-50 p-3 text-violet-600">
                  <Megaphone size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-800">
                    {notice.title}
                  </h3>

                  {notice.content && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {notice.content}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-slate-400">
                    {formatDate(notice.publishedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
