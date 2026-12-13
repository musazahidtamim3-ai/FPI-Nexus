"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, CardBody, CardHeader, Chip, Divider, Input } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { Save, UserCircle } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FormErrorBanner, FormGrid, PageHeader } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { formatDateShort } from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().max(30).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function AdminProfilePage() {
  const { user, refreshSession } = useAuth();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? "",
      phone: user?.phone ?? "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName,
        phone: user.phone ?? "",
      });
    }
  }, [reset, user]);

  const updateMutation = useMutation({
    mutationFn: (values: ProfileFormValues) => adminApi.updateProfile(values),
    onSuccess: async () => {
      await refreshSession();
      notify.success("Profile updated");
    },
    onError: (err) => {
      notify.error(
        "Failed to update profile",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Admin Profile"
        description="View your institutional account details and update your contact information."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="border border-slate-200/90 bg-white shadow-xs">
          <CardBody className="items-center space-y-4 p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
              <UserCircle className="h-9 w-9" />
            </div>
            <div className="space-y-1">
              <h2 className="font-heading text-lg font-semibold text-slate-900">
                {user?.fullName}
              </h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
            <Chip color="primary" variant="flat" size="sm" className="capitalize">
              {user?.role}
            </Chip>
            <Divider />
            <div className="w-full space-y-2 text-left text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Account Status</span>
                <span className="font-medium text-emerald-700">
                  {user?.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Last Login</span>
                <span className="font-medium text-slate-800">
                  {formatDateShort(user?.lastLoginAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Member Since</span>
                <span className="font-medium text-slate-800">
                  {formatDateShort(user?.createdAt)}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="border border-slate-200/90 bg-white shadow-xs lg:col-span-2">
          <CardHeader className="px-6 pt-5 pb-3">
            <div>
              <h3 className="font-heading text-base font-semibold text-slate-900">
                Profile Information
              </h3>
              <p className="text-xs text-slate-500">
                Email and role assignments are managed by institute policy.
              </p>
            </div>
          </CardHeader>
          <Divider />
          <CardBody className="p-6">
            <form
              onSubmit={handleSubmit((vals) => updateMutation.mutate(vals))}
              className="space-y-4"
              noValidate
            >
              {updateMutation.isError && (
                <FormErrorBanner
                  message={
                    updateMutation.error instanceof ApiClientError
                      ? updateMutation.error.message
                      : "Unable to update profile"
                  }
                />
              )}

              <FormGrid>
                <Controller
                  name="fullName"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Full Name"
                      variant="bordered"
                      isInvalid={Boolean(errors.fullName)}
                      errorMessage={errors.fullName?.message}
                    />
                  )}
                />
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Phone Number"
                      placeholder="+8801XXXXXXXXX"
                      variant="bordered"
                      isInvalid={Boolean(errors.phone)}
                      errorMessage={errors.phone?.message}
                    />
                  )}
                />
              </FormGrid>

              <Input
                label="Email Address"
                value={user?.email ?? ""}
                isReadOnly
                variant="bordered"
                description="Institutional email cannot be modified here."
              />

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  color="primary"
                  isLoading={updateMutation.isPending}
                  startContent={<Save className="h-4 w-4" />}
                >
                  Save Profile
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}
