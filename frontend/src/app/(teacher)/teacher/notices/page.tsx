
"use client";

import { useQuery } from "@tanstack/react-query";
import { teacherApi } from "@/services/teacher.service";

function formatDate(value?: string) {
     if (!value) return "—";

     return new Date(value).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
     });
}

export default function TeacherNoticesPage() {
     const { data, isLoading, isError, refetch } = useQuery({
          queryKey: ["teacher", "notices"],
          queryFn: () => teacherApi.getNotices({ limit: 100 }),
     });

     const notices = data?.data ?? [];

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="font-heading text-2xl font-bold text-slate-900">
                         Notices
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         Important announcements and updates for teachers.
                    </p>
               </div>

               {isLoading ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
                         Loading notices...
                    </div>
               ) : isError ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
                         <p className="text-sm text-red-600">Could not load notices.</p>
                         <button
                              onClick={() => refetch()}
                              className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
                         >
                              Try again
                         </button>
                    </div>
               ) : notices.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center">
                         <h2 className="font-semibold text-slate-800">No notices available</h2>
                         <p className="mt-1 text-sm text-slate-500">
                              There are no relevant published notices at the moment.
                         </p>
                    </div>
               ) : (
                    <div className="space-y-4">
                         {notices.map((notice) => (
                              <article
                                   key={notice._id}
                                   className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-200"
                              >
                                   <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                             <h2 className="font-heading text-lg font-semibold text-slate-900">
                                                  {notice.title}
                                             </h2>
                                             <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                                                  <span>
                                                       Published: {formatDate(notice.publishedAt)}
                                                  </span>
                                                  {notice.department && (
                                                       <span>Department: {notice.department.name}</span>
                                                  )}
                                                  {notice.academicSession && (
                                                       <span>Session: {notice.academicSession.name}</span>
                                                  )}
                                                  {notice.semester && (
                                                       <span>Semester: {notice.semester}</span>
                                                  )}
                                             </div>
                                        </div>

                                        <span className="shrink-0 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
                                             Published
                                        </span>
                                   </div>

                                   <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                        {notice.content}
                                   </p>

                                   {notice.expiresAt && (
                                        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
                                             Expires: {formatDate(notice.expiresAt)}
                                        </p>
                                   )}
                              </article>
                         ))}
                    </div>
               )}
          </div>
     );
}
