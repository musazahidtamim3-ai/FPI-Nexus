
"use client";

import { Card, CardBody, CardHeader, Divider } from "@heroui/react";
import {
     Bar,
     BarChart,
     CartesianGrid,
     ResponsiveContainer,
     Tooltip,
     XAxis,
     YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui";

const TEAL = "#0D9488";

interface GradeDistributionProps {
     data: Record<string, number>;
}

interface SubjectPerformanceProps {
     data: Array<{
          subjectId: string;
          subjectName: string;
          subjectCode: string;
          averagePercentage: number;
          passRate: number;
     }>;
}

function ChartWrapper({
     title,
     subtitle,
     children,
}: {
     title: string;
     subtitle?: string;
     children: React.ReactNode;
}) {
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

export function TeacherGradeDistributionChart({
     data,
}: GradeDistributionProps) {
     const gradeOrder = [
          "A+",
          "A",
          "A-",
          "B+",
          "B",
          "B-",
          "C+",
          "C",
          "D",
          "F",
     ];

     const chartData = gradeOrder.map((grade) => ({
          grade,
          count: data[grade] ?? 0,
     }));

     if (!chartData.some((item) => item.count > 0)) {
          return (
               <ChartWrapper title="Grade Distribution">
                    <EmptyState
                         title="No published results yet"
                         description="Grade statistics will appear after results are recorded."
                    />
               </ChartWrapper>
          );
     }

     return (
          <ChartWrapper title="Grade Distribution" subtitle="Results across your assigned subjects">
               <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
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
                              <Bar dataKey="count" name="Students" fill={TEAL} radius={[6, 6, 0, 0]} />
                         </BarChart>
                    </ResponsiveContainer>
               </div>
          </ChartWrapper>
     );
}

export function TeacherSubjectPerformanceChart({
     data,
}: SubjectPerformanceProps) {
     if (data.length === 0) {
          return (
               <ChartWrapper title="Subject Performance">
                    <EmptyState
                         title="No subject performance data"
                         description="Subject performance will appear after results are published."
                    />
               </ChartWrapper>
          );
     }

     return (
          <ChartWrapper title="Subject Performance" subtitle="Average score and pass rate by subject">
               <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                              <XAxis
                                   dataKey="subjectCode"
                                   tick={{ fontSize: 11, fill: "#64748B" }}
                              />
                              <YAxis
                                   domain={[0, 100]}
                                   tick={{ fontSize: 12, fill: "#64748B" }}
                                   unit="%"
                              />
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
                                   fill={TEAL}
                                   radius={[6, 6, 0, 0]}
                              />
                              <Bar
                                   dataKey="passRate"
                                   name="Pass Rate (%)"
                                   fill="#99F6E4"
                                   radius={[6, 6, 0, 0]}
                              />
                         </BarChart>
                    </ResponsiveContainer>
               </div>
          </ChartWrapper>
     );
}
