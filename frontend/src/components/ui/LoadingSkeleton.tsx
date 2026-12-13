"use client";

import { Card, CardBody, Skeleton } from "@heroui/react";

export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="border border-slate-200/90 bg-white shadow-xs">
          <CardBody className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-9 w-9 rounded-xl" />
            </div>
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="h-3 w-32 rounded-md" />
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <Card className="border border-slate-200/90 bg-white shadow-xs">
      <CardBody className="space-y-3 p-5">
        <div
          className="grid gap-4 border-b border-slate-100 pb-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, idx) => (
            <Skeleton key={idx} className="h-4 w-24 rounded-md" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid gap-4 py-2"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, colIdx) => (
              <Skeleton key={colIdx} className="h-4 w-full rounded-md" />
            ))}
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="border border-slate-200/90 bg-white shadow-xs">
          <CardBody className="space-y-2.5 p-5">
            <Skeleton className="h-5 w-1/3 rounded-md" />
            <Skeleton className="h-4 w-2/3 rounded-md" />
            <Skeleton className="h-3 w-1/4 rounded-md" />
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-slate-200/80 pb-5">
        <Skeleton className="h-3 w-28 rounded-md" />
        <Skeleton className="h-8 w-56 rounded-md" />
        <Skeleton className="h-4 w-80 rounded-md" />
      </div>
      <StatGridSkeleton count={4} />
      <TableSkeleton rows={5} columns={5} />
    </div>
  );
}
