
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  GraduationCap,
  TrendingUp,
  Bell,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { Card, CardBody, CardHeader, Chip, Divider } from "@heroui/react";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PageSkeleton,
  StatCard,
} from "@/components/ui";
import {
  TeacherGradeDistributionChart,
  TeacherSubjectPerformanceChart,
} from "@/components/charts/TeacherCharts";
import { ChartCard } from "@/components/charts/AdminCharts";
import { formatDateShort } from "@/lib/constants";
import { teacherApi } from "@/services/teacher.service";

function getTodayName() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
  }).format(new Date()).toLowerCase();
}

function formatTime(time: string) {
  return time;
}

export default function TeacherDashboardPage() {
  const subjectsQuery = useQuery({
    queryKey: ["teacher", "subjects"],
    queryFn: () => teacherApi.getAssignedSubjects({ limit: 100 }),
  });

  const routineQuery = useQuery({
    queryKey: ["teacher", "routine"],
    queryFn: () => teacherApi.getRoutine(),
  });

  const noticesQuery = useQuery({
    queryKey: ["teacher", "notices"],
    queryFn: () => teacherApi.getNotices({ limit: 5 }),
  });

  const examsQuery = useQuery({
    queryKey: ["teacher", "exams"],
    queryFn: () => teacherApi.getExams({ limit: 100 }),
  });

  const analyticsQuery = useQuery({
    queryKey: ["teacher", "analytics"],
    queryFn: () => teacherApi.getAnalytics(),
  });

  const queries = [
    subjectsQuery,
    routineQuery,
    noticesQuery,
    examsQuery,
    analyticsQuery,
  ];

  if (queries.some((query) => query.isLoading)) {
    return <PageSkeleton />;
  }

  const failedQuery = queries.find((query) => query.isError);

  if (failedQuery) {
    return (
      <section className="space-y-6">
        <PageHeader
          role="teacher"
          title="Teacher Dashboard"
          description="Your teaching activities and academic overview."
        />
        <ErrorState
          message={
            failedQuery.error instanceof Error
              ? failedQuery.error.message
              : "Failed to load teacher dashboard."
          }
          onRetry={() => {
            queries.forEach((query) => void query.refetch());
          }}
        />
      </section>
    );
  }

  const subjects = subjectsQuery.data?.data ?? [];
  const routine = routineQuery.data?.data ?? [];
  const notices = noticesQuery.data?.data ?? [];
  const exams = examsQuery.data?.data ?? [];
  const analytics = analyticsQuery.data?.data;

  if (!analytics) {
    return (
      <ErrorState
        message="Teacher analytics data is unavailable."
        onRetry={() => void analyticsQuery.refetch()}
      />
    );
  }

  const today = getTodayName();

  const todayClasses = routine.filter(
    (item) => item.dayOfWeek.toLowerCase() === today
  );

  const upcomingExams = exams.filter(
    (exam) => new Date(exam.startDate).getTime() >= Date.now()
  );

  const sortedTodayClasses = [...todayClasses].sort((a, b) =>
    a.startTime.localeCompare(b.startTime)
  );

  return (
    <section className="space-y-6">
      <PageHeader
        role="teacher"
        title="Teacher Dashboard"
        description="Your teaching activities, assigned subjects, and academic performance."
        actions={
          <Chip
            color="success"
            variant="flat"
            startContent={<Calendar className="h-3.5 w-3.5" />}
          >
            {new Date().toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </Chip>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          role="teacher"
          label="Assigned Subjects"
          value={subjects.length}
          helperText="Active teaching assignments"
          icon={<BookOpen className="h-5 w-5" />}
        />

        <StatCard
          role="teacher"
          label="Classes Today"
          value={todayClasses.length}
          helperText="Scheduled classes for today"
          icon={<ClipboardCheck className="h-5 w-5" />}
        />

        <StatCard
          role="teacher"
          label="Upcoming Exams"
          value={upcomingExams.length}
          helperText="Assigned upcoming examinations"
          icon={<GraduationCap className="h-5 w-5" />}
        />

        <StatCard
          role="teacher"
          label="Average Performance"
          value={`${analytics.summary.averagePercentage}%`}
          helperText={`Average GPA: ${analytics.summary.averageGpa}`}
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TeacherGradeDistributionChart
          data={analytics.gradeDistribution}
        />

        <TeacherSubjectPerformanceChart
          data={analytics.subjectPerformance}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex items-center justify-between px-5 pt-4 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#0D9488]" />
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Today&apos;s Routine
              </h3>
            </div>
            <Link
              href="/teacher/routine"
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <Divider />
          <CardBody className="p-4">
            {sortedTodayClasses.length === 0 ? (
              <EmptyState
                title="No classes scheduled today"
                description="Your scheduled classes will appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {sortedTodayClasses.slice(0, 5).map((item) => (
                  <div
                    key={item._id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.subject.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.subject.code} • {item.department.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Room: {item.room}
                      </p>
                    </div>
                    <Chip size="sm" color="success" variant="flat">
                      {formatTime(item.startTime)} - {formatTime(item.endTime)}
                    </Chip>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex items-center justify-between px-5 pt-4 pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#0D9488]" />
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Recent Notices
              </h3>
            </div>
            <Link
              href="/teacher/notices"
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <Divider />
          <CardBody className="p-4">
            {notices.length === 0 ? (
              <EmptyState
                title="No notices available"
                description="Relevant institute notices will appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {notices.slice(0, 5).map((notice) => (
                  <div
                    key={notice._id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {notice.title}
                      </p>
                      <p className="line-clamp-2 text-xs text-slate-500">
                        {notice.content}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDateShort(notice.createdAt)}
                      </p>
                    </div>
                    <Chip
                      size="sm"
                      color={notice.isPublished ? "success" : "default"}
                      variant="flat"
                    >
                      {notice.isPublished ? "Published" : "Draft"}
                    </Chip>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <ChartCard
        title="Performance Summary"
        subtitle={`${analytics.summary.totalResults} results • ${analytics.summary.uniqueStudents} students • ${analytics.summary.passRate}% pass rate`}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Passed</p>
            <p className="mt-1 text-xl font-semibold text-emerald-600">
              {analytics.summary.passedCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Failed</p>
            <p className="mt-1 text-xl font-semibold text-rose-600">
              {analytics.summary.failedCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Average GPA</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {analytics.summary.averageGpa}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pass Rate</p>
            <p className="mt-1 text-xl font-semibold text-[#0D9488]">
              {analytics.summary.passRate}%
            </p>
          </div>
        </div>
      </ChartCard>
    </section>
  );
}
