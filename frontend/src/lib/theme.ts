import { UserRole } from "@/types";

export interface RoleThemeTokens {
  role: UserRole;
  label: string;
  shortLabel: string;
  accentHex: string;
  accentSoftHex: string;
  badgeClasses: string;
  navActiveClasses: string;
  iconBoxClasses: string;
  brandGradientClasses: string;
  headerTintClasses: string;
  buttonStyle: { backgroundColor: string; color: string };
}

export const ROLE_THEMES: Record<UserRole, RoleThemeTokens> = {
  admin: {
    role: "admin",
    label: "Admin Portal",
    shortLabel: "Admin",
    accentHex: "#2563EB",
    accentSoftHex: "#EFF6FF",
    badgeClasses: "bg-blue-50 text-blue-700 border border-blue-200/80",
    navActiveClasses:
      "bg-blue-50/90 text-[#2563EB] border border-blue-200/80 font-semibold",
    iconBoxClasses: "bg-blue-50 text-[#2563EB] border border-blue-100",
    brandGradientClasses: "from-[#2563EB] to-blue-500",
    headerTintClasses: "from-blue-50/60 via-white to-white",
    buttonStyle: { backgroundColor: "#2563EB", color: "#FFFFFF" },
  },
  teacher: {
    role: "teacher",
    label: "Teacher Portal",
    shortLabel: "Teacher",
    accentHex: "#0D9488",
    accentSoftHex: "#F0FDFA",
    badgeClasses: "bg-teal-50 text-teal-700 border border-teal-200/80",
    navActiveClasses:
      "bg-teal-50/90 text-[#0D9488] border border-teal-200/80 font-semibold",
    iconBoxClasses: "bg-teal-50 text-[#0D9488] border border-teal-100",
    brandGradientClasses: "from-[#0D9488] to-teal-500",
    headerTintClasses: "from-teal-50/50 via-white to-white",
    buttonStyle: { backgroundColor: "#0D9488", color: "#FFFFFF" },
  },
  student: {
    role: "student",
    label: "Student Portal",
    shortLabel: "Student",
    accentHex: "#7C3AED",
    accentSoftHex: "#F5F3FF",
    badgeClasses: "bg-violet-50 text-violet-700 border border-violet-200/80",
    navActiveClasses:
      "bg-violet-50/90 text-[#7C3AED] border border-violet-200/80 font-semibold",
    iconBoxClasses: "bg-violet-50 text-[#7C3AED] border border-violet-100",
    brandGradientClasses: "from-[#7C3AED] to-violet-500",
    headerTintClasses: "from-violet-50/50 via-white to-white",
    buttonStyle: { backgroundColor: "#7C3AED", color: "#FFFFFF" },
  },
};

export function getRoleTheme(role?: UserRole | null): RoleThemeTokens {
  return ROLE_THEMES[role ?? "admin"];
}
