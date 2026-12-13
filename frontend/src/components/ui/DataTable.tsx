"use client";

import {
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import { ReactNode } from "react";
import { UserRole } from "@/types";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { TableSkeleton } from "./LoadingSkeleton";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  align?: "start" | "center" | "end";
  renderCell: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  ariaLabel: string;
  columns: DataTableColumn<T>[];
  data: T[];
  getRowKey: (item: T) => string;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  role?: UserRole;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
    onPageChange: (page: number) => void;
  };
}

export function DataTable<T>({
  ariaLabel,
  columns,
  data,
  getRowKey,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  role = "admin",
  pagination,
}: DataTableProps<T>) {
  if (isLoading) {
    return <TableSkeleton rows={5} columns={Math.max(columns.length, 3)} />;
  }

  if (isError) {
    return <ErrorState message={errorMessage} onRetry={onRetry} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        role={role}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const columnMap = new Map(columns.map((col) => [col.key, col]));

  return (
    <div className="space-y-4">
      <Table
        aria-label={ariaLabel}
        classNames={{
          wrapper:
            "rounded-2xl border border-slate-200/90 bg-white shadow-xs p-0 overflow-x-auto",
          th: "bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 py-3.5",
          td: "py-3.5 text-sm text-slate-700",
        }}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.key} align={column.align ?? "start"}>
              {column.label}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody items={data}>
          {(item) => (
            <TableRow
              key={getRowKey(item)}
              className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60"
            >
              {(columnKey) => {
                const col = columnMap.get(String(columnKey));
                return (
                  <TableCell>{col ? col.renderCell(item) : null}</TableCell>
                );
              }}
            </TableRow>
          )}
        </TableBody>
      </Table>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row">
          <p className="text-xs text-slate-500">
            Page <span className="font-semibold text-slate-800">{pagination.page}</span>{" "}
            of <span className="font-semibold text-slate-800">{pagination.totalPages}</span>{" "}
            ({pagination.total} total records)
          </p>
          <Pagination
            total={pagination.totalPages}
            page={pagination.page}
            onChange={pagination.onPageChange}
            showControls
            size="sm"
            color="primary"
          />
        </div>
      )}
    </div>
  );
}
