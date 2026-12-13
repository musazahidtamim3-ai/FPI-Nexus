"use client";

import { Card, CardBody, CardHeader, Chip, Divider } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import {
  AttendanceTrendChart,
  ChartCard,
  GradeDistributionChart,
} from "@/components/charts/AdminCharts";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PageSkeleton,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { formatDateShort } from "@/lib/constants";
import { adminApi } from "@/services/admin.service";

export default function AdminOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => adminApi.getOverview(),
  });

  if (isLoading) {
    return <PageSkeleton />;
  }

  if (isError || !data?.data) {
    return (
      <section className="space-y-6">
        <PageHeader
          role="admin"
          title="Institute Overview"
          description="Live institutional metrics, attendance trends, and academic performance."
        />
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "Failed to load admin overview."
          }
          onRetry={() => void refetch()}
        />
      </section>
    );
  }

  const overview = data.data;

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Institute Overview"
        description="Live institutional metrics, attendance trends, and student performance across Feni Government Polytechnic Institute."
        actions={
          overview.currentSession ? (
            <Chip
              color="primary"
              variant="flat"
              startContent={<Calendar className="h-3.5 w-3.5" />}
            >
              Session: {overview.currentSession.name}
            </Chip>
          ) : (
            <Chip color="warning" variant="flat">
              No Active Session Set
            </Chip>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          role="admin"
          label="Total Students"
          value={overview.counts.totalStudents}
          helperText={`${overview.counts.activeStudents} active accounts`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          role="admin"
          label="Total Teachers"
          value={overview.counts.totalTeachers}
          helperText={`${overview.counts.activeTeachers} active faculty`}
          icon={<UserCheck className="h-5 w-5" />}
        />
        <StatCard
          role="admin"
          label="Departments"
          value={overview.counts.totalDepartments}
          helperText={`${overview.counts.activeDepartments} active departments`}
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          role="admin"
          label="Subjects"
          value={overview.counts.totalSubjects}
          helperText={`${overview.counts.activeSubjects} active subjects`}
          icon={<BookOpen className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Attendance Trend"
          subtitle={`Overall attendance rate: ${overview.attendance.summary.attendanceRate}% across ${overview.attendance.summary.totalSessions} class sessions`}
        >
          <AttendanceTrendChart data={overview.attendance.dailyTrend} />
        </ChartCard>

        <ChartCard
          title="Student Performance Distribution"
          subtitle={`Average score: ${overview.performance.summary.averagePercentage}% • Average GPA: ${overview.performance.summary.averageGpa}`}
        >
          <GradeDistributionChart data={overview.performance.gradeDistribution} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex items-center justify-between px-5 pt-4 pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#2563EB]" />
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Recent Notices
              </h3>
            </div>
            <Link
              href="/admin/notices"
              className="text-xs font-medium text-[#2563EB] hover:underline"
            >
              Manage all
            </Link>
          </CardHeader>
          <Divider />
          <CardBody className="p-4">
            {overview.recentNotices.length === 0 ? (
              <EmptyState
                title="No notices yet"
                description="Create and publish institute notices from the Notices page."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {overview.recentNotices.map((notice) => (
                  <div
                    key={notice._id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {notice.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        Audience: {notice.targetRoles.join(", ")} •{" "}
                        {formatDateShort(notice.createdAt)}
                      </p>
                    </div>
                    <StatusBadge
                      status={notice.isPublished ? "published" : "draft"}
                    />
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex items-center justify-between px-5 pt-4 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#2563EB]" />
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Recent Activities
              </h3>
            </div>
            <span className="text-xs text-slate-400">Latest DB events</span>
          </CardHeader>
          <Divider />
          <CardBody className="p-4">
            {overview.recentActivities.length === 0 ? (
              <EmptyState
                title="No recent activity"
                description="Activity updates will appear as students, teachers, exams, and notices are added."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {overview.recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {activity.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {activity.subtitle}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      {formatDateShort(activity.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
