
import { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleShell } from "@/components/layout/RoleShell";

export default function StudentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <RoleShell role="student">{children}</RoleShell>
    </ProtectedRoute>
  );
}
