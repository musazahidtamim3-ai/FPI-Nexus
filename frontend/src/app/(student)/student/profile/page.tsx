
"use client";

import { useQuery } from "@tanstack/react-query";
import { UserRound, GraduationCap, Phone, Mail, MapPin, BookOpen } from "lucide-react";
import { studentService } from "@/services/student.service";

export default function StudentProfilePage() {
     const { data, isLoading, isError } = useQuery({
          queryKey: ["student-profile"],
          queryFn: studentService.getProfile,
     });

     if (isLoading) return <p className="p-8 text-slate-500">Loading profile...</p>;
     if (isError || !data) return <p className="p-8 text-red-500">Unable to load profile.</p>;

     const profileItems = [
          { label: "Student ID", value: data.studentId },
          { label: "Roll Number", value: data.rollNumber },
          { label: "Registration Number", value: data.registrationNumber },
          { label: "Semester", value: `Semester ${data.semester}` },
          { label: "Department", value: data.department?.name },
          { label: "Department Code", value: data.department?.code },
          { label: "Academic Session", value: data.academicSession?.name },
          { label: "Guardian Name", value: data.guardianName },
          { label: "Guardian Phone", value: data.guardianPhone },
          { label: "Address", value: data.address },
     ];

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
                    <p className="mt-1 text-sm text-slate-500">Your personal and academic information.</p>
               </div>

               <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                         {data.user?.avatarUrl ? (
                              <img
                                   src={data.user.avatarUrl}
                                   alt="Student profile"
                                   className="h-24 w-24 rounded-full object-cover"
                              />
                         ) : (
                              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                                   <UserRound size={40} />
                              </div>
                         )}

                         <div className="text-center sm:text-left">
                              <h2 className="text-xl font-bold text-slate-900">
                                   {data.user?.fullName || "Student"}
                              </h2>
                              <p className="mt-1 text-sm text-slate-500">{data.studentId}</p>
                              <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${data.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                                   }`}>
                                   {data.isActive ? "Active Student" : "Inactive Student"}
                              </span>
                         </div>
                    </div>
               </div>

               <div className="grid gap-5 lg:grid-cols-2">
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                         <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900">
                              <UserRound className="text-violet-600" size={20} />
                              Personal Information
                         </h3>

                         <div className="space-y-5">
                              <div className="flex gap-3">
                                   <Mail className="mt-1 text-violet-600" size={18} />
                                   <div>
                                        <p className="text-xs text-slate-400">Email</p>
                                        <p className="text-sm font-medium text-slate-800">{data.user?.email || "Not provided"}</p>
                                   </div>
                              </div>

                              <div className="flex gap-3">
                                   <Phone className="mt-1 text-violet-600" size={18} />
                                   <div>
                                        <p className="text-xs text-slate-400">Phone</p>
                                        <p className="text-sm font-medium text-slate-800">{data.user?.phone || "Not provided"}</p>
                                   </div>
                              </div>

                              <div className="flex gap-3">
                                   <MapPin className="mt-1 text-violet-600" size={18} />
                                   <div>
                                        <p className="text-xs text-slate-400">Address</p>
                                        <p className="text-sm font-medium text-slate-800">{data.address || "Not provided"}</p>
                                   </div>
                              </div>
                         </div>
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                         <h3 className="mb-5 flex items-center gap-2 font-bold text-slate-900">
                              <GraduationCap className="text-violet-600" size={20} />
                              Academic Information
                         </h3>

                         <div className="grid grid-cols-2 gap-5">
                              {profileItems.slice(0, 7).map((item) => (
                                   <div key={item.label}>
                                        <p className="text-xs text-slate-400">{item.label}</p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                             {item.value || "Not available"}
                                        </p>
                                   </div>
                              ))}
                         </div>
                    </div>
               </div>

               <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                         <BookOpen size={20} className="text-violet-600" />
                         Guardian Information
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                         <div>
                              <p className="text-xs text-slate-400">Guardian Name</p>
                              <p className="mt-1 font-medium text-slate-800">{data.guardianName || "Not provided"}</p>
                         </div>
                         <div>
                              <p className="text-xs text-slate-400">Guardian Phone</p>
                              <p className="mt-1 font-medium text-slate-800">{data.guardianPhone || "Not provided"}</p>
                         </div>
                    </div>
               </div>
          </div>
     );
}
