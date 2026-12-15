
"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teacherApi } from "@/services/teacher.service";
import { ExamRecord } from "@/types/admin";
import {
     TeacherResultRecord,
     TeacherStudent,
} from "@/types/teacher";
import { PageHeader } from "@/components/ui";

type ExamSubject = {
     subject: {
          _id: string;
          name: string;
          code: string;
          semester?: number;
     } | string;
     totalMarks: number;
     passMarks: number;
};

type MarkMap = Record<string, string>;

const inputClass =
     "h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-teal-600";

function getSubjectId(item: ExamSubject) {
     return typeof item.subject === "string"
          ? item.subject
          : item.subject._id;
}

function getSubjectName(item: ExamSubject) {
     return typeof item.subject === "string"
          ? "Subject"
          : `${item.subject.name} (${item.subject.code})`;
}

function getGradeColor(grade: string) {
     if (grade === "F") return "bg-red-50 text-red-700";
     if (grade === "A+" || grade === "A") {
          return "bg-green-50 text-green-700";
     }
     return "bg-teal-50 text-teal-700";
}

export default function TeacherResultsPage() {
     const queryClient = useQueryClient();

     const [selectedExam, setSelectedExam] = useState("");
     const [selectedSubject, setSelectedSubject] = useState("");
     const [selectedSession, setSelectedSession] = useState("");
     const [marks, setMarks] = useState<MarkMap>({});
     const [remarks, setRemarks] = useState("");
     const [message, setMessage] = useState("");
     const [errorMessage, setErrorMessage] = useState("");

     // Assigned exams
     const examsQuery = useQuery({
          queryKey: ["teacher", "result-exams"],
          queryFn: () => teacherApi.getExams({ limit: 100 }),
     });

     const exams: ExamRecord[] = examsQuery.data?.data ?? [];

     const activeExam = exams.find(
          (exam) => exam._id === selectedExam
     );

     const examSubjects: ExamSubject[] = (
          (activeExam?.subjects ?? []) as ExamSubject[]
     );

     const activeExamSubject = examSubjects.find(
          (item) => getSubjectId(item) === selectedSubject
     );

     const totalMarks = activeExamSubject?.totalMarks ?? 0;

     // Students for selected subject and exam session
     const studentsQuery = useQuery({
          queryKey: [
               "teacher",
               "result-students",
               selectedSubject,
               selectedSession,
          ],
          queryFn: () =>
               teacherApi.getSubjectStudents(selectedSubject, {
                    limit: 100,
                    ...(selectedSession
                         ? { academicSession: selectedSession }
                         : {}),
               }),
          enabled: Boolean(selectedSubject && selectedSession),
     });

     const students: TeacherStudent[] =
          studentsQuery.data?.data ?? [];

     // Existing published results
     const resultsQuery = useQuery({
          queryKey: ["teacher", "results", selectedExam, selectedSubject],
          queryFn: () =>
               teacherApi.getResults({
                    limit: 100,
                    ...(selectedExam ? { exam: selectedExam } : {}),
                    ...(selectedSubject ? { subject: selectedSubject } : {}),
               }),
     });

     const results: TeacherResultRecord[] =
          resultsQuery.data?.data ?? [];

     const enteredCount = useMemo(
          () =>
               students.filter(
                    (student) => marks[student._id]?.trim() !== undefined &&
                         marks[student._id]?.trim() !== ""
               ).length,
          [students, marks]
     );

     const invalidMarks = useMemo(() => {
          return students.some((student) => {
               const value = marks[student._id];

               if (value === undefined || value.trim() === "") return false;

               const number = Number(value);

               return (
                    !Number.isFinite(number) ||
                    number < 0 ||
                    number > totalMarks
               );
          });
     }, [students, marks, totalMarks]);

     const publishMutation = useMutation({
          mutationFn: () => {
               if (!selectedExam || !selectedSubject || !selectedSession) {
                    throw new Error("Please select an exam and subject.");
               }

               const entries = students
                    .filter((student) => {
                         const value = marks[student._id];
                         return value !== undefined && value.trim() !== "";
                    })
                    .map((student) => ({
                         student: student._id,
                         obtainedMarks: Number(marks[student._id]),
                         ...(remarks.trim() ? { remarks: remarks.trim() } : {}),
                    }));

               if (entries.length === 0) {
                    throw new Error("Enter marks for at least one student.");
               }

               if (invalidMarks) {
                    throw new Error(
                         `Marks must be between 0 and ${totalMarks}.`
                    );
               }

               return teacherApi.publishBulkResults({
                    exam: selectedExam,
                    subject: selectedSubject,
                    entries,
               });
          },
          onSuccess: () => {
               setMessage("Results published successfully.");
               setErrorMessage("");
               setMarks({});
               setRemarks("");

               queryClient.invalidateQueries({
                    queryKey: ["teacher", "results"],
               });
               queryClient.invalidateQueries({
                    queryKey: ["teacher", "analytics"],
               });
          },
          onError: (error: Error) => {
               setMessage("");
               setErrorMessage(error.message || "Failed to publish results.");
          },
     });

     function changeExam(examId: string) {
          const exam = exams.find((item) => item._id === examId);

          setSelectedExam(examId);
          setSelectedSubject("");
          setSelectedSession(exam?.academicSession?._id ?? "");
          setMarks({});
          setMessage("");
          setErrorMessage("");
     }

     function changeSubject(subjectId: string) {
          setSelectedSubject(subjectId);
          setMarks({});
          setMessage("");
          setErrorMessage("");
     }

     function updateMark(studentId: string, value: string) {
          setMarks((previous) => ({
               ...previous,
               [studentId]: value,
          }));
     }

     return (
          <div className="space-y-7">
               <PageHeader
                    title="Results Management"
                    description="Enter student marks and publish examination results."
               />

               {/* Result publishing */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="font-heading text-lg font-semibold text-slate-900">
                         Publish Results
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                         Select an exam and subject to enter marks for your students.
                    </p>

                    {message && (
                         <p className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                              {message}
                         </p>
                    )}
                    {errorMessage && (
                         <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                              {errorMessage}
                         </p>
                    )}

                    {examsQuery.isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading assigned exams...
                         </p>
                    ) : examsQuery.isError ? (
                         <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                              {examsQuery.error.message}
                              <button
                                   onClick={() => examsQuery.refetch()}
                                   className="ml-2 font-semibold underline"
                              >
                                   Retry
                              </button>
                         </div>
                    ) : exams.length === 0 ? (
                         <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center">
                              <p className="font-medium text-slate-700">
                                   No assigned exams found
                              </p>
                              <p className="mt-1 text-sm text-slate-500">
                                   Exams related to your assigned subjects will appear here.
                              </p>
                         </div>
                    ) : (
                         <>
                              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                   <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-slate-700">
                                             Examination
                                        </span>
                                        <select
                                             className={inputClass}
                                             value={selectedExam}
                                             onChange={(event) => changeExam(event.target.value)}
                                        >
                                             <option value="">Select examination</option>
                                             {exams.map((exam) => (
                                                  <option key={exam._id} value={exam._id}>
                                                       {exam.title}
                                                  </option>
                                             ))}
                                        </select>
                                   </label>

                                   <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-slate-700">
                                             Subject
                                        </span>
                                        <select
                                             className={inputClass}
                                             value={selectedSubject}
                                             disabled={!selectedExam}
                                             onChange={(event) =>
                                                  changeSubject(event.target.value)
                                             }
                                        >
                                             <option value="">Select subject</option>
                                             {examSubjects.map((item) => (
                                                  <option
                                                       key={getSubjectId(item)}
                                                       value={getSubjectId(item)}
                                                  >
                                                       {getSubjectName(item)}
                                                  </option>
                                             ))}
                                        </select>
                                   </label>
                              </div>

                              {activeExam && activeExamSubject && (
                                   <div className="mt-4 grid gap-3 rounded-xl bg-teal-50 p-4 sm:grid-cols-3">
                                        <div>
                                             <p className="text-xs text-teal-700">Exam</p>
                                             <p className="mt-1 text-sm font-semibold text-teal-900">
                                                  {activeExam.title}
                                             </p>
                                        </div>
                                        <div>
                                             <p className="text-xs text-teal-700">Total Marks</p>
                                             <p className="mt-1 text-sm font-semibold text-teal-900">
                                                  {totalMarks}
                                             </p>
                                        </div>
                                        <div>
                                             <p className="text-xs text-teal-700">Pass Marks</p>
                                             <p className="mt-1 text-sm font-semibold text-teal-900">
                                                  {activeExamSubject.passMarks}
                                             </p>
                                        </div>
                                   </div>
                              )}

                              {selectedSubject && (
                                   <div className="mt-6">
                                        {studentsQuery.isLoading ? (
                                             <p className="py-10 text-center text-sm text-slate-500">
                                                  Loading students...
                                             </p>
                                        ) : studentsQuery.isError ? (
                                             <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                                                  {studentsQuery.error.message}
                                                  <button
                                                       onClick={() => studentsQuery.refetch()}
                                                       className="ml-2 font-semibold underline"
                                                  >
                                                       Retry
                                                  </button>
                                             </div>
                                        ) : students.length === 0 ? (
                                             <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                                                  <p className="font-medium text-slate-700">
                                                       No students found
                                                  </p>
                                             </div>
                                        ) : (
                                             <>
                                                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                                       <p className="text-sm font-semibold text-slate-700">
                                                            Student Marks
                                                       </p>
                                                       <p className="text-xs text-slate-500">
                                                            {enteredCount} of {students.length} students entered
                                                       </p>
                                                  </div>

                                                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                                                       <table className="w-full min-w-[600px] text-left text-sm">
                                                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                                                 <tr>
                                                                      <th className="px-4 py-3">Student</th>
                                                                      <th className="px-4 py-3">Roll</th>
                                                                      <th className="w-40 px-4 py-3">
                                                                           Obtained Marks
                                                                      </th>
                                                                 </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-slate-100">
                                                                 {students.map((student) => {
                                                                      const value = marks[student._id] ?? "";
                                                                      const number = Number(value);
                                                                      const invalid =
                                                                           value.trim() !== "" &&
                                                                           (!Number.isFinite(number) ||
                                                                                number < 0 ||
                                                                                number > totalMarks);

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
                                                                                     <input
                                                                                          type="number"
                                                                                          min="0"
                                                                                          max={totalMarks}
                                                                                          step="any"
                                                                                          value={value}
                                                                                          onChange={(event) =>
                                                                                               updateMark(
                                                                                                    student._id,
                                                                                                    event.target.value
                                                                                               )
                                                                                          }
                                                                                          placeholder="Marks"
                                                                                          className={`h-10 w-full rounded-lg border px-3 text-sm outline-none ${invalid
                                                                                                    ? "border-red-400 bg-red-50"
                                                                                                    : "border-slate-200 focus:border-teal-600"
                                                                                               }`}
                                                                                     />
                                                                                     {invalid && (
                                                                                          <p className="mt-1 text-xs text-red-600">
                                                                                               Enter 0–{totalMarks}
                                                                                          </p>
                                                                                     )}
                                                                                </td>
                                                                           </tr>
                                                                      );
                                                                 })}
                                                            </tbody>
                                                       </table>
                                                  </div>

                                                  <label className="mt-4 block">
                                                       <span className="mb-2 block text-sm font-medium text-slate-700">
                                                            Remarks (optional, applied to entered results)
                                                       </span>
                                                       <textarea
                                                            className="min-h-20 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-teal-600"
                                                            value={remarks}
                                                            onChange={(event) =>
                                                                 setRemarks(event.target.value)
                                                            }
                                                            maxLength={200}
                                                            placeholder="Optional remarks..."
                                                       />
                                                  </label>

                                                  <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                       <p className="text-xs text-slate-500">
                                                            Only students with entered marks will be submitted.
                                                       </p>
                                                       <button
                                                            type="button"
                                                            disabled={
                                                                 publishMutation.isPending ||
                                                                 enteredCount === 0 ||
                                                                 invalidMarks ||
                                                                 !totalMarks
                                                            }
                                                            onClick={() => publishMutation.mutate()}
                                                            className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                                                       >
                                                            {publishMutation.isPending
                                                                 ? "Publishing..."
                                                                 : `Publish ${enteredCount} Result(s)`}
                                                       </button>
                                                  </div>
                                             </>
                                        )}
                                   </div>
                              )}
                         </>
                    )}
               </section>

               {/* Published results */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="mb-5">
                         <h2 className="font-heading text-lg font-semibold text-slate-900">
                              Published Results
                         </h2>
                         <p className="mt-1 text-sm text-slate-500">
                              Results for your assigned subjects and examinations.
                         </p>
                    </div>

                    {resultsQuery.isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading results...
                         </p>
                    ) : resultsQuery.isError ? (
                         <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                              {resultsQuery.error.message}
                              <button
                                   onClick={() => resultsQuery.refetch()}
                                   className="ml-2 font-semibold underline"
                              >
                                   Retry
                              </button>
                         </div>
                    ) : results.length === 0 ? (
                         <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                              <p className="font-medium text-slate-700">
                                   No published results
                              </p>
                              <p className="mt-1 text-sm text-slate-500">
                                   Published results will appear here.
                              </p>
                         </div>
                    ) : (
                         <div className="overflow-x-auto rounded-xl border border-slate-200">
                              <table className="w-full min-w-[850px] text-left text-sm">
                                   <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                             <th className="px-4 py-3">Student</th>
                                             <th className="px-4 py-3">Exam</th>
                                             <th className="px-4 py-3">Subject</th>
                                             <th className="px-4 py-3">Marks</th>
                                             <th className="px-4 py-3">Percentage</th>
                                             <th className="px-4 py-3">Grade</th>
                                             <th className="px-4 py-3">Status</th>
                                        </tr>
                                   </thead>
                                   <tbody className="divide-y divide-slate-100">
                                        {results.map((result) => (
                                             <tr key={result._id}>
                                                  <td className="px-4 py-3">
                                                       <p className="font-medium text-slate-800">
                                                            {result.student.user.fullName}
                                                       </p>
                                                       <p className="text-xs text-slate-500">
                                                            Roll: {result.student.rollNumber}
                                                       </p>
                                                  </td>
                                                  <td className="px-4 py-3 text-slate-600">
                                                       {result.exam.title}
                                                  </td>
                                                  <td className="px-4 py-3 text-slate-600">
                                                       {result.subject.name}
                                                  </td>
                                                  <td className="px-4 py-3 font-medium text-slate-800">
                                                       {result.obtainedMarks} / {result.totalMarks}
                                                  </td>
                                                  <td className="px-4 py-3 text-slate-600">
                                                       {result.percentage.toFixed(1)}%
                                                  </td>
                                                  <td className="px-4 py-3">
                                                       <span
                                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getGradeColor(result.grade)}`}
                                                       >
                                                            {result.grade}
                                                       </span>
                                                  </td>
                                                  <td className="px-4 py-3">
                                                       <span
                                                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${result.isPassed
                                                                      ? "bg-green-50 text-green-700"
                                                                      : "bg-red-50 text-red-700"
                                                                 }`}
                                                       >
                                                            {result.isPassed ? "Passed" : "Failed"}
                                                       </span>
                                                  </td>
                                             </tr>
                                        ))}
                                   </tbody>
                              </table>
                         </div>
                    )}
               </section>
          </div>
     );
}
