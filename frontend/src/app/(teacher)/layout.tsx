
import { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleShell } from "@/components/layout/RoleShell";

export default function TeacherLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={["teacher"]}>
      <RoleShell role="teacher">{children}</RoleShell>
    </ProtectedRoute>
  );
}
