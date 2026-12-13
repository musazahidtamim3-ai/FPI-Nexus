"use client";

import { useQuery } from "@tanstack/react-query";
import { Award, CheckCircle2, GraduationCap, Percent } from "lucide-react";
import { useState } from "react";
import {
  ChartCard,
  DepartmentPerformanceChart,
  GradeDistributionChart,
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
import { PerformanceAnalyticsData } from "@/types/admin";

type SubjectPerfRow = PerformanceAnalyticsData["subjectBreakdown"][number];

export default function AdminPerformanceAnalyticsPage() {
  const [deptFilter, setDeptFilter] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [examFilter, setExamFilter] = useState("");

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });
  const { data: sessionData } = useQuery({
    queryKey: ["admin", "sessions", "options"],
    queryFn: () => adminApi.listSessions({ page: 1, limit: 100 }),
  });
  const { data: examData } = useQuery({
    queryKey: ["admin", "exams", "options"],
    queryFn: () => adminApi.listExams({ page: 1, limit: 100, isActive: "true" }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "analytics",
      "performance",
      deptFilter,
      sessionFilter,
      semesterFilter,
      examFilter,
    ],
    queryFn: () =>
      adminApi.getPerformanceAnalytics({
        department: deptFilter,
        academicSession: sessionFilter,
        semester: semesterFilter,
        exam: examFilter,
      }),
  });

  const departments = deptData?.data ?? [];
  const sessions = sessionData?.data ?? [];
  const exams = examData?.data ?? [];
  const analytics = data?.data;

  const columns: DataTableColumn<SubjectPerfRow>[] = [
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
      key: "total",
      label: "Evaluated",
      renderCell: (item) => <span>{item.totalResults}</span>,
    },
    {
      key: "avgPct",
      label: "Avg Score",
      renderCell: (item) => <span>{item.averagePercentage}%</span>,
    },
    {
      key: "avgGpa",
      label: "Avg GPA",
      renderCell: (item) => (
        <span className="font-heading font-semibold text-[#2563EB]">
          {item.averageGpa}
        </span>
      ),
    },
    {
      key: "passRate",
      label: "Pass Rate",
      renderCell: (item) => <span>{item.passRate}%</span>,
    },
    {
      key: "range",
      label: "Min / Max",
      renderCell: (item) => (
        <span className="text-xs text-slate-600">
          {item.lowestMarks} / {item.highestMarks}
        </span>
      ),
    },
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Student Performance"
        description="Real-time academic performance analytics across published examination results."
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
          {
            key: "exam",
            label: "Exam",
            value: examFilter,
            options: exams.map((e) => ({ label: e.title, value: e._id })),
            onChange: setExamFilter,
            className: "w-full sm:w-56",
          },
        ]}
        onReset={() => {
          setDeptFilter("");
          setSessionFilter("");
          setSemesterFilter("");
          setExamFilter("");
        }}
      />

      {isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "Failed to load performance analytics."
          }
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Average GPA"
              value={analytics?.summary.averageGpa ?? 0}
              helperText="4.00 scale across published results"
              icon={<Award className="h-5 w-5" />}
            />
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Average Score"
              value={`${analytics?.summary.averagePercentage ?? 0}%`}
              helperText={`${analytics?.summary.totalResults ?? 0} published result(s)`}
              icon={<Percent className="h-5 w-5" />}
            />
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Pass Rate"
              value={`${analytics?.summary.passRate ?? 0}%`}
              helperText={`${analytics?.summary.passedCount ?? 0} passed • ${analytics?.summary.failedCount ?? 0} failed`}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
            <StatCard
              role="admin"
              isLoading={isLoading}
              label="Evaluated Students"
              value={analytics?.summary.uniqueStudents ?? 0}
              helperText="Unique students with results"
              icon={<GraduationCap className="h-5 w-5" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
              title="Grade Distribution"
              subtitle="Number of published results per grade band"
            >
              <GradeDistributionChart
                data={analytics?.gradeDistribution ?? []}
              />
            </ChartCard>

            <ChartCard
              title="Department Performance"
              subtitle="Average percentage and pass rate by department"
            >
              <DepartmentPerformanceChart
                data={analytics?.departmentBreakdown ?? []}
              />
            </ChartCard>
          </div>

          <DataTable
            ariaLabel="Subject performance breakdown"
            columns={columns}
            data={analytics?.subjectBreakdown ?? []}
            getRowKey={(item) => item.subjectId}
            isLoading={isLoading}
            emptyTitle="No performance data for these filters"
            emptyDescription="Performance metrics appear once teachers publish exam results."
          />
        </>
      )}
    </section>
  );
}
