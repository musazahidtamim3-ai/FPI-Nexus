"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, CheckCircle2, Clock3, UserX } from "lucide-react";
import { useState } from "react";
import {
  AttendanceTrendChart,
  ChartCard,
  DepartmentAttendanceChart,
} from "@/components/charts/AdminCharts";
import {
  DataTable,
  DataTableColumn,
  ErrorState,
  PageHeader,
  SearchFilterBar,
  StatCard,
} from "@/components/ui";
import { SEMESTER_OPTIONS } from "@/lib/constants";
import { adminApi } from "@/services/admin.service";
import { AttendanceAnalyticsData } from "@/types/admin";

type SubjectRow = AttendanceAnalyticsData["subjectBreakdown"][number];

export default function AdminAttendanceAnalyticsPage() {
  const [deptFilter, setDeptFilter] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });
  const { data: sessionData } = useQuery({
    queryKey: ["admin", "sessions", "options"],
    queryFn: () => adminApi.listSessions({ page: 1, limit: 100 }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "analytics",
      "attendance",
      deptFilter,
      sessionFilter,
      semesterFilter,
    ],
    queryFn: () =>
      adminApi.getAttendanceAnalytics({
        department: deptFilter,
        academicSession: sessionFilter,
        semester: semesterFilter,
      }),
  });

  const departments = deptData?.data ?? [];
  const sessions = sessionData?.data ?? [];
  const analytics = data?.data;

  const columns: DataTableColumn<SubjectRow>[] = [
    {
      key: "subject",
      label: "Subject",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">
            {item.code} — {item.name}
          </p>
          <p className="text-xs text-slate-500">Semester {item.semester}</p>
        </div>
      ),
    },
    {
      key: "sessions",
      label: "Classes Held",
      renderCell: (item) => <span>{item.sessions}</span>,
    },
    {
      key: "present",
      label: "Present / Late",
      renderCell: (item) => (
        <span className="text-emerald-700">
          {item.present} / {item.late}
        </span>
      ),
    },
    {
      key: "absent",
      label: "Absent",
      renderCell: (item) => (
        <span className="text-red-600">{item.absent}</span>
      ),
    },
    {
      key: "rate",
      label: "Attendance Rate",
      renderCell: (item) => (
        <span className="font-heading font-semibold text-[#2563EB]">
          {item.attendanceRate}%
        </span>
      ),
    },
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Attendance Analytics"
        description="Real-time attendance statistics aggregated from submitted class attendance registers."
      />

      <SearchFilterBar
        filters={[
          {
            key: "department",
            label: "Department",
            value: deptFilter,
            options: departments.map((d) => ({ label: d.code, value: d._id })),
            onChange: setDeptFilter,
          },
          {
            key: "session",
            label: "Session",
            value: sessionFilter,
            options: sessions.map((s) => ({ label: s.name, value: s._id })),
            onChange: setSessionFilter,
          },
          {
            key: "semester",
            label: "Semester",
            value: semesterFilter,
            options: SEMESTER_OPTIONS,
            onChange: setSemesterFilter,
          },
        ]}
        onReset={() => {
          setDeptFilter("");
          setSessionFilter("");
          setSemesterFilter("");
        }}
      />

      {isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "Failed to load attendance analytics."
          }
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Attendance Rate"
              value={`${analytics?.summary.attendanceRate ?? 0}%`}
              helperText={`${analytics?.summary.totalSessions ?? 0} class sessions`}
              icon={<CalendarCheck className="h-5 w-5" />}
            />
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Present Marks"
              value={analytics?.summary.presentCount ?? 0}
              helperText={`Out of ${analytics?.summary.totalMarks ?? 0} student marks`}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Late Marks"
              value={analytics?.summary.lateCount ?? 0}
              helperText="Counted toward attended"
              icon={<Clock3 className="h-5 w-5" />}
            />
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Absent Marks"
              value={analytics?.summary.absentCount ?? 0}
              helperText="Total recorded absences"
              icon={<UserX className="h-5 w-5" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
              title="Daily Attendance Trend"
              subtitle="Percentage of students present or late per class date"
            >
              <AttendanceTrendChart data={analytics?.dailyTrend ?? []} />
            </ChartCard>

            <ChartCard
              title="Department Attendance Comparison"
              subtitle="Attendance rate across departments"
            >
              <DepartmentAttendanceChart
                data={analytics?.departmentBreakdown ?? []}
              />
            </ChartCard>
          </div>

          <DataTable
            ariaLabel="Subject attendance breakdown"
            columns={columns}
            data={analytics?.subjectBreakdown ?? []}
            getRowKey={(item) => item.subjectId}
            isLoading={isLoading}
            emptyTitle="No attendance data for these filters"
            emptyDescription="Attendance analytics appear once teachers submit class attendance."
          />
        </>
      )}
    </section>
  );
}
