
"use client";

import { Button, Card, CardBody } from "@heroui/react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "Unable to load data",
  message = "Something went wrong while fetching this section. Please try again.",
  description,
  onRetry,
  retryLabel = "Try Again",
}: ErrorStateProps) {
  return (
    <Card className="border border-red-200 bg-red-50/40 shadow-none">
      <CardBody className="items-center gap-3 px-6 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <div className="max-w-md space-y-1">
          <h3 className="font-heading text-base font-semibold text-slate-900">
            {title}
          </h3>
          <p className="text-sm text-slate-600">
            {description ?? message}
          </p>
        </div>

        {onRetry && (
          <Button
            size="sm"
            color="danger"
            variant="flat"
            startContent={<RefreshCw className="h-3.5 w-3.5" />}
            onPress={onRetry}
          >
            {retryLabel}
          </Button>
        )}
      </CardBody>
    </Card>
  );
}
