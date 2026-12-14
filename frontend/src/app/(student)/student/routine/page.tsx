"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Download, RefreshCw } from "lucide-react";
import { studentService } from "@/services/student.service";

const DAYS = [
     "Saturday",
     "Sunday",
     "Monday",
     "Tuesday",
     "Wednesday",
     "Thursday",
     "Friday",
];

interface StudentRoutineItem {
     _id: string;
     dayOfWeek?: string;
     startTime?: string;
     endTime?: string;
     room?: string;
     semester?: number | string;
     subject?: {
          name?: string;
          code?: string;
     } | null;
     teacher?: {
          user?: {
               fullName?: string;
          } | null;
     } | null;
     department?: {
          name?: string;
          code?: string;
     } | null;
}

function extractStudentRoutine(raw: unknown): StudentRoutineItem[] {
     if (Array.isArray(raw)) return raw as StudentRoutineItem[];
     if (raw && typeof raw === "object") {
          const obj = raw as Record<string, unknown>;
          if (Array.isArray(obj.data)) return obj.data as StudentRoutineItem[];
          if (obj.data && typeof obj.data === "object") {
               const nested = obj.data as Record<string, unknown>;
               if (Array.isArray(nested.data)) return nested.data as StudentRoutineItem[];
               if (Array.isArray(nested.items)) return nested.items as StudentRoutineItem[];
          }
     }
     return [];
}

export default function StudentRoutinePage() {
     const { data, isLoading, isError, refetch, isFetching } = useQuery({
          queryKey: ["student-routine"],
          queryFn: () => studentService.getRoutine({ limit: 100 }),
     });

     const routine = extractStudentRoutine(data);

     const sortedRoutine = [...routine].sort((a, b) => {
          const dayA = DAYS.indexOf(a.dayOfWeek ?? "");
          const dayB = DAYS.indexOf(b.dayOfWeek ?? "");
          const normalizedDayA = dayA === -1 ? DAYS.length : dayA;
          const normalizedDayB = dayB === -1 ? DAYS.length : dayB;

          if (normalizedDayA !== normalizedDayB) {
               return normalizedDayA - normalizedDayB;
          }

          return (a.startTime ?? "").localeCompare(b.startTime ?? "");
     });

     const handleDownloadPdf = () => {
          window.print();
     };

     return (
          <div className="space-y-6">
               <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #student-routine-print-area,
          #student-routine-print-area * {
            visibility: visible;
          }
          #student-routine-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

               {/* Page Header & Actions */}
               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                         <h1 className="font-heading text-2xl font-bold text-slate-900">
                              Class Routine
                         </h1>
                         <p className="mt-1 text-sm text-slate-500">
                              Your weekly academic schedule.
                         </p>
                    </div>

                    <div className="no-print flex items-center gap-2.5">
                         <button
                              type="button"
                              onClick={() => void refetch()}
                              disabled={isFetching}
                              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60"
                         >
                              <RefreshCw
                                   className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
                              />
                              <span>Refresh</span>
                         </button>

                         <button
                              type="button"
                              onClick={handleDownloadPdf}
                              disabled={sortedRoutine.length === 0}
                              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                         >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download PDF</span>
                         </button>
                    </div>
               </div>

               {/* Routine Table Card */}
               <div
                    id="student-routine-print-area"
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
               >
                    <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
                         <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-purple-500">
                                   <CalendarDays className="h-5 w-5" />
                              </div>
                              <div>
                                   <h2 className="font-semibold text-slate-900">Weekly Timetable</h2>
                                   <p className="text-xs text-slate-500">
                                        {sortedRoutine.length} scheduled class(es) • FPI NEXUS
                                   </p>
                              </div>
                         </div>
                    </div>

                    {isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading routine...
                         </p>
                    ) : isError ? (
                         <div className="py-10 text-center">
                              <p className="text-sm font-medium text-red-600">
                                   Unable to load routine.
                              </p>
                              <button
                                   type="button"
                                   onClick={() => void refetch()}
                                   className="mt-3 rounded-xl bg-purple-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700"
                              >
                                   Try again
                              </button>
                         </div>
                    ) : sortedRoutine.length === 0 ? (
                         <div className="py-10 text-center">
                              <p className="font-semibold text-slate-800">No routine available</p>
                              <p className="mt-1 text-sm text-slate-500">
                                   Your class schedule has not been published yet.
                              </p>
                         </div>
                    ) : (
                         <div className="overflow-x-auto">
                              <table className="w-full min-w-[720px] text-left text-sm">
                                   <thead>
                                        <tr className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                                             <th className="px-4 py-3 font-semibold">Day</th>
                                             <th className="px-4 py-3 font-semibold">Time</th>
                                             <th className="px-4 py-3 font-semibold">Subject</th>
                                             <th className="px-4 py-3 font-semibold">Teacher</th>
                                             <th className="px-4 py-3 font-semibold">Room</th>
                                        </tr>
                                   </thead>
                                   <tbody>
                                        {sortedRoutine.map((item) => (
                                             <tr
                                                  key={item._id}
                                                  className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/80"
                                             >
                                                  <td className="px-4 py-4 font-medium text-slate-800">
                                                       {item.dayOfWeek || "—"}
                                                  </td>
                                                  <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                                                       {item.startTime || "—"} – {item.endTime || "—"}
                                                  </td>
                                                  <td className="px-4 py-4">
                                                       <p className="font-semibold text-slate-900">
                                                            {item.subject?.name || "Subject"}
                                                       </p>
                                                       <p className="mt-1 text-xs text-slate-500">
                                                            {item.subject?.code || "—"}
                                                       </p>
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.teacher?.user?.fullName || "Teacher not specified"}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.room || "Room not specified"}
                                                  </td>
                                             </tr>
                                        ))}
                                   </tbody>
                              </table>
                         </div>
                    )}
               </div>
          </div>
     );
}