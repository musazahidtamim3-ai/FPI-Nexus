"use client";

import { Card, CardBody, Skeleton } from "@heroui/react";
import { ReactNode } from "react";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";

interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  icon?: ReactNode;
  role?: UserRole;
  trend?: {
    label: string;
    positive?: boolean;
  };
  isLoading?: boolean;
}

export function StatCard({
  label,
  value,
  helperText,
  icon,
  role = "admin",
  trend,
  isLoading = false,
}: StatCardProps) {
  const theme = getRoleTheme(role);

  if (isLoading) {
    return (
      <Card className="border border-slate-200/90 bg-white shadow-xs">
        <CardBody className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
          <Skeleton className="h-8 w-20 rounded-md" />
          <Skeleton className="h-3 w-32 rounded-md" />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-sm">
      <CardBody className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          {icon && (
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${theme.iconBoxClasses}`}
            >
              {icon}
            </div>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <p className="font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
          {trend && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                trend.positive === false
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {trend.label}
            </span>
          )}
        </div>

        {helperText && (
          <p className="text-xs text-slate-500">{helperText}</p>
        )}
      </CardBody>
    </Card>
  );
}
