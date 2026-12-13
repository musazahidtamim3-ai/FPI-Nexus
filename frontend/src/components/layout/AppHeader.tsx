"use client";

import {
  Avatar,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSection,
  DropdownTrigger,
} from "@heroui/react";
import { ChevronDown, LogOut, Menu, Shield, UserCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROLE_NAV_ITEMS } from "@/lib/navigation";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";

interface AppHeaderProps {
  role: UserRole;
  onOpenMobileMenu: () => void;
}

function getInitials(fullName?: string | null): string {
  if (!fullName) return "FN";
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppHeader({ role, onOpenMobileMenu }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const theme = getRoleTheme(role);

  const navItems = ROLE_NAV_ITEMS[role];
  const currentNav =
    navItems.find((item) => item.href === pathname) ??
    navItems.find(
      (item) =>
        item.href !== `/${role}` && pathname.startsWith(`${item.href}/`)
    ) ??
    navItems[0];

  return (
    <header
      className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs"
      style={{ borderTop: `3px solid ${theme.accentHex}` }}
    >
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            isIconOnly
            variant="light"
            aria-label="Open navigation menu"
            onPress={onOpenMobileMenu}
            className="text-slate-700 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading truncate text-base font-semibold text-slate-900 sm:text-lg">
                {currentNav?.label ?? theme.label}
              </h2>
              <span
                className={`hidden rounded-full px-2.5 py-0.5 text-[11px] font-medium sm:inline-flex ${theme.badgeClasses}`}
              >
                {theme.shortLabel}
              </span>
            </div>
          </div>
        </div>

        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <Button
              variant="light"
              className="h-auto rounded-xl px-2 py-1.5 hover:bg-slate-100/80"
            >
              <div className="flex items-center gap-2.5">
                <Avatar
                  size="sm"
                  name={getInitials(user?.fullName)}
                  src={user?.avatarUrl ?? undefined}
                  className="text-xs font-semibold text-white"
                  style={{ backgroundColor: theme.accentHex }}
                />
                <div className="hidden text-left sm:block">
                  <p className="max-w-[160px] truncate text-sm font-medium text-slate-900">
                    {user?.fullName ?? "FPI User"}
                  </p>
                  <p className="max-w-[160px] truncate text-xs text-slate-500">
                    {user?.email ?? ""}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </div>
            </Button>
          </DropdownTrigger>

          <DropdownMenu aria-label="User profile actions" variant="flat">
            <DropdownSection showDivider>
              <DropdownItem
                key="profile-info"
                isReadOnly
                className="cursor-default opacity-100"
                textValue={user?.email ?? "Account"}
              >
                <p className="text-xs font-semibold text-slate-900">
                  {user?.fullName ?? "Account"}
                </p>
                <p className="text-xs text-slate-500">{user?.email ?? ""}</p>
              </DropdownItem>
            </DropdownSection>

            <DropdownSection showDivider>
              <DropdownItem
                key="portal-home"
                startContent={<Shield className="h-4 w-4 text-slate-500" />}
                onPress={() => router.push(`/${role}`)}
              >
                {theme.label}
              </DropdownItem>
              {role === "admin" ? (
                <DropdownItem
                  key="admin-profile"
                  startContent={<UserCircle className="h-4 w-4 text-slate-500" />}
                  onPress={() => router.push("/admin/profile")}
                >
                  My Profile
                </DropdownItem>
              ) : role === "teacher" ? (
              <DropdownItem
                key="teacher-profile"
                startContent={<UserCircle className="h-4 w-4 text-slate-500" />}
                onPress={() => router.push("/teacher/profile")}
              >
                My Profile
              </DropdownItem>) : role === "student" ? (
                <DropdownItem
                  key="student-profile"
                  startContent={<UserCircle className="h-4 w-4 text-slate-500" />}
                  onPress={() => router.push("/student/profile")}
                >
                  My Profile
                </DropdownItem>
              ) : (
                <DropdownItem
                  key="account-role"
                  isReadOnly
                  className="cursor-default"
                  startContent={<UserCircle className="h-4 w-4 text-slate-500" />}
                >
                  Role: {theme.shortLabel}
                </DropdownItem>
              )}
            </DropdownSection>

            <DropdownItem
              key="logout"
              color="danger"
              className="text-danger"
              startContent={<LogOut className="h-4 w-4" />}
              onPress={() => void logout()}
            >
              Sign Out
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </header>
  );
}
