
"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teacherApi } from "@/services/teacher.service";
import { TeacherMaterialRecord, TeacherResourceType } from "@/types/teacher";
import { PageHeader } from "@/components/ui";

const resourceTypes: TeacherResourceType[] = [
     "note",
     "pdf",
     "suggestion",
     "assignment",
     "other",
];

const inputClass =
     "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600";

function formatFileSize(bytes: number) {
     if (!bytes) return "Unknown size";
     if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
     return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function TeacherMaterialsPage() {
     const queryClient = useQueryClient();

     const [subject, setSubject] = useState("");
     const [session, setSession] = useState("");
     const [title, setTitle] = useState("");
     const [description, setDescription] = useState("");
     const [resourceType, setResourceType] =
          useState<TeacherResourceType>("note");
     const [file, setFile] = useState<File | null>(null);
     const [message, setMessage] = useState("");
     const [errorMessage, setErrorMessage] = useState("");

     const subjectsQuery = useQuery({
          queryKey: ["teacher", "material-subjects"],
          queryFn: () => teacherApi.getAssignedSubjects({ limit: 100 }),
     });

     const subjects = subjectsQuery.data?.data ?? [];

     const materialsQuery = useQuery({
          queryKey: ["teacher", "materials", subject],
          queryFn: () =>
               teacherApi.getMaterials({
                    limit: 100,
                    ...(subject ? { subject } : {}),
               }),
     });

     const materials: TeacherMaterialRecord[] =
          materialsQuery.data?.data ?? [];

     const uploadMutation = useMutation({
          mutationFn: (formData: FormData) =>
               teacherApi.uploadMaterial(formData),
          onSuccess: () => {
               setTitle("");
               setDescription("");
               setResourceType("note");
               setFile(null);
               setMessage("Study material uploaded successfully.");
               setErrorMessage("");

               const fileInput = document.getElementById(
                    "material-file"
               ) as HTMLInputElement | null;
               if (fileInput) fileInput.value = "";

               queryClient.invalidateQueries({
                    queryKey: ["teacher", "materials"],
               });
          },
          onError: (error: Error) => {
               setMessage("");
               setErrorMessage(error.message || "Material upload failed.");
          },
     });

     const deleteMutation = useMutation({
          mutationFn: (id: string) => teacherApi.deleteMaterial(id),
          onSuccess: () => {
               setMessage("Material deleted successfully.");
               setErrorMessage("");
               queryClient.invalidateQueries({
                    queryKey: ["teacher", "materials"],
               });
          },
          onError: (error: Error) => {
               setMessage("");
               setErrorMessage(error.message || "Could not delete material.");
          },
     });

     function handleUpload(event: FormEvent<HTMLFormElement>) {
          event.preventDefault();
          setMessage("");
          setErrorMessage("");

          if (!subject || !session) {
               setErrorMessage("Please select a subject.");
               return;
          }

          if (!file) {
               setErrorMessage("Please choose a file to upload.");
               return;
          }

          const formData = new FormData();
          formData.append("title", title.trim());
          formData.append("description", description.trim());
          formData.append("resourceType", resourceType);
          formData.append("subject", subject);
          formData.append("academicSession", session);
          formData.append("file", file);

          uploadMutation.mutate(formData);
     }

     function handleSubjectChange(value: string) {
          setSubject(value);
          const selected = subjects.find(
               (item) => item.subject._id === value
          );
          setSession(selected?.academicSession?._id ?? "");
     }

     function handleDelete(item: TeacherMaterialRecord) {
          const confirmed = window.confirm(
               `Delete "${item.title}"? This action cannot be undone.`
          );

          if (confirmed) {
               deleteMutation.mutate(item._id);
          }
     }

     return (
          <div className="space-y-7">
               <PageHeader
                    title="Study Materials"
                    description="Upload and manage learning resources for your assigned subjects."
               />

               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="font-heading text-lg font-semibold text-slate-900">
                         Upload New Material
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                         Share notes, PDFs, suggestions and assignments with students.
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

                    <form onSubmit={handleUpload} className="mt-5 space-y-4">
                         <div className="grid gap-4 sm:grid-cols-2">
                              <label className="block">
                                   <span className="mb-2 block text-sm font-medium text-slate-700">
                                        Subject
                                   </span>
                                   <select
                                        className={inputClass}
                                        value={subject}
                                        onChange={(event) =>
                                             handleSubjectChange(event.target.value)
                                        }
                                        required
                                   >
                                        <option value="">Select subject</option>
                                        {subjects.map((item) => (
                                             <option
                                                  key={item.subject._id}
                                                  value={item.subject._id}
                                             >
                                                  {item.subject.name} ({item.subject.code})
                                             </option>
                                        ))}
                                   </select>
                              </label>

                              <label className="block">
                                   <span className="mb-2 block text-sm font-medium text-slate-700">
                                        Resource Type
                                   </span>
                                   <select
                                        className={inputClass}
                                        value={resourceType}
                                        onChange={(event) =>
                                             setResourceType(
                                                  event.target.value as TeacherResourceType
                                             )
                                        }
                                   >
                                        {resourceTypes.map((type) => (
                                             <option key={type} value={type}>
                                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                             </option>
                                        ))}
                                   </select>
                              </label>
                         </div>

                         <label className="block">
                              <span className="mb-2 block text-sm font-medium text-slate-700">
                                   Title
                              </span>
                              <input
                                   className={inputClass}
                                   value={title}
                                   onChange={(event) => setTitle(event.target.value)}
                                   placeholder="e.g. Chapter 01 - Introduction to Programming"
                                   minLength={2}
                                   maxLength={200}
                                   required
                              />
                         </label>

                         <label className="block">
                              <span className="mb-2 block text-sm font-medium text-slate-700">
                                   Description
                              </span>
                              <textarea
                                   className="min-h-24 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-teal-600"
                                   value={description}
                                   onChange={(event) => setDescription(event.target.value)}
                                   placeholder="Briefly describe this resource..."
                                   maxLength={1000}
                              />
                         </label>

                         <label className="block">
                              <span className="mb-2 block text-sm font-medium text-slate-700">
                                   Upload File
                              </span>
                              <input
                                   id="material-file"
                                   type="file"
                                   required
                                   onChange={(event) =>
                                        setFile(event.target.files?.[0] ?? null)
                                   }
                                   className="block w-full rounded-xl border border-slate-200 p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-teal-700"
                              />
                              {file && (
                                   <p className="mt-2 text-xs text-slate-500">
                                        Selected: {file.name} · {formatFileSize(file.size)}
                                   </p>
                              )}
                         </label>

                         <div className="flex justify-end">
                              <button
                                   type="submit"
                                   disabled={uploadMutation.isPending || !subjects.length}
                                   className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                   {uploadMutation.isPending ? "Uploading..." : "Upload Material"}
                              </button>
                         </div>
                    </form>
               </section>

               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                         <div>
                              <h2 className="font-heading text-lg font-semibold text-slate-900">
                                   Uploaded Materials
                              </h2>
                              <p className="mt-1 text-sm text-slate-500">
                                   Materials available under your assigned subjects.
                              </p>
                         </div>

                         <select
                              aria-label="Filter materials by subject"
                              className="h-10 min-w-48 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                              value={subject}
                              onChange={(event) =>
                                   handleSubjectChange(event.target.value)
                              }
                         >
                              <option value="">All subjects</option>
                              {subjects.map((item) => (
                                   <option key={item.subject._id} value={item.subject._id}>
                                        {item.subject.name}
                                   </option>
                              ))}
                         </select>
                    </div>

                    {materialsQuery.isLoading ? (
                         <p className="py-10 text-center text-sm text-slate-500">
                              Loading materials...
                         </p>
                    ) : materialsQuery.isError ? (
                         <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                              {materialsQuery.error.message}
                              <button
                                   onClick={() => materialsQuery.refetch()}
                                   className="ml-2 font-semibold underline"
                              >
                                   Retry
                              </button>
                         </div>
                    ) : materials.length === 0 ? (
                         <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                              <p className="font-medium text-slate-700">
                                   No materials found
                              </p>
                              <p className="mt-1 text-sm text-slate-500">
                                   Uploaded resources will appear here.
                              </p>
                         </div>
                    ) : (
                         <div className="space-y-3">
                              {materials.map((item) => (
                                   <div
                                        key={item._id}
                                        className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                                   >
                                        <div className="min-w-0">
                                             <div className="flex flex-wrap items-center gap-2">
                                                  <h3 className="font-semibold text-slate-800">
                                                       {item.title}
                                                  </h3>
                                                  <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium capitalize text-teal-700">
                                                       {item.resourceType}
                                                  </span>
                                             </div>
                                             <p className="mt-1 text-sm text-slate-500">
                                                  {item.subject.name} · Semester {item.semester}
                                             </p>
                                             {item.description && (
                                                  <p className="mt-2 text-sm text-slate-600">
                                                       {item.description}
                                                  </p>
                                             )}
                                             <p className="mt-2 text-xs text-slate-400">
                                                  {item.fileName} · {formatFileSize(item.fileSize)} ·{" "}
                                                  {new Date(item.createdAt).toLocaleDateString()}
                                             </p>
                                        </div>

                                        <div className="flex shrink-0 gap-2">
                                             <a
                                                  href={item.fileUrl}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                             >
                                                  View File
                                             </a>
                                             <button
                                                  type="button"
                                                  disabled={deleteMutation.isPending}
                                                  onClick={() => handleDelete(item)}
                                                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                             >
                                                  Delete
                                             </button>
                                        </div>
                                   </div>
                              ))}
                         </div>
                    )}
               </section>
          </div>
     );
}
