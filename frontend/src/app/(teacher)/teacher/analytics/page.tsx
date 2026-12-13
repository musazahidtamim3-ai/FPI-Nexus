
"use client";

import { useQuery } from "@tanstack/react-query";
import { teacherApi } from "@/services/teacher.service";
import {
     TeacherGradeDistributionChart,
     TeacherSubjectPerformanceChart,
} from "@/components/charts/TeacherCharts";

function MetricCard({
     label,
     value,
     suffix = "",
}: {
     label: string;
     value: string | number;
     suffix?: string;
}) {
     return (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
               <p className="text-sm font-medium text-slate-500">{label}</p>
               <p className="mt-3 font-heading text-2xl font-bold text-slate-900">
                    {value}
                    {suffix}
               </p>
          </div>
     );
}

export default function TeacherAnalyticsPage() {
     const { data, isLoading, isError, refetch } = useQuery({
          queryKey: ["teacher", "analytics"],
          queryFn: () => teacherApi.getAnalytics(),
     });

     const analytics = data?.data;

     if (isLoading) {
          return (
               <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
                    Loading analytics...
               </div>
          );
     }

     if (isError || !analytics) {
          return (
               <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
                    <p className="text-sm text-red-600">
                         Could not load performance analytics.
                    </p>
                    <button
                         onClick={() => refetch()}
                         className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
                    >
                         Try again
                    </button>
               </div>
          );
     }

     const { summary, gradeDistribution, subjectPerformance, studentPerformance } =
          analytics;

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="font-heading text-2xl font-bold text-slate-900">
                         Performance Analytics
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         Analyze student results and academic performance across your assigned subjects.
                    </p>
               </div>

               <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard label="Total Results" value={summary.totalResults} />
                    <MetricCard label="Unique Students" value={summary.uniqueStudents} />
                    <MetricCard label="Pass Rate" value={summary.passRate} suffix="%" />
                    <MetricCard
                         label="Average Percentage"
                         value={summary.averagePercentage}
                         suffix="%"
                    />
                    <MetricCard label="Passed" value={summary.passedCount} />
                    <MetricCard label="Failed" value={summary.failedCount} />
                    <MetricCard label="Average GPA" value={summary.averageGpa} />
               </div>

               {summary.totalResults === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
                         <h2 className="font-semibold text-slate-800">
                              No performance data yet
                         </h2>
                         <p className="mt-1 text-sm text-slate-500">
                              Analytics will appear after results are published for your assigned subjects.
                         </p>
                    </div>
               ) : (
                    <>
                         <div className="grid gap-6 xl:grid-cols-2">
                              <TeacherGradeDistributionChart data={gradeDistribution} />
                              <TeacherSubjectPerformanceChart data={subjectPerformance} />
                         </div>

                         <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                              <h2 className="mb-4 font-semibold text-slate-900">
                                   Subject Performance
                              </h2>

                              {subjectPerformance.length === 0 ? (
                                   <p className="py-8 text-center text-sm text-slate-500">
                                        No subject performance data available.
                                   </p>
                              ) : (
                                   <div className="overflow-x-auto">
                                        <table className="w-full min-w-[650px] text-left text-sm">
                                             <thead>
                                                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                                       <th className="px-4 py-3 font-semibold">Subject</th>
                                                       <th className="px-4 py-3 font-semibold">Results</th>
                                                       <th className="px-4 py-3 font-semibold">Average</th>
                                                       <th className="px-4 py-3 font-semibold">Pass Rate</th>
                                                       <th className="px-4 py-3 font-semibold">Highest</th>
                                                       <th className="px-4 py-3 font-semibold">Lowest</th>
                                                  </tr>
                                             </thead>
                                             <tbody>
                                                  {subjectPerformance.map((item) => (
                                                       <tr
                                                            key={item.subjectId}
                                                            className="border-b border-slate-100 last:border-0"
                                                       >
                                                            <td className="px-4 py-4">
                                                                 <p className="font-semibold text-slate-900">
                                                                      {item.subjectName}
                                                                 </p>
                                                                 <p className="mt-1 text-xs text-slate-500">
                                                                      {item.subjectCode}
                                                                 </p>
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {item.totalResults}
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {item.averagePercentage}%
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {item.passRate}%
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {item.highestMarks}
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {item.lowestMarks}
                                                            </td>
                                                       </tr>
                                                  ))}
                                             </tbody>
                                        </table>
                                   </div>
                              )}
                         </div>

                         <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                              <h2 className="mb-4 font-semibold text-slate-900">
                                   Student Performance
                              </h2>

                              {studentPerformance.length === 0 ? (
                                   <p className="py-8 text-center text-sm text-slate-500">
                                        No student performance data available.
                                   </p>
                              ) : (
                                   <div className="overflow-x-auto">
                                        <table className="w-full min-w-[700px] text-left text-sm">
                                             <thead>
                                                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                                       <th className="px-4 py-3 font-semibold">Student</th>
                                                       <th className="px-4 py-3 font-semibold">Roll</th>
                                                       <th className="px-4 py-3 font-semibold">Subjects</th>
                                                       <th className="px-4 py-3 font-semibold">Average</th>
                                                       <th className="px-4 py-3 font-semibold">GPA</th>
                                                       <th className="px-4 py-3 font-semibold">Passed</th>
                                                       <th className="px-4 py-3 font-semibold">Failed</th>
                                                  </tr>
                                             </thead>
                                             <tbody>
                                                  {studentPerformance.map((student) => (
                                                       <tr
                                                            key={student.studentId}
                                                            className="border-b border-slate-100 last:border-0"
                                                       >
                                                            <td className="px-4 py-4 font-medium text-slate-900">
                                                                 {student.fullName}
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {student.rollNumber}
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {student.subjectsEvaluated}
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {student.averagePercentage}%
                                                            </td>
                                                            <td className="px-4 py-4 text-slate-600">
                                                                 {student.averageGpa}
                                                            </td>
                                                            <td className="px-4 py-4 text-teal-700">
                                                                 {student.passedCount}
                                                            </td>
                                                            <td className="px-4 py-4 text-red-600">
                                                                 {student.failedCount}
                                                            </td>
                                                       </tr>
                                                  ))}
                                             </tbody>
                                        </table>
                                   </div>
                              )}
                         </div>
                    </>
               )}
          </div>
     );
}
