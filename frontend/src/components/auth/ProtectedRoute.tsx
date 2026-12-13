"use client";

import { Spinner } from "@heroui/react";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    if (!user.isActive) {
      router.replace("/inactive");
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [allowedRoles, isAuthenticated, isLoading, router, user]);

  if (
    isLoading ||
    !isAuthenticated ||
    !user ||
    !user.isActive ||
    !allowedRoles.includes(user.role)
  ) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-slate-600">
        <Spinner color="primary" size="lg" />
        <p className="text-sm">Verifying session...</p>
      </div>
    );
  }

  return <>{children}</>;
}
