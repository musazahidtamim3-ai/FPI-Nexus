"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Textarea } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Power } from "lucide-react";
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
import { ApiClientError } from "@/lib/api";
import { STATUS_FILTER_OPTIONS, formatDateShort } from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { DepartmentRecord } from "@/types/admin";

const departmentSchema = z.object({
  name: z.string().trim().min(2, "Department name is required").max(120),
  code: z.string().trim().min(2, "Department code is required").max(20),
  description: z.string().trim().max(500).optional(),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export default function AdminDepartmentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<DepartmentRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<DepartmentRecord | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "departments", page, search, isActiveFilter],
    queryFn: () =>
      adminApi.listDepartments({
        page,
        limit: 10,
        search,
        isActive: isActiveFilter,
      }),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "", code: "", description: "" },
  });

  const saveMutation = useMutation({
    mutationFn: (values: DepartmentFormValues) =>
      editing
        ? adminApi.updateDepartment(editing._id, values)
        : adminApi.createDepartment(values),
    onSuccess: () => {
      notify.success(
        editing ? "Department updated" : "Department created"
      );
      setIsModalOpen(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "departments"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      setFormError(
        err instanceof ApiClientError ? err.message : "Failed to save department"
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setDepartmentStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "Department activated" : "Department deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "departments"] });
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
    setEditing(null);
    setFormError(null);
    reset({ name: "", code: "", description: "" });
    setIsModalOpen(true);
  };

  const openEdit = (dept: DepartmentRecord) => {
    setEditing(dept);
    setFormError(null);
    reset({
      name: dept.name,
      code: dept.code,
      description: dept.description ?? "",
    });
    setIsModalOpen(true);
  };

  const columns: DataTableColumn<DepartmentRecord>[] = [
    {
      key: "code",
      label: "Code",
      renderCell: (item) => (
        <span className="font-heading font-semibold text-[#2563EB]">
          {item.code}
        </span>
      ),
    },
    {
      key: "name",
      label: "Department Name",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">{item.name}</p>
          {item.description && (
            <p className="line-clamp-1 text-xs text-slate-500">
              {item.description}
            </p>
          )}
        </div>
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
      key: "createdAt",
      label: "Created",
      renderCell: (item) => (
        <span className="text-xs text-slate-500">
          {formatDateShort(item.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "end",
      renderCell: (item) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="sm"
            variant="flat"
            startContent={<Edit3 className="h-3.5 w-3.5" />}
            onPress={() => openEdit(item)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="flat"
            color={item.isActive ? "danger" : "success"}
            startContent={<Power className="h-3.5 w-3.5" />}
            onPress={() => setStatusTarget(item)}
          >
            {item.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Departments"
        description="Manage academic departments, codes, and operational status."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Add Department
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by name or code..."
        filters={[
          {
            key: "status",
            label: "Status",
            value: isActiveFilter,
            options: STATUS_FILTER_OPTIONS,
            onChange: (val) => {
              setIsActiveFilter(val);
              setPage(1);
            },
          },
        ]}
        onReset={() => {
          setSearch("");
          setIsActiveFilter("");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Departments table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No departments found"
        emptyDescription="Add a department to begin assigning subjects, teachers, and students."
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
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editing ? "Update Department" : "Create Department"}
        description="Department codes are stored uppercase and preserve historical academic records."
        onSubmit={handleSubmit((vals) => {
          setFormError(null);
          saveMutation.mutate(vals);
        })}
        submitLabel={editing ? "Update Department" : "Create Department"}
        isSubmitting={saveMutation.isPending}
        errorMessage={formError}
      >
        <FormGrid>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Department Name"
                placeholder="Computer Science & Technology"
                variant="bordered"
                isInvalid={Boolean(errors.name)}
                errorMessage={errors.name?.message}
              />
            )}
          />
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Department Code"
                placeholder="CST"
                variant="bordered"
                isInvalid={Boolean(errors.code)}
                errorMessage={errors.code?.message}
              />
            )}
          />
        </FormGrid>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <Textarea
              {...field}
              label="Description (Optional)"
              placeholder="Brief overview of the department"
              variant="bordered"
              isInvalid={Boolean(errors.description)}
              errorMessage={errors.description?.message}
            />
          )}
        />
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive
            ? "Deactivate Department"
            : "Activate Department"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.name}" prevents new enrollments or subject assignments while preserving existing academic history.`
            : `Reactivate "${statusTarget?.name}" so it can be selected in academic operations.`
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Activate"}
        tone={statusTarget?.isActive ? "danger" : "primary"}
        isLoading={statusMutation.isPending}
        onConfirm={() => {
          if (statusTarget) {
            statusMutation.mutate({
              id: statusTarget._id,
              isActive: !statusTarget.isActive,
            });
          }
        }}
      />
    </section>
  );
}
