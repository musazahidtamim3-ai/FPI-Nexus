
"use client";

import { useQuery } from "@tanstack/react-query";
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

export default function TeacherRoutinePage() {
     const { data, isLoading, isError, refetch } = useQuery({
          queryKey: ["teacher", "routine"],
          queryFn: () => teacherApi.getRoutine(),
     });

     const routine = data?.data ?? [];

     const sortedRoutine = [...routine].sort((a, b) => {
          const dayDifference =
               DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek);

          return dayDifference || a.startTime.localeCompare(b.startTime);
     });

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="font-heading text-2xl font-bold text-slate-900">
                         My Routine
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         View your assigned class schedule.
                    </p>
               </div>

               <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-5">
                         <h2 className="font-semibold text-slate-900">Class Schedule</h2>
                         <p className="mt-1 text-sm text-slate-500">
                              {routine.length} scheduled class(es)
                         </p>
                    </div>

                    {isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading routine...
                         </p>
                    ) : isError ? (
                         <div className="py-10 text-center">
                              <p className="text-sm text-red-600">
                                   Could not load your routine.
                              </p>
                              <button
                                   onClick={() => refetch()}
                                   className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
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
                                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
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
                                                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                                             >
                                                  <td className="px-4 py-4 font-medium text-slate-800">
                                                       {item.dayOfWeek}
                                                  </td>
                                                  <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                                                       {item.startTime} – {item.endTime}
                                                  </td>
                                                  <td className="px-4 py-4">
                                                       <p className="font-semibold text-slate-900">
                                                            {item.subject.name}
                                                       </p>
                                                       <p className="mt-1 text-xs text-slate-500">
                                                            {item.subject.code}
                                                       </p>
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       Semester {item.semester}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.department.name}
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
