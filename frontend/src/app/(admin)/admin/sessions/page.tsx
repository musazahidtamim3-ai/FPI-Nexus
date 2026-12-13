"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Chip, Input, Switch } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Edit3, Plus, Power } from "lucide-react";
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
import {
  STATUS_FILTER_OPTIONS,
  formatDateShort,
  toDateInputValue,
} from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { AcademicSessionRecord } from "@/types/admin";

const sessionSchema = z
  .object({
    name: z.string().trim().min(3, "Session name is required").max(50),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    isCurrent: z.boolean(),
  })
  .refine((d) => new Date(d.endDate) > new Date(d.startDate), {
    message: "End date must be after start date",
    path: ["endDate"],
  });

type SessionFormValues = z.infer<typeof sessionSchema>;

export default function AdminSessionsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<AcademicSessionRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] =
    useState<AcademicSessionRecord | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "sessions", page, search, isActiveFilter],
    queryFn: () =>
      adminApi.listSessions({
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
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      name: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
    },
  });

  const saveMutation = useMutation({
    mutationFn: (values: SessionFormValues) =>
      editing
        ? adminApi.updateSession(editing._id, values)
        : adminApi.createSession(values),
    onSuccess: () => {
      notify.success(
        editing ? "Academic session updated" : "Academic session created"
      );
      setIsModalOpen(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      setFormError(
        err instanceof ApiClientError ? err.message : "Failed to save session"
      );
    },
  });

  const setCurrentMutation = useMutation({
    mutationFn: (id: string) => adminApi.setCurrentSession(id),
    onSuccess: () => {
      notify.success("Current academic session updated");
      void queryClient.invalidateQueries({ queryKey: ["admin", "sessions"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      notify.error(
        "Unable to set current session",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setSessionStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "Session activated" : "Session deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "sessions"] });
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
    reset({ name: "", startDate: "", endDate: "", isCurrent: false });
    setIsModalOpen(true);
  };

  const openEdit = (session: AcademicSessionRecord) => {
    setEditing(session);
    setFormError(null);
    reset({
      name: session.name,
      startDate: toDateInputValue(session.startDate),
      endDate: toDateInputValue(session.endDate),
      isCurrent: session.isCurrent,
    });
    setIsModalOpen(true);
  };

  const columns: DataTableColumn<AcademicSessionRecord>[] = [
    {
      key: "name",
      label: "Session",
      renderCell: (item) => (
        <div className="flex items-center gap-2">
          <span className="font-heading font-semibold text-slate-900">
            {item.name}
          </span>
          {item.isCurrent && (
            <Chip size="sm" color="primary" variant="flat">
              Current
            </Chip>
          )}
        </div>
      ),
    },
    {
      key: "dates",
      label: "Duration",
      renderCell: (item) => (
        <span className="text-xs text-slate-600">
          {formatDateShort(item.startDate)} — {formatDateShort(item.endDate)}
        </span>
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
      key: "actions",
      label: "Actions",
      align: "end",
      renderCell: (item) => (
        <div className="flex justify-end gap-1.5">
          {item.isActive && !item.isCurrent && (
            <Button
              size="sm"
              variant="flat"
              color="primary"
              startContent={<CheckCircle2 className="h-3.5 w-3.5" />}
              isLoading={setCurrentMutation.isPending}
              onPress={() => setCurrentMutation.mutate(item._id)}
            >
              Set Current
            </Button>
          )}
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
        title="Academic Sessions"
        description="Manage academic session timelines and designate the active current session."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Add Session
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search sessions (e.g. 2026-2027)..."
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
        ariaLabel="Academic sessions table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No academic sessions configured"
        emptyDescription="Create an academic session to enroll students and schedule classes."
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
        title={editing ? "Update Academic Session" : "Create Academic Session"}
        onSubmit={handleSubmit((vals) => {
          setFormError(null);
          saveMutation.mutate(vals);
        })}
        submitLabel={editing ? "Update Session" : "Create Session"}
        isSubmitting={saveMutation.isPending}
        errorMessage={formError}
      >
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              label="Session Name"
              placeholder="2026-2027"
              variant="bordered"
              isInvalid={Boolean(errors.name)}
              errorMessage={errors.name?.message}
            />
          )}
        />
        <FormGrid>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="date"
                label="Start Date"
                variant="bordered"
                isInvalid={Boolean(errors.startDate)}
                errorMessage={errors.startDate?.message}
              />
            )}
          />
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="date"
                label="End Date"
                variant="bordered"
                isInvalid={Boolean(errors.endDate)}
                errorMessage={errors.endDate?.message}
              />
            )}
          />
        </FormGrid>
        <Controller
          name="isCurrent"
          control={control}
          render={({ field }) => (
            <Switch
              isSelected={field.value}
              onValueChange={field.onChange}
              color="primary"
              size="sm"
            >
              Set as Current Active Academic Session
            </Switch>
          )}
        />
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive ? "Deactivate Session" : "Activate Session"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.name}" preserves historical records while blocking new enrollments in it.`
            : `Reactivate "${statusTarget?.name}" for academic use.`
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
