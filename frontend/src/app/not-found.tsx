"use client";

import { Button } from "@heroui/react";
import { ArrowLeft, Compass, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDashboardPathForUser, useAuth } from "@/context/AuthContext";

function LostTravelerIllustration() {
     return (
          <div className="relative mx-auto flex h-64 w-full max-w-2xl items-center justify-center sm:h-72 md:h-80">
               {/* Soft Ambient Glow Behind Illustration */}
               <div
                    aria-hidden="true"
                    className="h-48 w-48 rounded-full bg-amber-300/20 blur-3xl"
               />

               <svg
                    viewBox="0 0 640 280"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="relative z-10 h-full w-full overflow-visible"
                    role="img"
                    aria-label="Lost traveler standing at a crossroads with question marks"
               >
                    {/* Ground Shadow */}
                    <ellipse
                         cx="320"
                         cy="242"
                         rx="265"
                         ry="16"
                         fill="#0F172A"
                         fillOpacity="0.06"
                    />

                    {/* Distant Rolling Hills */}
                    <path
                         d="M28 206C98 166 162 174 232 204C302 162 378 168 462 202C522 176 568 182 612 206V232H28V206Z"
                         fill="#DCE5F0"
                    />

                    {/* Forked / Confusing Paths Going in Different Directions */}
                    <path
                         d="M170 238C215 212 268 196 320 192"
                         stroke="#94A3B8"
                         strokeWidth="14"
                         strokeLinecap="round"
                    />
                    <path
                         d="M320 192C368 172 414 156 468 154"
                         stroke="#CBD5E1"
                         strokeWidth="11"
                         strokeLinecap="round"
                         strokeDasharray="10 8"
                    />
                    <path
                         d="M320 192C374 202 424 214 486 232"
                         stroke="#CBD5E1"
                         strokeWidth="11"
                         strokeLinecap="round"
                         strokeDasharray="10 8"
                    />
                    <path
                         d="M320 192C298 162 286 142 276 124"
                         stroke="#CBD5E1"
                         strokeWidth="9"
                         strokeLinecap="round"
                         strokeDasharray="7 7"
                    />

                    {/* Confusing Signpost at the Crossroads */}
                    <g transform="translate(382, 86)">
                         {/* Post */}
                         <rect x="28" y="28" width="8" height="86" rx="4" fill="#475569" />
                         {/* Top Signboard Pointing Right */}
                         <path
                              d="M4 22H68L78 32L68 42H4C2.34315 42 1 40.6569 1 39V25C1 23.3431 2.34315 22 4 22Z"
                              fill="#2563EB"
                         />
                         <text
                              x="14"
                              y="35"
                              fill="#FFFFFF"
                              fontSize="10"
                              fontWeight="700"
                              fontFamily="sans-serif"
                         >
                              ???
                         </text>

                         {/* Lower Signboard Pointing Left */}
                         <path
                              d="M12 48H60C61.6569 48 63 49.3431 63 51V65C63 66.6569 61.6569 68 60 68H12L2 58L12 48Z"
                              fill="#F59E0B"
                         />
                         <text
                              x="20"
                              y="61"
                              fill="#FFFFFF"
                              fontSize="10"
                              fontWeight="700"
                              fontFamily="sans-serif"
                         >
                              LOST
                         </text>
                    </g>

                    {/* Floating Question Marks Showing Confusion */}
                    <g fill="#2563EB" fontFamily="sans-serif" fontWeight="800">
                         <text x="208" y="74" fontSize="24" opacity="0.85">
                              ?
                         </text>
                         <text x="242" y="52" fontSize="30" fill="#4F46E5">
                              ?
                         </text>
                         <text x="276" y="78" fontSize="20" fill="#D97706" opacity="0.9">
                              ?
                         </text>
                    </g>

                    {/* Lost Traveler (Pothik) Looking Around in Doubt */}
                    <g transform="translate(216, 108)">
                         {/* Backpack */}
                         <rect
                              x="-14"
                              y="36"
                              width="16"
                              height="34"
                              rx="7"
                              fill="#2563EB"
                         />
                         {/* Body / Jacket */}
                         <path
                              d="M2 34C2 29.5817 5.58172 26 10 26H22C26.4183 26 30 29.5817 30 34V66H2V34Z"
                              fill="#1E293B"
                         />
                         {/* Left Arm Scratching / Pondering Near Head */}
                         <path
                              d="M7 36C0 28 2 18 8 15"
                              stroke="#1E293B"
                              strokeWidth="6"
                              strokeLinecap="round"
                         />
                         {/* Right Arm Holding Map / Compass Outward */}
                         <path
                              d="M28 42L44 36"
                              stroke="#1E293B"
                              strokeWidth="6"
                              strokeLinecap="round"
                         />
                         <rect
                              x="43"
                              y="27"
                              width="18"
                              height="14"
                              rx="3"
                              fill="#FFFFFF"
                              stroke="#2563EB"
                              strokeWidth="2"
                         />
                         <path
                              d="M47 32H57M47 36H54"
                              stroke="#64748B"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                         />

                         {/* Legs */}
                         <path
                              d="M10 66L7 104"
                              stroke="#334155"
                              strokeWidth="7"
                              strokeLinecap="round"
                         />
                         <path
                              d="M23 66L28 104"
                              stroke="#334155"
                              strokeWidth="7"
                              strokeLinecap="round"
                         />

                         {/* Head */}
                         <circle
                              cx="16"
                              cy="13"
                              r="11.5"
                              fill="#FDBA74"
                              stroke="#FFFFFF"
                              strokeWidth="2"
                         />

                         {/* Traveler Hat */}
                         <path
                              d="M3 11C3 5.47715 8.14873 1.5 14.5 1.5C20.8513 1.5 26 5.47715 26 11H3Z"
                              fill="#2563EB"
                         />
                         <path
                              d="M17 10.5H30"
                              stroke="#1D4ED8"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                         />
                    </g>
               </svg>
          </div>
     );
}

