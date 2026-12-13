"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, CardBody, CardHeader, Divider, Input } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FormErrorBanner, PageHeader } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError, setAccessToken } from "@/lib/api";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function AdminSettingsPage() {
  const { user, refreshSession } = useAuth();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const passwordMutation = useMutation({
    mutationFn: (values: PasswordFormValues) =>
      adminApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: async (res) => {
      setAccessToken(res.data.accessToken);
      await refreshSession();
      reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
      notify.success(
        "Password updated",
        "All other active sessions have been invalidated."
      );
    },
    onError: (err) => {
      notify.error(
        "Password change failed",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Security & Settings"
        description="Manage your administrator password and review active session security controls."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex items-center gap-2.5 px-6 pt-5 pb-3">
            <KeyRound className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Change Password
              </h3>
              <p className="text-xs text-slate-500">
                Updating your password rotates refresh cookies and revokes older tokens.
              </p>
            </div>
          </CardHeader>
          <Divider />
          <CardBody className="p-6">
            <form
              onSubmit={handleSubmit((vals) => passwordMutation.mutate(vals))}
              className="space-y-4"
              noValidate
            >
              {passwordMutation.isError && (
                <FormErrorBanner
                  message={
                    passwordMutation.error instanceof ApiClientError
                      ? passwordMutation.error.message
                      : "Unable to update password"
                  }
                />
              )}

              <Controller
                name="currentPassword"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="password"
                    label="Current Password"
                    variant="bordered"
                    isInvalid={Boolean(errors.currentPassword)}
                    errorMessage={errors.currentPassword?.message}
                  />
                )}
              />
              <Controller
                name="newPassword"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="password"
                    label="New Password"
                    variant="bordered"
                    isInvalid={Boolean(errors.newPassword)}
                    errorMessage={errors.newPassword?.message}
                  />
                )}
              />
              <Controller
                name="confirmPassword"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="password"
                    label="Confirm New Password"
                    variant="bordered"
                    isInvalid={Boolean(errors.confirmPassword)}
                    errorMessage={errors.confirmPassword?.message}
                  />
                )}
              />

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  color="primary"
                  isLoading={passwordMutation.isPending}
                >
                  Update Password
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex items-center gap-2.5 px-6 pt-5 pb-3">
            <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Institute Security Policy
              </h3>
              <p className="text-xs text-slate-500">
                Active enforcement settings for FPI NEXUS
              </p>
            </div>
          </CardHeader>
          <Divider />
          <CardBody className="space-y-3 p-6 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span>Public Registration</span>
              <span className="font-semibold text-slate-900">Disabled</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span>Refresh Token Storage</span>
              <span className="font-semibold text-slate-900">HttpOnly Cookie</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span>Authenticated Admin</span>
              <span className="font-semibold text-slate-900">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span>Academic Deletion Policy</span>
              <span className="font-semibold text-slate-900">
                Soft Deactivation Only
              </span>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
