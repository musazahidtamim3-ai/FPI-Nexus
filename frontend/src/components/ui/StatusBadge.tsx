"use client";

import { Chip } from "@heroui/react";

type StatusVariant =
  | "active"
  | "inactive"
  | "published"
  | "draft"
  | "present"
  | "absent"
  | "late"
  | "passed"
  | "failed"
  | "info";

const STATUS_CONFIG: Record<
  StatusVariant,
  {
    label: string;
    color: "success" | "danger" | "warning" | "primary" | "default";
  }
> = {
  active: { label: "Active", color: "success" },
  inactive: { label: "Inactive", color: "danger" },
  published: { label: "Published", color: "success" },
  draft: { label: "Draft", color: "warning" },
  present: { label: "Present", color: "success" },
  absent: { label: "Absent", color: "danger" },
  late: { label: "Late", color: "warning" },
  passed: { label: "Passed", color: "success" },
  failed: { label: "Failed", color: "danger" },
  info: { label: "Info", color: "primary" },
};

interface StatusBadgeProps {
  status: StatusVariant;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({
  status,
  label,
  size = "sm",
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Chip size={size} variant="flat" color={config.color}>
      {label ?? config.label}
    </Chip>
  );
}
