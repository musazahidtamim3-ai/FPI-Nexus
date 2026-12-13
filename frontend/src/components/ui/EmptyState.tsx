"use client";

import { Card, CardBody } from "@heroui/react";
import { Inbox } from "lucide-react";
import { ReactNode } from "react";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  role?: UserRole;
}

export function EmptyState({
  title = "No records found",
  description = "There are no items matching your current criteria.",
  icon,
  action,
  role = "admin",
}: EmptyStateProps) {
  const theme = getRoleTheme(role);

  return (
    <Card className="border border-dashed border-slate-300 bg-white shadow-none">
      <CardBody className="items-center gap-3 px-6 py-12 text-center">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${theme.iconBoxClasses}`}
        >
          {icon ?? <Inbox className="h-6 w-6" />}
        </div>
        <div className="max-w-md space-y-1">
          <h3 className="font-heading text-base font-semibold text-slate-900">
            {title}
          </h3>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        {action && <div className="pt-1">{action}</div>}
      </CardBody>
    </Card>
  );
}
