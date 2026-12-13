"use client";

import { useQuery } from "@tanstack/react-query";
import {
     Award,
     BookOpen,
     CheckCircle2,
     XCircle,
     Loader2,
     AlertCircle,
} from "lucide-react";
import { studentService } from "@/services/student.service";

export default function StudentResultsPage() {
     const { data: results = [], isLoading, isError } = useQuery({
          queryKey: ["student-results"],
          queryFn: () => studentService.getResults(),
     });

     const averageGpa =
          results.length > 0
               ? results.reduce((sum, result) => sum + result.gradePoint, 0) /
               results.length
               : 0;

     const passed = results.filter((result) => result.isPassed).length;
     const failed = results.length - passed;

     if (isLoading) {
          return (
               <div className="flex min-h-[300px] items-center justify-center">
                    <Loader2 className="animate-spin text-violet-600" size={30} />
               </div>
          );
     }

     if (isError) {
          return (
               <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-600">
                    <AlertCircle className="mb-2" />
                    Unable to load results. Please try again.
               </div>
          );
     }

     return (
          <div className="space-y-6">
               <div>
                    <p className="text-sm font-semibold text-violet-600">ACADEMIC</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900">
                         My Results
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         Track your published examination results and academic performance.
                    </p>
               </div>

               <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-violet-100 bg-violet-50 p-5">
                         <p className="text-sm text-slate-600">Published Results</p>
                         <p className="mt-3 text-3xl font-bold text-slate-900">
                              {results.length}
                         </p>
                    </div>

                    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                         <p className="text-sm text-slate-600">Average GPA</p>
                         <p className="mt-3 text-3xl font-bold text-slate-900">
                              {averageGpa.toFixed(2)}
                         </p>
                    </div>

                    <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
                         <p className="flex items-center gap-2 text-sm text-slate-600">
                              <CheckCircle2 size={16} className="text-green-600" />
                              Passed
                         </p>
                         <p className="mt-3 text-3xl font-bold text-green-700">{passed}</p>
                    </div>

                    <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
                         <p className="flex items-center gap-2 text-sm text-slate-600">
                              <XCircle size={16} className="text-red-600" />
                              Failed
                         </p>
                         <p className="mt-3 text-3xl font-bold text-red-700">{failed}</p>
                    </div>
               </div>

               {results.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                         <Award className="mx-auto text-slate-400" size={38} />
                         <h3 className="mt-3 font-semibold text-slate-800">
                              No published results yet
                         </h3>
                         <p className="mt-1 text-sm text-slate-500">
                              Your results will appear here once they are published.
                         </p>
                    </div>
               ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                         <div className="border-b border-slate-100 p-5">
                              <h2 className="font-bold text-slate-900">Subject Results</h2>
                              <p className="mt-1 text-sm text-slate-500">
                                   Your published marks and grades.
                              </p>
                         </div>

                         <div className="divide-y divide-slate-100">
                              {results.map((result) => (
                                   <div
                                        key={result._id}
                                        className="p-5 transition hover:bg-slate-50"
                                   >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                             <div>
                                                  <div className="flex items-center gap-2">
                                                       <BookOpen size={17} className="text-violet-600" />
                                                       <h3 className="font-semibold text-slate-900">
                                                            {result.subject?.name ?? "Subject"}
                                                       </h3>
                                                  </div>

                                                  <p className="mt-1 text-sm text-slate-500">
                                                       {result.subject?.code ?? "No subject code"}
                                                       {result.exam?.title ? ` • ${result.exam.title}` : ""}
                                                  </p>
                                             </div>

                                             <span
                                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${result.isPassed
                                                            ? "bg-green-50 text-green-700"
                                                            : "bg-red-50 text-red-700"
                                                       }`}
                                             >
                                                  {result.isPassed ? "Passed" : "Failed"}
                                             </span>
                                        </div>

                                        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                                             <div>
                                                  <p className="text-xs text-slate-400">Obtained Marks</p>
                                                  <p className="mt-1 font-bold text-slate-800">
                                                       {result.obtainedMarks}/{result.totalMarks}
                                                  </p>
                                             </div>

                                             <div>
                                                  <p className="text-xs text-slate-400">Percentage</p>
                                                  <p className="mt-1 font-bold text-slate-800">
                                                       {result.percentage.toFixed(2)}%
                                                  </p>
                                             </div>

                                             <div>
                                                  <p className="text-xs text-slate-400">Grade</p>
                                                  <p className="mt-1 font-bold text-slate-800">
                                                       {result.grade}
                                                  </p>
                                             </div>

                                             <div>
                                                  <p className="text-xs text-slate-400">Grade Point</p>
                                                  <p className="mt-1 font-bold text-slate-800">
                                                       {result.gradePoint.toFixed(2)}
                                                  </p>
                                             </div>
                                        </div>

                                        {result.remarks && (
                                             <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                                                  <span className="font-semibold">Remarks: </span>
                                                  {result.remarks}
                                             </div>
                                        )}
                                   </div>
                              ))}
                         </div>
                    </div>
               )}
          </div>
     );
}