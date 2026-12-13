
"use client";

import { useQuery } from "@tanstack/react-query";
import { Clock3, BookOpen, UserRound } from "lucide-react";
import { studentService } from "@/services/student.service";

const DAYS = [
     "Saturday", "Sunday", "Monday", "Tuesday",
     "Wednesday", "Thursday", "Friday",
];

export default function StudentRoutinePage() {
     const { data, isLoading, isError } = useQuery({
          queryKey: ["student-routine"],
          queryFn: () => studentService.getRoutine({ limit: 100 }),
     });

     if (isLoading) return <p className="p-8 text-slate-500">Loading routine...</p>;
     if (isError) return <p className="p-8 text-red-500">Unable to load routine.</p>;

     const routine = data || [];

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-2xl font-bold text-slate-900">Class Routine</h1>
                    <p className="mt-1 text-sm text-slate-500">Your weekly academic schedule.</p>
               </div>

               {routine.length === 0 ? (
                    <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
                         <Clock3 className="mx-auto text-violet-500" size={40} />
                         <p className="mt-4 font-semibold text-slate-800">No routine available</p>
                         <p className="mt-1 text-sm text-slate-500">Your class schedule has not been published yet.</p>
                    </div>
               ) : (
                    <div className="space-y-6">
                         {DAYS.filter((day) => routine.some((item) => item.dayOfWeek === day)).map((day) => (
                              <section key={day}>
                                   <h2 className="mb-3 font-bold text-slate-800">{day}</h2>
                                   <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                        {routine.filter((item) => item.dayOfWeek === day).map((item) => (
                                             <div key={item._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                                  <div className="flex items-start justify-between gap-3">
                                                       <div>
                                                            <h3 className="font-bold text-slate-900">
                                                                 {item.subject?.name || "Subject"}
                                                            </h3>
                                                            <p className="mt-1 text-xs text-slate-500">{item.subject?.code || ""}</p>
                                                       </div>
                                                       <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                                                            {item.startTime} – {item.endTime}
                                                       </span>
                                                  </div>

                                                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
                                                       <p className="flex items-center gap-2">
                                                            <UserRound size={16} className="text-violet-500" />
                                                            {item.teacher?.user?.fullName || "Teacher not specified"}
                                                       </p>
                                                       <p className="flex items-center gap-2">
                                                            <BookOpen size={16} className="text-violet-500" />
                                                            {item.room || "Room not specified"}
                                                       </p>
                                                  </div>
                                             </div>
                                        ))}
                                   </div>
                              </section>
                         ))}
                    </div>
               )}
          </div>
     );
}
