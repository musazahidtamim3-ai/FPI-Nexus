"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, RefreshCw } from "lucide-react";
import { teacherApi } from "@/services/teacher.service";

interface AssignedSubjectItem {
     _id: string;
     semester?: number | string;
     isActive?: boolean;
     subject?: {
          _id?: string;
          name?: string;
          code?: string;
          credits?: number | string;
     } | null;
     department?: {
          _id?: string;
          name?: string;
          code?: string;
     } | null;
     academicSession?: {
          _id?: string;
          name?: string;
     } | null;
}

function extractAssignedSubjects(raw: unknown): AssignedSubjectItem[] {
     if (Array.isArray(raw)) {
          return raw as AssignedSubjectItem[];
     }
     if (raw && typeof raw === "object") {
          const obj = raw as Record<string, unknown>;
          if (Array.isArray(obj.data)) {
               return obj.data as AssignedSubjectItem[];
          }
          if (obj.data && typeof obj.data === "object") {
               const nested = obj.data as Record<string, unknown>;
               if (Array.isArray(nested.data)) {
                    return nested.data as AssignedSubjectItem[];
               }
               if (Array.isArray(nested.items)) {
                    return nested.items as AssignedSubjectItem[];
               }
          }
          if (Array.isArray(obj.items)) {
               return obj.items as AssignedSubjectItem[];
          }
     }
     return [];
}

export default function TeacherSubjectsPage() {
     const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
          queryKey: ["teacher", "subjects"],
          queryFn: () => teacherApi.getAssignedSubjects({ limit: 100 }),
     });

     const subjects = extractAssignedSubjects(data);

     return (
          <div className="space-y-6">
               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                         <h1 className="font-heading text-2xl font-bold text-slate-900">
                              Assigned Subjects
                         </h1>
                         <p className="mt-1 text-sm text-slate-500">
                              View the subjects assigned to you.
                         </p>
                    </div>

                    <button
                         type="button"
                         onClick={() => void refetch()}
                         disabled={isFetching}
                         className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60 sm:self-auto"
                    >
                         <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                         <span>Refresh</span>
                    </button>
               </div>

               <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="mb-5 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                                   <BookOpen className="h-5 w-5" />
                              </div>
                              <div>
                                   <h2 className="font-semibold text-slate-900">My Subjects</h2>
                                   <p className="text-xs text-slate-500">
                                        {subjects.length} assigned subject(s)
                                   </p>
                              </div>
                         </div>
                    </div>

                    {isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading assigned subjects...
                         </p>
                    ) : isError ? (
                         <div className="py-10 text-center">
                              <p className="text-sm font-medium text-red-600">
                                   {error instanceof Error
                                        ? error.message
                                        : "Could not load assigned subjects."}
                              </p>
                              <button
                                   type="button"
                                   onClick={() => void refetch()}
                                   className="mt-3 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                              >
                                   Try again
                              </button>
                         </div>
                    ) : subjects.length === 0 ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              No subjects have been assigned to you yet.
                         </p>
                    ) : (
                         <div className="overflow-x-auto">
                              <table className="w-full min-w-[700px] text-left text-sm">
                                   <thead>
                                        <tr className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                                             <th className="px-4 py-3 font-semibold">Subject</th>
                                             <th className="px-4 py-3 font-semibold">Department</th>
                                             <th className="px-4 py-3 font-semibold">Semester</th>
                                             <th className="px-4 py-3 font-semibold">Session</th>
                                             <th className="px-4 py-3 font-semibold">Credits</th>
                                             <th className="px-4 py-3 font-semibold">Status</th>
                                        </tr>
                                   </thead>
                                   <tbody>
                                        {subjects.map((item) => {
                                             const subjectObj =
                                                  item.subject && typeof item.subject === "object"
                                                       ? item.subject
                                                       : undefined;
                                             const deptObj =
                                                  item.department && typeof item.department === "object"
                                                       ? item.department
                                                       : undefined;
                                             const sessionObj =
                                                  item.academicSession && typeof item.academicSession === "object"
                                                       ? item.academicSession
                                                       : undefined;

                                             return (
                                                  <tr
                                                       key={item._id}
                                                       className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/80"
                                                  >
                                                       <td className="px-4 py-4">
                                                            <p className="font-semibold text-slate-900">
                                                                 {subjectObj?.name || "Unnamed Subject"}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                 {subjectObj?.code || "—"}
                                                            </p>
                                                       </td>
                                                       <td className="px-4 py-4 text-slate-600">
                                                            {deptObj?.name || deptObj?.code || "—"}
                                                       </td>
                                                       <td className="px-4 py-4 text-slate-600">
                                                            {item.semester ? `Semester ${item.semester}` : "—"}
                                                       </td>
                                                       <td className="px-4 py-4 text-slate-600">
                                                            {sessionObj?.name || "—"}
                                                       </td>
                                                       <td className="px-4 py-4 text-slate-600">
                                                            {subjectObj?.credits ?? "—"}
                                                       </td>
                                                       <td className="px-4 py-4">
                                                            <span
                                                                 className={`rounded-full px-3 py-1 text-xs font-medium ${item.isActive !== false
                                                                           ? "bg-emerald-50 text-emerald-700"
                                                                           : "bg-slate-100 text-slate-600"
                                                                      }`}
                                                            >
                                                                 {item.isActive !== false ? "Active" : "Inactive"}
                                                            </span>
                                                       </td>
                                                  </tr>
                                             );
                                        })}
                                   </tbody>
                              </table>
                         </div>
                    )}
               </div>
          </div>
     );
}