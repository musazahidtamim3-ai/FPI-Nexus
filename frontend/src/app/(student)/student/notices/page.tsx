"use client";

import { useQuery } from "@tanstack/react-query";
import {
     Bell,
     CalendarDays,
     Clock,
     Loader2,
     AlertCircle,
     Pin,
} from "lucide-react";
import { studentService } from "@/services/student.service";

function formatDate(date?: string) {
     if (!date) return "Date unavailable";

     return new Date(date).toLocaleDateString("en-BD", {
          day: "numeric",
          month: "long",
          year: "numeric",
     });
}

export default function StudentNoticesPage() {
     const { data: notices = [], isLoading, isError } = useQuery({
          queryKey: ["student-notices"],
          queryFn: () => studentService.getNotices(),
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
                    Unable to load notices. Please try again.
               </div>
          );
     }

     return (
          <div className="space-y-6">
               <div>
                    <p className="text-sm font-semibold text-violet-600">INFORMATION</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900">
                         Notice Board
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         Stay updated with the latest academic announcements and notices.
                    </p>
               </div>

               <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-5">
                    <div className="rounded-xl bg-white p-3 text-violet-600">
                         <Bell size={23} />
                    </div>
                    <div>
                         <p className="text-sm text-slate-600">Available Notices</p>
                         <p className="text-2xl font-bold text-slate-900">{notices.length}</p>
                    </div>
               </div>

               {notices.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                         <Bell className="mx-auto text-slate-400" size={38} />
                         <h3 className="mt-3 font-semibold text-slate-800">
                              No notices available
                         </h3>
                         <p className="mt-1 text-sm text-slate-500">
                              New announcements will appear here.
                         </p>
                    </div>
               ) : (
                    <div className="space-y-4">
                         {notices.map((notice) => (
                              <article
                                   key={notice._id}
                                   className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200"
                              >
                                   <div className="flex items-start gap-4">
                                        <div className="hidden rounded-xl bg-violet-50 p-3 text-violet-600 sm:block">
                                             <Pin size={20} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                             <div className="flex flex-wrap items-center justify-between gap-2">
                                                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                                       Student Notice
                                                  </span>

                                                  {notice.semester && (
                                                       <span className="text-xs text-slate-500">
                                                            Semester {notice.semester}
                                                       </span>
                                                  )}
                                             </div>

                                             <h2 className="mt-3 text-lg font-bold text-slate-900">
                                                  {notice.title}
                                             </h2>

                                             <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                                  {notice.content}
                                             </p>

                                             <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                                  <span className="flex items-center gap-2">
                                                       <CalendarDays size={14} />
                                                       Published: {formatDate(notice.publishedAt)}
                                                  </span>

                                                  {notice.expiresAt && (
                                                       <span className="flex items-center gap-2">
                                                            <Clock size={14} />
                                                            Expires: {formatDate(notice.expiresAt)}
                                                       </span>
                                                  )}
                                             </div>
                                        </div>
                                   </div>
                              </article>
                         ))}
                    </div>
               )}
          </div>
     );
}