"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Download, RefreshCw } from "lucide-react";
import { teacherApi } from "@/services/teacher.service";

const DAYS = [
     "Saturday",
     "Sunday",
     "Monday",
     "Tuesday",
     "Wednesday",
     "Thursday",
     "Friday",
];

interface RoutineSlotItem {
     _id: string;
     dayOfWeek?: string;
     startTime?: string;
     endTime?: string;
     semester?: number | string;
     room?: string;
     subject?: {
          name?: string;
          code?: string;
     } | null;
     department?: {
          name?: string;
          code?: string;
     } | null;
}

function extractRoutineItems(raw: unknown): RoutineSlotItem[] {
     if (Array.isArray(raw)) return raw as RoutineSlotItem[];
     if (raw && typeof raw === "object") {
          const obj = raw as Record<string, unknown>;
          if (Array.isArray(obj.data)) return obj.data as RoutineSlotItem[];
          if (obj.data && typeof obj.data === "object") {
               const nested = obj.data as Record<string, unknown>;
               if (Array.isArray(nested.data)) return nested.data as RoutineSlotItem[];
               if (Array.isArray(nested.items)) return nested.items as RoutineSlotItem[];
          }
     }
     return [];
}

export default function TeacherRoutinePage() {
     const { data, isLoading, isError, refetch, isFetching } = useQuery({
          queryKey: ["teacher", "routine"],
          queryFn: () => teacherApi.getRoutine(),
     });

     const routine = extractRoutineItems(data);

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
               {/* Print-only clean stylesheet so sidebar/buttons don't clutter the exported PDF */}
               <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #teacher-routine-print-area,
          #teacher-routine-print-area * {
            visibility: visible;
          }
          #teacher-routine-print-area {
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

               {/* Page Header & Download PDF Button */}
               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                         <h1 className="font-heading text-2xl font-bold text-slate-900">
                              My Routine
                         </h1>
                         <p className="mt-1 text-sm text-slate-500">
                              View and export your assigned class schedule as a PDF.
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
                              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                         >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download PDF</span>
                         </button>
                    </div>
               </div>

               {/* Printable Routine Container */}
               <div
                    id="teacher-routine-print-area"
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
               >
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                         <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-teal-500">
                                   <CalendarDays className="h-5 w-5" />
                              </div>
                              <div>
                                   <h2 className="font-semibold text-slate-900">Class Schedule</h2>
                                   <p className="text-xs text-slate-500">
                                        {routine.length} scheduled classes • FPI NEXUS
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
                                   Could not load your routine.
                              </p>
                              <button
                                   type="button"
                                   onClick={() => void refetch()}
                                   className="mt-3 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                              >
                                   Try again
                              </button>
                         </div>
                    ) : sortedRoutine.length === 0 ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              No classes are scheduled for you.
                         </p>
                    ) : (
                         <div className="overflow-x-auto">
                              <table className="w-full min-w-[700px] text-left text-sm">
                                   <thead>
                                        <tr className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                                             <th className="px-4 py-3 font-semibold">Day</th>
                                             <th className="px-4 py-3 font-semibold">Time</th>
                                             <th className="px-4 py-3 font-semibold">Subject</th>
                                             <th className="px-4 py-3 font-semibold">Semester</th>
                                             <th className="px-4 py-3 font-semibold">Department</th>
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
                                                            {item.subject?.name || "Unnamed Subject"}
                                                       </p>
                                                       <p className="mt-1 text-xs text-slate-500">
                                                            {item.subject?.code || "—"}
                                                       </p>
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.semester ? `Semester ${item.semester}` : "—"}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.department?.name || item.department?.code || "—"}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.room || "—"}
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