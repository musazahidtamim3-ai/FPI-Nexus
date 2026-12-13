"use client";

import { ReactNode, useState } from "react";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";

interface RoleShellProps {
  role: UserRole;
  children: ReactNode;
}

export function RoleShell({ role, children }: RoleShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const theme = getRoleTheme(role);

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      <AppSidebar
        role={role}
        isMobileOpen={isMobileMenuOpen}
        onMobileOpenChange={setIsMobileMenuOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          role={role}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main
          className={`flex-1 bg-gradient-to-b ${theme.headerTintClasses} px-4 py-6 sm:px-6 lg:px-8`}
        >
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
