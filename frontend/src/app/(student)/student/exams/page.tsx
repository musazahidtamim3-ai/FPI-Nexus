"use client";

import { useQuery } from "@tanstack/react-query";
import {
     CalendarDays,
     Clock3,
     BookOpen,
     GraduationCap,
     Loader2,
     AlertCircle,
} from "lucide-react";
import { studentService } from "@/services/student.service";

function formatDate(date?: string) {
     if (!date) return "Not scheduled";

     return new Date(date).toLocaleDateString("en-BD", {
          day: "numeric",
          month: "short",
          year: "numeric",
     });
}

export default function StudentExamsPage() {
     const { data: exams = [], isLoading, isError } = useQuery({
          queryKey: ["student-exams"],
          queryFn: () => studentService.getExams(),
     });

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
                    Unable to load exams. Please try again.
               </div>
          );
     }

     return (
          <div className="space-y-6">
               <div>
                    <p className="text-sm font-semibold text-violet-600">ACADEMIC</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900">
                         My Exams
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         View your upcoming examinations and subject-wise exam details.
                    </p>
               </div>

               <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-violet-100 bg-violet-50 p-5">
                         <div className="flex items-center justify-between">
                              <p className="text-sm text-slate-600">Total Upcoming Exams</p>
                              <CalendarDays className="text-violet-600" size={21} />
                         </div>
                         <p className="mt-3 text-3xl font-bold text-slate-900">
                              {exams.length}
                         </p>
                    </div>

                    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                         <div className="flex items-center justify-between">
                              <p className="text-sm text-slate-600">Total Subjects</p>
                              <BookOpen className="text-blue-600" size={21} />
                         </div>
                         <p className="mt-3 text-3xl font-bold text-slate-900">
                              {exams.reduce((total, exam) => total + exam.subjects.length, 0)}
                         </p>
                    </div>
               </div>

               {exams.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                         <GraduationCap className="mx-auto text-slate-400" size={38} />
                         <h3 className="mt-3 font-semibold text-slate-800">
                              No upcoming exams
                         </h3>
                         <p className="mt-1 text-sm text-slate-500">
                              Your upcoming examination schedule will appear here.
                         </p>
                    </div>
               ) : (
                    <div className="space-y-5">
                         {exams.map((exam) => (
                              <div
                                   key={exam._id}
                                   className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                              >
                                   <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5">
                                        <div>
                                             <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700">
                                                  {exam.examType} Exam
                                             </span>
                                             <h2 className="mt-3 text-lg font-bold text-slate-900">
                                                  {exam.title}
                                             </h2>
                                             <p className="mt-1 text-sm text-slate-500">
                                                  Semester {exam.semester}
                                                  {exam.academicSession?.name
                                                       ? ` • ${exam.academicSession.name}`
                                                       : ""}
                                             </p>
                                        </div>

                                        <div className="text-sm text-slate-500">
                                             <p className="flex items-center gap-2">
                                                  <CalendarDays size={16} />
                                                  {formatDate(exam.startDate)} – {formatDate(exam.endDate)}
                                             </p>
                                             {exam.durationMinutes && (
                                                  <p className="mt-2 flex items-center gap-2">
                                                       <Clock3 size={16} />
                                                       {exam.durationMinutes} minutes
                                                  </p>
                                             )}
                                        </div>
                                   </div>

                                   <div className="p-5">
                                        <h3 className="mb-3 text-sm font-semibold text-slate-700">
                                             Subject-wise Schedule
                                        </h3>

                                        <div className="space-y-3">
                                             {exam.subjects.map((item, index) => (
                                                  <div
                                                       key={`${exam._id}-${item.subject?.code ?? index}`}
                                                       className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                                                  >
                                                       <div>
                                                            <p className="font-semibold text-slate-800">
                                                                 {item.subject?.name ?? "Subject"}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                 {item.subject?.code ?? "No subject code"}
                                                            </p>
                                                       </div>

                                                       <div className="flex flex-wrap gap-4 text-right text-xs">
                                                            <div>
                                                                 <p className="text-slate-400">Total Marks</p>
                                                                 <p className="mt-1 font-bold text-slate-800">
                                                                      {item.totalMarks}
                                                                 </p>
                                                            </div>
                                                            <div>
                                                                 <p className="text-slate-400">Pass Marks</p>
                                                                 <p className="mt-1 font-bold text-slate-800">
                                                                      {item.passMarks}
                                                                 </p>
                                                            </div>
                                                            <div>
                                                                 <p className="text-slate-400">Exam Date</p>
                                                                 <p className="mt-1 font-bold text-slate-800">
                                                                      {formatDate(item.examDate)}
                                                                 </p>
                                                            </div>
                                                       </div>
                                                  </div>
                                             ))}
                                        </div>
                                   </div>
                              </div>
                         ))}
                    </div>
               )}
          </div>
     );
}