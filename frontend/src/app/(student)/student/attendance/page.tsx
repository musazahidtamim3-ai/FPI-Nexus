
"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { studentService } from "@/services/student.service";

export default function StudentAttendancePage() {
     const [startDate, setStartDate] = useState("");
     const [endDate, setEndDate] = useState("");

     const { data, isLoading, isError } = useQuery({
          queryKey: ["student-attendance", startDate, endDate],
          queryFn: () =>
               studentService.getAttendance({
                    limit: 100,
                    startDate: startDate || undefined,
                    endDate: endDate || undefined,
               }),
     });

     if (isLoading) return <p className="p-8 text-slate-500">Loading attendance...</p>;
     if (isError) return <p className="p-8 text-red-500">Unable to load attendance.</p>;

     const attendance = data || [];

     const records = attendance.map((session) => ({
          ...session,
          ownRecord: session.records[0],
     }));

     const present = records.filter((item) => item.ownRecord?.status === "present").length;
     const absent = records.filter((item) => item.ownRecord?.status === "absent").length;
     const late = records.filter((item) => item.ownRecord?.status === "late").length;

     const total = present + absent + late;
     const rate = total ? (((present + late) / total) * 100).toFixed(1) : "0.0";

     const statusStyle = {
          present: "bg-emerald-50 text-emerald-700",
          absent: "bg-red-50 text-red-700",
          late: "bg-amber-50 text-amber-700",
     };

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
                    <p className="mt-1 text-sm text-slate-500">Track your daily class attendance.</p>
               </div>

               <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                         { label: "Attendance Rate", value: `${rate}%`, icon: CalendarDays, color: "text-violet-600 bg-violet-50" },
                         { label: "Present", value: present, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
                         { label: "Absent", value: absent, icon: XCircle, color: "text-red-600 bg-red-50" },
                         { label: "Late", value: late, icon: Clock3, color: "text-amber-600 bg-amber-50" },
                    ].map((item) => (
                         <div key={item.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                              <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                                   <item.icon size={21} />
                              </div>
                              <p className="text-sm text-slate-500">{item.label}</p>
                              <h3 className="mt-1 text-2xl font-bold text-slate-900">{item.value}</h3>
                         </div>
                    ))}
               </div>

               <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                         <div>
                              <h2 className="font-bold text-slate-900">Attendance History</h2>
                              <p className="mt-1 text-xs text-slate-500">Filter records by date.</p>
                         </div>

                         <div className="flex flex-wrap gap-2">
                              <input
                                   type="date"
                                   value={startDate}
                                   onChange={(e) => setStartDate(e.target.value)}
                                   className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                              />
                              <input
                                   type="date"
                                   value={endDate}
                                   min={startDate || undefined}
                                   onChange={(e) => setEndDate(e.target.value)}
                                   className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                              />
                              <button
                                   onClick={() => {
                                        setStartDate("");
                                        setEndDate("");
                                   }}
                                   className="rounded-lg bg-violet-50 px-4 py-2 text-sm font-medium text-violet-700"
                              >
                                   Clear
                              </button>
                         </div>
                    </div>

                    <div className="overflow-x-auto">
                         <table className="w-full min-w-[600px] text-left text-sm">
                              <thead>
                                   <tr className="border-b border-slate-100 text-xs text-slate-400">
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 font-medium">Subject</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 font-medium">Remarks</th>
                                   </tr>
                              </thead>
                              <tbody>
                                   {records.map((item) => (
                                        <tr key={item._id} className="border-b border-slate-50 last:border-0">
                                             <td className="px-4 py-4 font-medium text-slate-700">
                                                  {new Date(item.date).toLocaleDateString("en-GB")}
                                             </td>
                                             <td className="px-4 py-4 text-slate-600">
                                                  {item.subject?.name || "Unknown"}
                                             </td>
                                             <td className="px-4 py-4">
                                                  {item.ownRecord?.status ? (
                                                       <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[item.ownRecord.status]}`}>
                                                            {item.ownRecord.status}
                                                       </span>
                                                  ) : "—"}
                                             </td>
                                             <td className="px-4 py-4 text-slate-500">
                                                  {item.ownRecord?.remarks || "—"}
                                             </td>
                                        </tr>
                                   ))}

                                   {records.length === 0 && (
                                        <tr>
                                             <td colSpan={4} className="px-4 py-12 text-center text-slate-400">
                                                  No attendance records found.
                                             </td>
                                        </tr>
                                   )}
                              </tbody>
                         </table>
                    </div>
               </div>
          </div>
     );
}
