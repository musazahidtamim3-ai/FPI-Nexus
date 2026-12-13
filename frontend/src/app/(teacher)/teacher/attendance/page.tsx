
"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Select, SelectItem, Spinner } from "@heroui/react";
import { CalendarDays, ClipboardCheck, RefreshCw } from "lucide-react";

import { teacherApi } from "@/services/teacher.service";
import {
     AttendanceStatus,
     TeacherAttendanceRecord,
     TeacherStudent,
} from "@/types/teacher";

import {
     ErrorState,
     EmptyState,
     PageHeader,
     StatusBadge,
} from "@/components/ui";

type AttendanceMap = Record<string, AttendanceStatus>;

const statusOptions: AttendanceStatus[] = [
     "present",
     "absent",
     "late",
];

function todayDate() {
     const date = new Date();
     const year = date.getFullYear();
     const month = String(date.getMonth() + 1).padStart(2, "0");
     const day = String(date.getDate()).padStart(2, "0");

     return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
     return new Date(date).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
     });
}

export default function TeacherAttendancePage() {
     const queryClient = useQueryClient();

     const [selectedSubject, setSelectedSubject] = useState("");
     const [selectedSession, setSelectedSession] = useState("");
     const [attendanceDate, setAttendanceDate] = useState(todayDate());
     const [attendance, setAttendance] = useState<AttendanceMap>({});
     const [historySubject, setHistorySubject] = useState("");

     const [successMessage, setSuccessMessage] = useState("");
     const [errorMessage, setErrorMessage] = useState("");

     // Assigned subjects
     const subjectsQuery = useQuery({
          queryKey: ["teacher", "attendance-subjects"],
          queryFn: () =>
               teacherApi.getAssignedSubjects({ limit: 100 }),
     });

     const subjects = subjectsQuery.data?.data ?? [];

     const activeSubject = subjects.find(
          (item) => item.subject._id === selectedSubject
     );

     // Student list for selected subject
     const studentsQuery = useQuery({
          queryKey: [
               "teacher",
               "attendance-students",
               selectedSubject,
               selectedSession,
          ],
          queryFn: () =>
               teacherApi.getSubjectStudents(selectedSubject, {
                    limit: 500,
                    ...(selectedSession
                         ? { academicSession: selectedSession }
                         : {}),
               }),
          enabled: Boolean(selectedSubject),
     });

     const students: TeacherStudent[] =
          studentsQuery.data?.data ?? [];

     // Attendance history
     const historyQuery = useQuery({
          queryKey: [
               "teacher",
               "attendance-history",
               historySubject,
          ],
          queryFn: () =>
               teacherApi.getAttendanceHistory({
                    limit: 100,
                    ...(historySubject ? { subject: historySubject } : {}),
               }),
     });

     const history: TeacherAttendanceRecord[] =
          historyQuery.data?.data ?? [];

     // Default every student to present
     const attendanceCounts = useMemo(() => {
          const counts = {
               present: 0,
               absent: 0,
               late: 0,
          };

          students.forEach((student) => {
               const status = attendance[student._id] ?? "present";
               counts[status]++;
          });

          return counts;
     }, [students, attendance]);

     const submitMutation = useMutation({
          mutationFn: () => {
               if (!activeSubject) {
                    throw new Error("Please select a subject.");
               }

               if (!selectedSession) {
                    throw new Error("Academic session is missing.");
               }

               if (students.length === 0) {
                    throw new Error("No students found for this subject.");
               }

               return teacherApi.submitAttendance({
                    subject: activeSubject.subject._id,
                    academicSession: selectedSession,
                    date: new Date(
                         `${attendanceDate}T00:00:00.000Z`
                    ).toISOString(),
                    records: students.map((student) => ({
                         student: student._id,
                         status: attendance[student._id] ?? "present",
                    })),
               });
          },
          onSuccess: () => {
               setSuccessMessage("Attendance submitted successfully.");
               setErrorMessage("");
               setAttendance({});
               queryClient.invalidateQueries({
                    queryKey: ["teacher", "attendance-history"],
               });
          },
          onError: (error: Error) => {
               setSuccessMessage("");
               setErrorMessage(error.message || "Failed to submit attendance.");
          },
     });

     function updateStatus(
          studentId: string,
          status: AttendanceStatus
     ) {
          setAttendance((previous) => ({
               ...previous,
               [studentId]: status,
          }));
     }

     function markAll(status: AttendanceStatus) {
          const updated: AttendanceMap = {};

          students.forEach((student) => {
               updated[student._id] = status;
          });

          setAttendance(updated);
     }

     function getStatusLabel(status: AttendanceStatus) {
          if (status === "present") return "Present";
          if (status === "absent") return "Absent";
          return "Late";
     }

     if (subjectsQuery.isLoading) {
          return (
               <div className="flex min-h-64 items-center justify-center">
                    <Spinner size="lg" color="primary" />
               </div>
          );
     }

     if (subjectsQuery.isError) {
          return (
               <ErrorState
                    title="Unable to load assigned subjects"
                    description={subjectsQuery.error.message}
                    onRetry={() => subjectsQuery.refetch()}
               />
          );
     }

     return (
          <div className="space-y-7">
               <PageHeader
                    title="Attendance Management"
                    description="Record and manage attendance for your assigned subjects."
               />

               {/* Attendance form */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                         <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                              <ClipboardCheck size={21} />
                         </div>
                         <div>
                              <h2 className="font-heading text-lg font-semibold text-slate-900">
                                   Take Attendance
                              </h2>
                              <p className="text-sm text-slate-500">
                                   Select a subject and mark student attendance.
                              </p>
                         </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                         <div>
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                   Subject
                              </label>
                              <Select
                                   aria-label="Select subject"
                                   placeholder="Choose a subject"
                                   selectedKeys={
                                        selectedSubject ? [selectedSubject] : []
                                   }
                                   onChange={(event) => {
                                        const value = event.target.value;
                                        setSelectedSubject(value);

                                        const subject = subjects.find(
                                             (item) => item.subject._id === value
                                        );

                                        setSelectedSession(
                                             subject?.academicSession?._id ?? ""
                                        );

                                        setAttendance({});
                                        setSuccessMessage("");
                                        setErrorMessage("");
                                   }}
                              >
                                   {subjects.map((item) => (
                                        <SelectItem key={item.subject._id}>
                                             {item.subject.name} ({item.subject.code})
                                        </SelectItem>
                                   ))}
                              </Select>
                         </div>

                         <div>
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                   Attendance Date
                              </label>
                              <input
                                   type="date"
                                   value={attendanceDate}
                                   max={todayDate()}
                                   onChange={(event) =>
                                        setAttendanceDate(event.target.value)
                                   }
                                   className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600"
                              />
                         </div>
                    </div>

                    {activeSubject && (
                         <div className="mt-4 rounded-xl bg-teal-50/70 p-4">
                              <p className="text-sm font-semibold text-teal-900">
                                   {activeSubject.subject.name}
                              </p>
                              <p className="mt-1 text-xs text-teal-700">
                                   {activeSubject.department.name} · Semester{" "}
                                   {activeSubject.semester} ·{" "}
                                   {activeSubject.academicSession.name}
                              </p>
                         </div>
                    )}

                    {errorMessage && (
                         <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                              {errorMessage}
                         </div>
                    )}

                    {successMessage && (
                         <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                              {successMessage}
                         </div>
                    )}

                    {selectedSubject && (
                         <div className="mt-6">
                              {studentsQuery.isLoading ? (
                                   <div className="flex justify-center py-12">
                                        <Spinner color="primary" />
                                   </div>
                              ) : studentsQuery.isError ? (
                                   <ErrorState
                                        title="Unable to load students"
                                        description={studentsQuery.error.message}
                                        onRetry={() => studentsQuery.refetch()}
                                   />
                              ) : students.length === 0 ? (
                                   <EmptyState
                                        title="No students found"
                                        description="There are no students available for this subject."
                                   />
                              ) : (
                                   <>
                                        {/* Summary */}
                                        <div className="mb-5 grid grid-cols-3 gap-3">
                                             <div className="rounded-xl bg-green-50 p-3">
                                                  <p className="text-xs text-green-700">Present</p>
                                                  <p className="mt-1 text-xl font-bold text-green-800">
                                                       {attendanceCounts.present}
                                                  </p>
                                             </div>
                                             <div className="rounded-xl bg-red-50 p-3">
                                                  <p className="text-xs text-red-700">Absent</p>
                                                  <p className="mt-1 text-xl font-bold text-red-800">
                                                       {attendanceCounts.absent}
                                                  </p>
                                             </div>
                                             <div className="rounded-xl bg-amber-50 p-3">
                                                  <p className="text-xs text-amber-700">Late</p>
                                                  <p className="mt-1 text-xl font-bold text-amber-800">
                                                       {attendanceCounts.late}
                                                  </p>
                                             </div>
                                        </div>

                                        {/* Bulk actions */}
                                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                             <p className="text-sm font-semibold text-slate-700">
                                                  Students ({students.length})
                                             </p>

                                             <div className="flex flex-wrap gap-2">
                                                  <Button
                                                       size="sm"
                                                       variant="flat"
                                                       color="success"
                                                       onPress={() => markAll("present")}
                                                  >
                                                       All Present
                                                  </Button>
                                                  <Button
                                                       size="sm"
                                                       variant="flat"
                                                       color="danger"
                                                       onPress={() => markAll("absent")}
                                                  >
                                                       All Absent
                                                  </Button>
                                             </div>
                                        </div>

                                        {/* Student list */}
                                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                                             <table className="w-full min-w-[650px] text-left text-sm">
                                                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                                       <tr>
                                                            <th className="px-4 py-3">Student</th>
                                                            <th className="px-4 py-3">Roll</th>
                                                            <th className="px-4 py-3">Attendance Status</th>
                                                       </tr>
                                                  </thead>
                                                  <tbody className="divide-y divide-slate-100">
                                                       {students.map((student) => {
                                                            const status =
                                                                 attendance[student._id] ?? "present";

                                                            return (
                                                                 <tr key={student._id}>
                                                                      <td className="px-4 py-3">
                                                                           <p className="font-medium text-slate-800">
                                                                                {student.user.fullName}
                                                                           </p>
                                                                           <p className="text-xs text-slate-500">
                                                                                {student.studentId}
                                                                           </p>
                                                                      </td>
                                                                      <td className="px-4 py-3 text-slate-600">
                                                                           {student.rollNumber}
                                                                      </td>
                                                                      <td className="px-4 py-3">
                                                                           <div className="flex flex-wrap gap-2">
                                                                                {statusOptions.map((option) => (
                                                                                     <button
                                                                                          key={option}
                                                                                          type="button"
                                                                                          onClick={() =>
                                                                                               updateStatus(student._id, option)
                                                                                          }
                                                                                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${status === option
                                                                                                    ? option === "present"
                                                                                                         ? "bg-green-600 text-white"
                                                                                                         : option === "absent"
                                                                                                              ? "bg-red-600 text-white"
                                                                                                              : "bg-amber-500 text-white"
                                                                                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                                                               }`}
                                                                                     >
                                                                                          {getStatusLabel(option)}
                                                                                     </button>
                                                                                ))}
                                                                           </div>
                                                                      </td>
                                                                 </tr>
                                                            );
                                                       })}
                                                  </tbody>
                                             </table>
                                        </div>

                                        <div className="mt-5 flex justify-end">
                                             <Button
                                                  color="primary"
                                                  className="bg-teal-700 font-semibold text-white"
                                                  isLoading={submitMutation.isPending}
                                                  isDisabled={
                                                       !selectedSession ||
                                                       !attendanceDate ||
                                                       submitMutation.isPending
                                                  }
                                                  onPress={() => submitMutation.mutate()}
                                             >
                                                  Submit Attendance
                                             </Button>
                                        </div>
                                   </>
                              )}
                         </div>
                    )}
               </section>

               {/* Attendance history */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                         <div className="flex items-center gap-3">
                              <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">
                                   <CalendarDays size={21} />
                              </div>
                              <div>
                                   <h2 className="font-heading text-lg font-semibold text-slate-900">
                                        Attendance History
                                   </h2>
                                   <p className="text-sm text-slate-500">
                                        Previously submitted attendance records.
                                   </p>
                              </div>
                         </div>

                         <Button
                              isIconOnly
                              size="sm"
                              variant="flat"
                              aria-label="Refresh attendance history"
                              onPress={() => historyQuery.refetch()}
                         >
                              <RefreshCw size={16} />
                         </Button>
                    </div>

                    <div className="mb-4 max-w-sm">
                         <Select
                              aria-label="Filter history by subject"
                              placeholder="All assigned subjects"
                              selectedKeys={
                                   historySubject ? [historySubject] : []
                              }
                              onChange={(event) =>
                                   setHistorySubject(event.target.value)
                              }
                         >
                              {subjects.map((item) => (
                                   <SelectItem key={item.subject._id}>
                                        {item.subject.name}
                                   </SelectItem>
                              ))}
                         </Select>
                    </div>

                    {historyQuery.isLoading ? (
                         <div className="flex justify-center py-10">
                              <Spinner />
                         </div>
                    ) : historyQuery.isError ? (
                         <ErrorState
                              title="Unable to load attendance history"
                              description={historyQuery.error.message}
                              onRetry={() => historyQuery.refetch()}
                         />
                    ) : history.length === 0 ? (
                         <EmptyState
                              title="No attendance records"
                              description="Submitted attendance records will appear here."
                         />
                    ) : (
                         <div className="overflow-x-auto rounded-xl border border-slate-200">
                              <table className="w-full min-w-[650px] text-left text-sm">
                                   <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                             <th className="px-4 py-3">Date</th>
                                             <th className="px-4 py-3">Subject</th>
                                             <th className="px-4 py-3">Present</th>
                                             <th className="px-4 py-3">Absent</th>
                                             <th className="px-4 py-3">Late</th>
                                        </tr>
                                   </thead>
                                   <tbody className="divide-y divide-slate-100">
                                        {history.map((record) => {
                                             const counts = {
                                                  present: 0,
                                                  absent: 0,
                                                  late: 0,
                                             };

                                             record.records.forEach((item) => {
                                                  counts[item.status]++;
                                             });

                                             return (
                                                  <tr key={record._id}>
                                                       <td className="px-4 py-3 text-slate-600">
                                                            {formatDate(record.date)}
                                                       </td>
                                                       <td className="px-4 py-3">
                                                            <p className="font-medium text-slate-800">
                                                                 {record.subject.name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                 {record.subject.code}
                                                            </p>
                                                       </td>
                                                       <td className="px-4 py-3 font-medium text-green-700">
                                                            {counts.present}
                                                       </td>
                                                       <td className="px-4 py-3 font-medium text-red-700">
                                                            {counts.absent}
                                                       </td>
                                                       <td className="px-4 py-3 font-medium text-amber-700">
                                                            {counts.late}
                                                       </td>
                                                  </tr>
                                             );
                                        })}
                                   </tbody>
                              </table>
                         </div>
                    )}
               </section>
          </div>
     );
}
