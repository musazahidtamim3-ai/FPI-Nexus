"use client";

import { Card, CardBody, CardHeader, Divider } from "@heroui/react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function ChartCard({ title, subtitle, children }: ChartCardProps) {
  return (
    <Card className="border border-slate-200/90 bg-white shadow-xs">
      <CardHeader className="flex flex-col items-start gap-0.5 px-5 pt-4 pb-3">
        <h3 className="font-heading text-base font-semibold text-slate-900">
          {title}
        </h3>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </CardHeader>
      <Divider />
      <CardBody className="px-4 py-5">{children}</CardBody>
    </Card>
  );
}

export function AttendanceTrendChart({
  data,
}: {
  data: Array<{ date: string; attendanceRate: number; present: number; absent: number }>;
}) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No attendance records yet"
        description="Attendance trend charts will appear here once teachers submit class attendance."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="attendanceBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} unit="%" />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="attendanceRate"
            name="Attendance Rate (%)"
            stroke="#2563EB"
            strokeWidth={2}
            fill="url(#attendanceBlue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepartmentAttendanceChart({
  data,
}: {
  data: Array<{ code: string; name: string; attendanceRate: number }>;
}) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No department attendance data"
        description="Department comparisons will populate once attendance is recorded."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="code" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} unit="%" />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="attendanceRate"
            name="Attendance Rate (%)"
            fill="#2563EB"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GradeDistributionChart({
  data,
}: {
  data: Array<{ grade: string; count: number }>;
}) {
  const hasAny = data.some((d) => d.count > 0);
  if (!hasAny) {
    return (
      <EmptyState
        title="No published results yet"
        description="Grade distribution will appear here once teachers publish student exam results."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="grade" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="count"
            name="Students"
            fill="#2563EB"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepartmentPerformanceChart({
  data,
}: {
  data: Array<{ code: string; averagePercentage: number; passRate: number }>;
}) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No department performance data"
        description="Department performance charts will appear once results are published."
      />
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="code" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} unit="%" />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              borderColor: "#E2E8F0",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="averagePercentage"
            name="Average Score (%)"
            fill="#2563EB"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="passRate"
            name="Pass Rate (%)"
            fill="#60A5FA"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
