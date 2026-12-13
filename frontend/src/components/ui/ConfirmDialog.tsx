"use client";

import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "primary";
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="sm" placement="center">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center gap-2.5 pb-2">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  tone === "danger"
                    ? "bg-red-50 text-red-600"
                    : tone === "warning"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-blue-50 text-[#2563EB]"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <span className="font-heading text-base font-semibold text-slate-900">
                {title}
              </span>
            </ModalHeader>

            <ModalBody className="py-2">
              <p className="text-sm text-slate-600">{description}</p>
            </ModalBody>

            <ModalFooter className="pt-3">
              <Button
                variant="flat"
                color="default"
                onPress={onClose}
                isDisabled={isLoading}
              >
                {cancelLabel}
              </Button>
              <Button
                color={tone}
                isLoading={isLoading}
                onPress={() => void onConfirm()}
              >
                {confirmLabel}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
