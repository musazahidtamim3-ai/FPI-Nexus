import { ReactNode } from "react";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";

interface PageHeaderProps {
  title: string;
  description?: string;
  role?: UserRole;
  eyebrow?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  role,
  eyebrow,
  actions,
}: PageHeaderProps) {
  const theme = role ? getRoleTheme(role) : null;

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        {(eyebrow || theme) && (
          <div className="flex items-center gap-2">
            {theme && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.accentHex }}
              />
            )}
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              {eyebrow ?? theme?.label}
            </span>
          </div>
        )}
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm text-slate-600">{description}</p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );
}
