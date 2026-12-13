"use client";

import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/ui";
import {
     UserRound,
     Mail,
     Phone,
     ShieldCheck,
     BriefcaseBusiness,
     GraduationCap,
     Building2,
     CalendarDays,
     Hash,
} from "lucide-react";

function getValue(
     profile: Record<string, unknown> | null,
     key: string
): string | null {
     const value = profile?.[key];

     if (typeof value === "string" || typeof value === "number") {
          return String(value);
     }

     return null;
}

function formatDate(value: string | null) {
     if (!value) return "Not available";

     const date = new Date(value);

     if (Number.isNaN(date.getTime())) return value;

     return date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "long",
          year: "numeric",
     });
}

function ProfileItem({
     icon: Icon,
     label,
     value,
}: {
     icon: React.ElementType;
     label: string;
     value: string;
}) {
     return (
          <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
               <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                    <Icon size={18} />
               </div>
               <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                         {value}
                    </p>
               </div>
          </div>
     );
}

export default function TeacherProfilePage() {
     const { user, profile, isLoading } = useAuth();

     if (isLoading) {
          return (
               <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
                    Loading profile...
               </div>
          );
     }

     if (!user) {
          return (
               <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    Unable to load your profile. Please sign in again.
               </div>
          );
     }

     const teacherId = getValue(profile, "teacherId");
     const employeeId = getValue(profile, "employeeId");
     const designation = getValue(profile, "designation");
     const qualification = getValue(profile, "qualification");
     const joiningDate = getValue(profile, "joiningDate");

     const department =
          profile?.department &&
               typeof profile.department === "object" &&
               "name" in profile.department
               ? String(profile.department.name)
               : null;

     const avatarUrl = user.avatarUrl;

     return (
          <div className="space-y-7">
               <PageHeader
                    title="My Profile"
                    description="View your personal information and teacher account details."
               />

               {/* Profile header */}
               <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="h-28 bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-600" />

                    <div className="px-5 pb-6 sm:px-7">
                         <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
                              {avatarUrl ? (
                                   <img
                                        src={avatarUrl}
                                        alt={user.fullName}
                                        className="h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-sm"
                                   />
                              ) : (
                                   <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-teal-100 text-teal-800 shadow-sm">
                                        <UserRound size={38} />
                                   </div>
                              )}

                              <div className="min-w-0 flex-1 pb-1">
                                   <h2 className="font-heading text-xl font-bold text-slate-900">
                                        {user.fullName}
                                   </h2>
                                   <p className="mt-1 text-sm text-slate-500">
                                        {designation ?? "Teacher"}
                                   </p>
                              </div>

                              <span
                                   className={`mb-1 w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${user.isActive
                                             ? "bg-green-50 text-green-700"
                                             : "bg-red-50 text-red-700"
                                        }`}
                              >
                                   {user.isActive ? "Active Account" : "Inactive Account"}
                              </span>
                         </div>
                    </div>
               </section>

               {/* Personal information */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                         <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                              <UserRound size={20} />
                         </div>
                         <div>
                              <h2 className="font-heading text-lg font-semibold text-slate-900">
                                   Personal Information
                              </h2>
                              <p className="text-sm text-slate-500">
                                   Your basic account information.
                              </p>
                         </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                         <ProfileItem
                              icon={UserRound}
                              label="Full Name"
                              value={user.fullName}
                         />
                         <ProfileItem
                              icon={Mail}
                              label="Email Address"
                              value={user.email}
                         />
                         <ProfileItem
                              icon={Phone}
                              label="Phone Number"
                              value={user.phone || "Not provided"}
                         />
                         <ProfileItem
                              icon={ShieldCheck}
                              label="Account Role"
                              value={user.role}
                         />
                    </div>
               </section>

               {/* Professional information */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                         <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                              <BriefcaseBusiness size={20} />
                         </div>
                         <div>
                              <h2 className="font-heading text-lg font-semibold text-slate-900">
                                   Professional Information
                              </h2>
                              <p className="text-sm text-slate-500">
                                   Your teacher employment details.
                              </p>
                         </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                         <ProfileItem
                              icon={Hash}
                              label="Teacher ID"
                              value={teacherId ?? "Not available"}
                         />
                         <ProfileItem
                              icon={Hash}
                              label="Employee ID"
                              value={employeeId ?? "Not available"}
                         />
                         <ProfileItem
                              icon={BriefcaseBusiness}
                              label="Designation"
                              value={designation ?? "Not available"}
                         />
                         <ProfileItem
                              icon={GraduationCap}
                              label="Qualification"
                              value={qualification ?? "Not available"}
                         />
                         <ProfileItem
                              icon={Building2}
                              label="Department"
                              value={department ?? "Not available"}
                         />
                         <ProfileItem
                              icon={CalendarDays}
                              label="Joining Date"
                              value={formatDate(joiningDate)}
                         />
                    </div>
               </section>

               {/* Account information */}
               <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="font-heading text-lg font-semibold text-slate-900">
                         Account Information
                    </h2>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                         <ProfileItem
                              icon={CalendarDays}
                              label="Account Created"
                              value={formatDate(user.createdAt)}
                         />
                         <ProfileItem
                              icon={CalendarDays}
                              label="Last Login"
                              value={formatDate(user.lastLoginAt)}
                         />
                    </div>
               </section>
          </div>
     );
}
