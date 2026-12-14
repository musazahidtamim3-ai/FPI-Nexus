"use client";

import { Button } from "@heroui/react";
import { ArrowLeft, LogOut} from "lucide-react";
import Link from "next/link";
import { getDashboardPathForUser, useAuth } from "@/context/AuthContext";

function LockedPathIllustration() {
  return (
    <div className="relative flex h-full w-full max-w-md items-center justify-center sm:h-64">
      <div
        aria-hidden="true"
        className="h-44 w-44 rounded-full bg-rose-400/20 blur-3xl"
      />

      <svg
        viewBox="0 0 360 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full overflow-visible"
        role="img"
        aria-label="Traveler standing before a locked path barrier"
      >
        {/* Ground Shadow */}
        <ellipse
          cx="180"
          cy="178"
          rx="150"
          ry="14"
          fill="#0F172A"
          fillOpacity="0.07"
        />

        {/* Distant Hills */}
        <path
          d="M20 150C66 120 108 124 152 146C198 118 248 122 340 150V172H20V150Z"
          fill="#DCE5F0"
        />

        {/* Winding Path Going Forward */}
        <path
          d="M68 176C96 152 136 142 178 140C224 138 268 144 308 166"
          stroke="#94A3B8"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M84 168C112 152 146 144 184 142C226 140 264 146 296 164"
          stroke="#E2E8F0"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Locked Checkpoint Posts & Barrier */}
        <rect x="212" y="96" width="8" height="48" rx="4" fill="#475569" />
        <rect x="272" y="102" width="8" height="42" rx="4" fill="#475569" />

        {/* Horizontal Barrier Beam */}
        <rect
          x="204"
          y="110"
          width="82"
          height="10"
          rx="5"
          fill="#EF4444"
        />
        <path
          d="M220 110L213 120M236 110L229 120M252 110L245 120M268 110L261 120"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeOpacity="0.85"
        />

        {/* Padlock on the Barrier */}
        <g transform="translate(230, 82)">
          <rect
            x="0"
            y="12"
            width="32"
            height="25"
            rx="7"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <path
            d="M8 12V8C8 3.85786 11.3579 0.5 15.5 0.5H16.5C20.6421 0.5 24 3.85786 24 8V12"
            stroke="#334155"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="23" r="2.8" fill="#FFFFFF" />
          <path
            d="M16 25.5V30"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Traveler Standing Looking Toward Locked Path */}
        <g transform="translate(68, 86)">
          {/* Backpack */}
          <rect
            x="-11"
            y="29"
            width="14"
            height="28"
            rx="6"
            fill="#2563EB"
          />
          {/* Body / Jacket */}
          <path
            d="M2 27C2 23.134 5.13401 20 9 20H18C21.866 20 25 23.134 25 27V53H2V27Z"
            fill="#1E293B"
          />
          {/* Legs */}
          <path
            d="M8 53L5 82"
            stroke="#334155"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M19 53L25 82"
            stroke="#334155"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Walking Stick / Staff */}
          <path
            d="M27 36L35 83"
            stroke="#92400E"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          {/* Head */}
          <circle
            cx="13.5"
            cy="10.5"
            r="9.5"
            fill="#FDBA74"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          {/* Cap / Hat */}
          <path
            d="M3 9C3 4.30558 7.25329 1 12.5 1C17.7467 1 22 4.30558 22 9H3Z"
            fill="#2563EB"
          />
          <path
            d="M16 8.5H26"
            stroke="#1D4ED8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

export default function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const returnHref = user ? getDashboardPathForUser(user) : "/login";

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-white text-slate-900 selection:bg-rose-600 selection:text-white">
    
      <section className="relative z-10 mx-auto w-full max-w-6xl px-6 py-12">
        <div className="flex flex-col items-center gap-8 ">
          <div className="flex items-center justify-center  pt-8 lg:col-span-5  lg:pt-0 lg:pl-8">
            <LockedPathIllustration />
          </div>

          <div className="space-y-4 lg:col-span-7 text-center">
            <p className="text-xs font-semibold tracking-wider text-rose-600 uppercase">
              403 • Access Restricted
            </p>
            <h1 className="font-heading text-4xl leading-[1.1] font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              This path is locked for your role.
            </h1>
            <p className="max-w-xl mx-auto text-sm leading-relaxed text-slate-600 sm:text-base">
              Your current account role does not have permission to open this
              portal. Return to your authorized workspace to continue.
            </p>

            {user && (
              <p className="text-xs font-medium text-slate-500">
                Signed in as{" "}
                <span className="font-semibold text-slate-700">
                  {user.email}
                </span>{" "}
                •{" "}
                <span className="font-semibold text-[#2563EB] uppercase">
                  {user.role}
                </span>
              </p>
            )}

            <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
              <Button
                as={Link}
                href={returnHref}
                color="primary"
                size="lg"
                className="h-11 rounded-xl bg-gradient-to-r from-[#2563EB] to-indigo-600 px-6 font-semibold text-white shadow-lg shadow-blue-600/25"
                startContent={<ArrowLeft className="h-4 w-4" />}
              >
                {user ? "Return to My Dashboard" : "Go to Login"}
              </Button>

              {user && (
                <Button
                  color="danger"
                  variant="flat"
                  size="lg"
                  className="h-11 rounded-xl font-semibold"
                  startContent={<LogOut className="h-4 w-4" />}
                  onPress={() => void logout()}
                >
                  Sign Out
                </Button>
              )}
            </div>
          </div>

          
        </div>
      </section>
    </main>
  );
}