export default function NotFoundPage() {
     const router = useRouter();
     const { user } = useAuth();
     const homeHref = user ? getDashboardPathForUser(user) : "/";

     return (
          <main className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#eef3f9] text-slate-900 selection:bg-blue-600 selection:text-white">

               
               {/* Full-Page Cardless Content: Illustration Top, Text Below */}
               <section className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-6 py-10 text-center">
                    {/* Top: Large Lost Traveler Illustration */}
                    <LostTravelerIllustration />

                    {/* Bottom: Text Content & Actions */}
                    <div className="mt-4 max-w-xl space-y-3">
                         <p className="text-xs font-bold tracking-[0.16em] text-[#2563EB] uppercase">
                              404 • Route Not Found
                         </p>
                         <h1 className="font-heading text-2xl leading-tight font-bold tracking-tight text-slate-900 md:text-4xl">
                              Looks like you lost the way.
                         </h1>
                         <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                              The page or link you are looking for doesn&apos;t exist, may have
                              been moved, or is no longer available. Let&apos;s guide you back on
                              track.
                         </p>

                         <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                              <Button
                                   type="button"
                                   variant="bordered"
                                   size="lg"
                                   onPress={() => router.back()}
                                   className="h-11 rounded-xl border-white/90 bg-white/75 px-5 font-semibold text-slate-800 backdrop-blur-md hover:bg-white"
                                   startContent={<ArrowLeft className="h-4 w-4" />}
                              >
                                   Go Back
                              </Button>

                              <Button
                                   as={Link}
                                   href={homeHref}
                                   color="primary"
                                   size="lg"
                                   className="h-11 rounded-xl bg-gradient-to-r from-[#2563EB] to-indigo-600 px-6 font-semibold text-white shadow-lg shadow-blue-600/25"
                                   startContent={<Home className="h-4 w-4" />}
                              >
                                   {user ? "Back to Dashboard" : "Back to Home"}
                              </Button>
                         </div>
                    </div>
               </section>

          </main>
     );
}