"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Chip, Input, Select, SelectItem } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Power, Shield } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import {
  ConfirmDialog,
  DataTable,
  DataTableColumn,
  FormGrid,
  FormModal,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import {
  ROLE_OPTIONS,
  STATUS_FILTER_OPTIONS,
  formatDateShort,
} from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { UserRole } from "@/types";
import { UserRecord } from "@/types/admin";

const createUserSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  role: z.enum(["admin", "teacher", "student"]),
  phone: z.string().trim().max(30).optional(),
});

const roleChangeSchema = z.object({
  role: z.enum(["admin", "teacher", "student"]),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;
type RoleChangeFormValues = z.infer<typeof roleChangeSchema>;

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [roleTarget, setRoleTarget] = useState<UserRecord | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<UserRecord | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "users", page, search, roleFilter, statusFilter],
    queryFn: () =>
      adminApi.listUsers({
        page,
        limit: 10,
        search,
        role: roleFilter,
        isActive: statusFilter,
      }),
  });

  const createForm = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      role: "admin",
      phone: "",
    },
  });

  const roleForm = useForm<RoleChangeFormValues>({
    resolver: zodResolver(roleChangeSchema),
    defaultValues: { role: "student" },
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateUserFormValues) => adminApi.createUser(values),
    onSuccess: () => {
      notify.success("User account created");
      setIsCreateOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      setCreateError(
        err instanceof ApiClientError ? err.message : "Failed to create user"
      );
    },
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      adminApi.updateUserRole(id, role),
    onSuccess: () => {
      notify.success("User role updated and previous sessions revoked");
      setRoleTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err) => {
      setRoleError(
        err instanceof ApiClientError ? err.message : "Failed to change role"
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateUserStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "User account activated" : "User account deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      notify.error(
        "Status update failed",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  const openCreate = () => {
    setCreateError(null);
    createForm.reset({
      fullName: "",
      email: "",
      password: "",
      role: "admin",
      phone: "",
    });
    setIsCreateOpen(true);
  };

  const openRoleModal = (target: UserRecord) => {
    setRoleTarget(target);
    setRoleError(null);
    roleForm.reset({ role: target.role });
  };

  const columns: DataTableColumn<UserRecord>[] = [
    {
      key: "user",
      label: "User",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">
            {item.fullName}
            {currentUser?.id === item.id && (
              <span className="ml-2 text-xs font-normal text-[#2563EB]">
                (You)
              </span>
            )}
          </p>
          <p className="text-xs text-slate-500">{item.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      renderCell: (item) => (
        <Chip
          size="sm"
          variant="flat"
          color={
            item.role === "admin"
              ? "primary"
              : item.role === "teacher"
                ? "secondary"
                : "default"
          }
          className="capitalize"
        >
          {item.role}
        </Chip>
      ),
    },
    {
      key: "status",
      label: "Status",
      renderCell: (item) => (
        <StatusBadge status={item.isActive ? "active" : "inactive"} />
      ),
    },
    {
      key: "lastLogin",
      label: "Last Login",
      renderCell: (item) => (
        <span className="text-xs text-slate-500">
          {formatDateShort(item.lastLoginAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "end",
      renderCell: (item) => {
        const isSelf = currentUser?.id === item.id;
        return (
          <div className="flex justify-end gap-1.5">
            <Button
              size="sm"
              variant="flat"
              isDisabled={isSelf}
              startContent={<Shield className="h-3.5 w-3.5" />}
              onPress={() => openRoleModal(item)}
            >
              Change Role
            </Button>
            <Button
              size="sm"
              variant="flat"
              color={item.isActive ? "danger" : "success"}
              isDisabled={isSelf && item.isActive}
              startContent={<Power className="h-3.5 w-3.5" />}
              onPress={() => setStatusTarget(item)}
            >
              {item.isActive ? "Deactivate" : "Activate"}
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="User Management"
        description="Manage all system user accounts, roles, and access status. Only Admin can change user roles."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Create Account
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search name or email..."
        filters={[
          {
            key: "role",
            label: "Role",
            value: roleFilter,
            options: ROLE_OPTIONS,
            onChange: (val) => {
              setRoleFilter(val);
              setPage(1);
            },
          },
          {
            key: "status",
            label: "Status",
            value: statusFilter,
            options: STATUS_FILTER_OPTIONS,
            onChange: (val) => {
              setStatusFilter(val);
              setPage(1);
            },
          },
        ]}
        onReset={() => {
          setSearch("");
          setRoleFilter("");
          setStatusFilter("");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Users table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item.id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No users found"
        emptyDescription="Create accounts or adjust search and role filters."
        pagination={
          data?.meta
            ? {
                page: data.meta.page,
                totalPages: data.meta.totalPages,
                total: data.meta.total,
                onPageChange: setPage,
              }
            : undefined
        }
      />

      <FormModal
        isOpen={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        title="Create User Account"
        description="For full Teacher or Student onboarding with department & IDs, use the Teachers or Students pages."
        onSubmit={createForm.handleSubmit((vals) => {
          setCreateError(null);
          createMutation.mutate(vals);
        })}
        submitLabel="Create User"
        isSubmitting={createMutation.isPending}
        errorMessage={createError}
      >
        <FormGrid>
          <Controller
            name="fullName"
            control={createForm.control}
            render={({ field }) => (
              <Input
                {...field}
                label="Full Name"
                variant="bordered"
                isInvalid={Boolean(createForm.formState.errors.fullName)}
                errorMessage={createForm.formState.errors.fullName?.message}
              />
            )}
          />
          <Controller
            name="role"
            control={createForm.control}
            render={({ field }) => (
              <Select
                label="Role"
                variant="bordered"
                selectedKeys={field.value ? [field.value] : []}
                onSelectionChange={(keys) => {
                  const first = Array.from(keys)[0];
                  field.onChange((first ? String(first) : "admin") as UserRole);
                }}
              >
                {ROLE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value}>{opt.label}</SelectItem>
                ))}
              </Select>
            )}
          />
        </FormGrid>

        <FormGrid>
          <Controller
            name="email"
            control={createForm.control}
            render={({ field }) => (
              <Input
                {...field}
                type="email"
                label="Email Address"
                variant="bordered"
                isInvalid={Boolean(createForm.formState.errors.email)}
                errorMessage={createForm.formState.errors.email?.message}
              />
            )}
          />
          <Controller
            name="password"
            control={createForm.control}
            render={({ field }) => (
              <Input
                {...field}
                type="password"
                label="Initial Password"
                variant="bordered"
                isInvalid={Boolean(createForm.formState.errors.password)}
                errorMessage={createForm.formState.errors.password?.message}
              />
            )}
          />
        </FormGrid>

        <Controller
          name="phone"
          control={createForm.control}
          render={({ field }) => (
            <Input
              {...field}
              label="Phone (Optional)"
              variant="bordered"
            />
          )}
        />
      </FormModal>

      <FormModal
        isOpen={Boolean(roleTarget)}
        onOpenChange={(open) => !open && setRoleTarget(null)}
        size="sm"
        title="Change User Role"
        description={`Updating ${roleTarget?.fullName}'s role immediately invalidates their active login tokens.`}
        onSubmit={roleForm.handleSubmit((vals) => {
          setRoleError(null);
          if (roleTarget) {
            roleMutation.mutate({ id: roleTarget.id, role: vals.role });
          }
        })}
        submitLabel="Update Role"
        isSubmitting={roleMutation.isPending}
        errorMessage={roleError}
      >
        <Controller
          name="role"
          control={roleForm.control}
          render={({ field }) => (
            <Select
              label="New Role"
              variant="bordered"
              selectedKeys={field.value ? [field.value] : []}
              onSelectionChange={(keys) => {
                const first = Array.from(keys)[0];
                field.onChange((first ? String(first) : "student") as UserRole);
              }}
            >
              {ROLE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value}>{opt.label}</SelectItem>
              ))}
            </Select>
          )}
        />
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive ? "Deactivate User" : "Activate User"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.fullName}" revokes active sessions and syncs status to any linked Student/Teacher profile.`
            : `Reactivate "${statusTarget?.fullName}" and restore portal access.`
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Activate"}
        tone={statusTarget?.isActive ? "danger" : "primary"}
        isLoading={statusMutation.isPending}
        onConfirm={() => {
          if (statusTarget) {
            statusMutation.mutate({
              id: statusTarget.id,
              isActive: !statusTarget.isActive,
            });
          }
        }}
      />
    </section>
  );
}
