"use client";

import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Link2,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserCircle,
  Users,
} from "lucide-react";
import { NavIconKey } from "@/lib/navigation";

const ICON_MAP = {
  dashboard: LayoutDashboard,
  students: Users,
  teachers: UserCheck,
  departments: Building2,
  subjects: BookOpen,
  sessions: Calendar,
  assignments: Link2,
  routines: CalendarClock,
  exams: GraduationCap,
  notices: Bell,
  attendance: ClipboardCheck,
  materials: FileText,
  results: Award,
  analytics: BarChart3,
  performance: TrendingUp,
  users: ShieldCheck,
  settings: Settings,
  profile: UserCircle,
} as const;

export function NavIcon({
  name,
  className = "h-4 w-4",
}: {
  name: NavIconKey;
  className?: string;
}) {
  const IconComponent = ICON_MAP[name];
  return <IconComponent className={className} />;
}
