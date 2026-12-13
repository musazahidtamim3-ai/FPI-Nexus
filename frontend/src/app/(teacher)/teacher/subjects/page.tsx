
"use client";

import { useQuery } from "@tanstack/react-query";
import { teacherApi } from "@/services/teacher.service";

export default function TeacherSubjectsPage() {
     const { data, isLoading, isError, refetch } = useQuery({
          queryKey: ["teacher", "subjects"],
          queryFn: () => teacherApi.getAssignedSubjects({ limit: 100 }),
     });

     const subjects = data?.data ?? [];

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="font-heading text-2xl font-bold text-slate-900">
                         Assigned Subjects
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                         View the subjects assigned to you.
                    </p>
               </div>

               <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="mb-5 flex items-center justify-between">
                         <div>
                              <h2 className="font-semibold text-slate-900">My Subjects</h2>
                              <p className="mt-1 text-sm text-slate-500">
                                   {subjects.length} assigned subject(s)
                              </p>
                         </div>
                    </div>

                    {isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading assigned subjects...
                         </p>
                    ) : isError ? (
                         <div className="py-10 text-center">
                              <p className="text-sm text-red-600">
                                   Could not load assigned subjects.
                              </p>
                              <button
                                   onClick={() => refetch()}
                                   className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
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
                                        <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                             <th className="px-4 py-3 font-semibold">Subject</th>
                                             <th className="px-4 py-3 font-semibold">Department</th>
                                             <th className="px-4 py-3 font-semibold">Semester</th>
                                             <th className="px-4 py-3 font-semibold">Session</th>
                                             <th className="px-4 py-3 font-semibold">Credits</th>
                                             <th className="px-4 py-3 font-semibold">Status</th>
                                        </tr>
                                   </thead>
                                   <tbody>
                                        {subjects.map((item) => (
                                             <tr
                                                  key={item._id}
                                                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                                             >
                                                  <td className="px-4 py-4">
                                                       <p className="font-semibold text-slate-900">
                                                            {item.subject.name}
                                                       </p>
                                                       <p className="mt-1 text-xs text-slate-500">
                                                            {item.subject.code}
                                                       </p>
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.department.name}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       Semester {item.semester}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.academicSession.name}
                                                  </td>
                                                  <td className="px-4 py-4 text-slate-600">
                                                       {item.subject.credits ?? "—"}
                                                  </td>
                                                  <td className="px-4 py-4">
                                                       <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
                                                            {item.isActive ? "Active" : "Inactive"}
                                                       </span>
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
