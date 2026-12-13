export type UserRole = "admin" | "teacher" | "student";

export const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  admin: "/admin",
  teacher: "/teacher",
  student: "/student",
};

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionData {
  user: AuthUser;
  accessToken: string;
}

export interface AuthMeData {
  user: AuthUser;
  profile: Record<string, unknown> | null;
}

export interface HealthStatus {
  service: string;
  status: string;
  environment: string;
  database: string;
  uptimeSeconds: number;
  timestamp: string;
}
