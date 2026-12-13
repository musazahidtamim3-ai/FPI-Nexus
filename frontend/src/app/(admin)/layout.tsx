import { ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleShell } from "@/components/layout/RoleShell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <RoleShell role="admin">{children}</RoleShell>
    </ProtectedRoute>
  );
}
