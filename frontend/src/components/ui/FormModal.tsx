
"use client";

import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { AlertCircle } from "lucide-react";
import { FormEventHandler, ReactNode } from "react";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types";

interface FormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  submitLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  role?: UserRole;
  errorMessage?: string | null;
  children: ReactNode;
}

export function FormModal({
  isOpen,
  onOpenChange,
  title,
  description,
  onSubmit,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  isSubmitting = false,
  size = "lg",
  role = "admin",
  errorMessage,
  children,
}: FormModalProps) {
  const theme = getRoleTheme(role);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size={size}
      scrollBehavior="inside"
      placement="center"
    >
      <ModalContent>
        {(onClose) => (
          <form onSubmit={onSubmit} noValidate>
            <ModalHeader className="flex flex-col gap-1 border-b border-slate-100 pb-3">
              <span className="font-heading text-lg font-semibold text-slate-900">
                {title}
              </span>
              {description && (
                <span className="text-xs font-normal text-slate-500">
                  {description}
                </span>
              )}
            </ModalHeader>

            <ModalBody className="space-y-4 py-5">
              {errorMessage && <FormErrorBanner message={errorMessage} />}
              {children}
            </ModalBody>

            <ModalFooter className="border-t border-slate-100 pt-3">
              <Button
                variant="flat"
                color="default"
                onPress={onClose}
                isDisabled={isSubmitting}
              >
                {cancelLabel}
              </Button>
              <Button
                type="submit"
                isLoading={isSubmitting}
                style={theme.buttonStyle}
                className="font-medium"
              >
                {submitLabel}
              </Button>
            </ModalFooter>
          </form>
        )}
      </ModalContent>
    </Modal>
  );
}

export function FormErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function FormGrid({
  children,
  columns = 2,
  className = "",
}: {
  children: ReactNode;
  columns?: 1 | 2;
  className?: string;
}) {
  return (
    <div
      className={`grid grid-cols-1 gap-4 ${columns === 2 ? "sm:grid-cols-2" : ""
        } ${className}`}
    >
      {children}
    </div>
  );
}
