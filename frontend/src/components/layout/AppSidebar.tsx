"use client";

import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
} from "@heroui/react";
import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROLE_NAV_ITEMS, RoleNavItem } from "@/lib/navigation";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";
import { NavIcon } from "./NavIcon";

interface AppSidebarProps {
  role: UserRole;
  isMobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

function SidebarContent({
  role,
  onNavigate,
}: {
  role: UserRole;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const theme = getRoleTheme(role);
  const items = ROLE_NAV_ITEMS[role];
  const rootPath = `/${role}`;

  const isActiveItem = (item: RoleNavItem) => {
    if (item.href === rootPath) {
      return pathname === rootPath;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <div className={`flex h-full flex-col ${role === "admin" ? "bg-linear-to-l from-blue-500 to-blue-500" : role === "teacher" ? "bg-linear-to-l from-teal-400 to-teal-500" : "bg-linear-to-l from-purple-400 to-purple-500"}`}>
      <div className="border-b border-slate-200/80 px-5 py-4">
        <Link
          href={rootPath}
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br bg-white ${role==="admin"? "text-blue-700" : role==="teacher"? "text-teal-700" : "text-violet-700"} shadow-xs`}
          >
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-heading truncate text-base font-bold tracking-tight text-white">
              FPI NEXUS
            </p>
            <p className="truncate text-[11px] font-medium text-white/80">
              Feni Govt. Polytechnic
            </p>
          </div>
        </Link>
      </div>

      <nav
        aria-label={`${theme.shortLabel} navigation`}
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-white uppercase">
          {theme.label}
        </p>
        {items.map((item) => {
          const active = isActiveItem(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                active
                  ? theme.navActiveClasses
                  : `text-white hover:bg-slate-50 ${role === "admin" ? " hover:bg-blue-50/80 hover:text-blue-600" : role === "teacher" ? " hover:bg-teal-50/80 hover:text-teal-600" : " hover:bg-violet-50/80 hover:text-violet-600"} border-transparent`
              }`}
            >
              <NavIcon
                name={item.icon}
                className="h-4 w-4 shrink-0"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/80 p-4">
        <div className="rounded-xl border border-slate-200/80 bg-gradient-to-br from-blue-50/50 via-white to-white p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600">
              Active Workspace
            </span>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: theme.accentHex }}
            />
          </div>
          <p className="font-heading mt-0.5 text-xs font-semibold text-slate-900">
            {theme.label}
          </p>
        </div>
      </div>
    </div>
  );
}

export function AppSidebar({
  role,
  isMobileOpen,
  onMobileOpenChange,
}: AppSidebarProps) {
  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent role={role} />
        </div>
      </aside>

      <Drawer
        isOpen={isMobileOpen}
        onOpenChange={onMobileOpenChange}
        placement="left"
        size="xs"
        classNames={{
          base: "max-w-[280px]",
        }}
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="sr-only">Navigation Menu</DrawerHeader>
              <DrawerBody className="p-0">
                <SidebarContent role={role} onNavigate={onClose} />
              </DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
