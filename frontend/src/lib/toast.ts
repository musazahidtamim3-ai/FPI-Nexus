"use client";

import { addToast } from "@heroui/react";

export const notify = {
  success: (title: string, description?: string) =>
    addToast({
      title,
      description,
      color: "success",
    }),
  error: (title: string, description?: string) =>
    addToast({
      title,
      description,
      color: "danger",
    }),
  warning: (title: string, description?: string) =>
    addToast({
      title,
      description,
      color: "warning",
    }),
  info: (title: string, description?: string) =>
    addToast({
      title,
      description,
      color: "primary",
    }),
};
