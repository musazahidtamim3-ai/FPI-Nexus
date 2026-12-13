
"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Download, FileText, Search } from "lucide-react";
import { studentService } from "@/services/student.service";

export default function StudentMaterialsPage() {
     const [resourceType, setResourceType] = useState("");

     const { data, isLoading, isError } = useQuery({
          queryKey: ["student-materials", resourceType],
          queryFn: () =>
               studentService.getMaterials({
                    limit: 100,
                    resourceType: resourceType || undefined,
               }),
     });

     if (isLoading) return <p className="p-8 text-slate-500">Loading study materials...</p>;
     if (isError) return <p className="p-8 text-red-500">Unable to load study materials.</p>;

     const materials = data || [];

     const formatSize = (size?: number) => {
          if (size === undefined) return "Size unavailable";
          if (size < 1024) return `${size} B`;
          if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
          return `${(size / (1024 * 1024)).toFixed(1)} MB`;
     };

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-2xl font-bold text-slate-900">Study Materials</h1>
                    <p className="mt-1 text-sm text-slate-500">
                         Access notes, documents and learning resources uploaded by your teachers.
                    </p>
               </div>

               <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                    <div>
                         <p className="text-sm text-slate-500">Available Resources</p>
                         <h2 className="mt-1 text-2xl font-bold text-slate-900">{materials.length}</h2>
                    </div>

                    <select
                         value={resourceType}
                         onChange={(e) => setResourceType(e.target.value)}
                         className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                    >
                         <option value="">All Resource Types</option>
                         <option value="note">Notes</option>
                         <option value="assignment">Assignments</option>
                         <option value="lecture">Lectures</option>
                         <option value="book">Books</option>
                         <option value="other">Others</option>
                    </select>
               </div>

               {materials.length === 0 ? (
                    <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
                         <BookOpen className="mx-auto text-violet-500" size={42} />
                         <h3 className="mt-4 font-bold text-slate-800">No materials available</h3>
                         <p className="mt-1 text-sm text-slate-500">
                              Your teachers have not uploaded any resources yet.
                         </p>
                    </div>
               ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                         {materials.map((item) => (
                              <div key={item._id} className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                   <div className="flex items-start justify-between gap-3">
                                        <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                                             <FileText size={23} />
                                        </div>
                                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700">
                                             {item.resourceType}
                                        </span>
                                   </div>

                                   <h3 className="mt-5 font-bold text-slate-900">{item.title}</h3>
                                   <p className="mt-1 text-sm text-slate-500">
                                        {item.subject?.name || "Subject unavailable"}
                                   </p>

                                   {item.description && (
                                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                                             {item.description}
                                        </p>
                                   )}

                                   <div className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-xs text-slate-400">
                                        <p className="truncate">{item.fileName}</p>
                                        <p>{formatSize(item.fileSize)}</p>
                                        <p>
                                             Uploaded by {item.uploadedBy?.user?.fullName || "Teacher"}
                                        </p>
                                   </div>

                                   <a
                                        href={item.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                                   >
                                        <Download size={17} />
                                        Open / Download
                                   </a>
                              </div>
                         ))}
                    </div>
               )}
          </div>
     );
}
