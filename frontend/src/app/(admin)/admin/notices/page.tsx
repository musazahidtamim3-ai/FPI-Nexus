"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Switch,
  Textarea,
} from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Globe, Lock, Plus, Power } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, FieldErrors, useForm } from "react-hook-form";
import { z } from "zod";
import {
  ConfirmDialog,
  DataTable,
  DataTableColumn,
  FormGrid,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from "@/components/ui";
import { ApiClientError } from "@/lib/api";
import {
  ROLE_OPTIONS,
  STATUS_FILTER_OPTIONS,
  formatDateShort,
  toDateInputValue,
} from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { UserRole } from "@/types";
import { NoticeRecord } from "@/types/admin";

const SEMESTER_8_OPTIONS = [
  { label: "1st Semester", value: "1" },
  { label: "2nd Semester", value: "2" },
  { label: "3rd Semester", value: "3" },
  { label: "4th Semester", value: "4" },
  { label: "5th Semester", value: "5" },
  { label: "6th Semester", value: "6" },
  { label: "7th Semester", value: "7" },
  { label: "8th Semester", value: "8" },
];

const noticeSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  content: z.string().trim().min(5, "Content is required").max(5000),
  targetRoles: z
    .array(z.enum(["admin", "teacher", "student"]))
    .min(1, "Select at least one target audience"),
  department: z.string().optional(),
  semester: z.string().optional(),
  academicSession: z.string().optional(),
  isPublished: z.boolean(),
  expiresAt: z.string().optional(),
});

type NoticeFormValues = z.infer<typeof noticeSchema>;

export default function AdminNoticesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [publishedFilter, setPublishedFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("true");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<NoticeRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<NoticeRecord | null>(null);

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });
  const { data: sessionData } = useQuery({
    queryKey: ["admin", "sessions", "options"],
    queryFn: () => adminApi.listSessions({ page: 1, limit: 100 }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "notices",
      page,
      search,
      roleFilter,
      publishedFilter,
      statusFilter,
    ],
    queryFn: () =>
      adminApi.listNotices({
        page,
        limit: 10,
        search,
        targetRole: roleFilter,
        isPublished: publishedFilter,
        isActive: statusFilter,
      }),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      title: "",
      content: "",
      targetRoles: ["student", "teacher"],
      department: "",
      semester: "",
      academicSession: "",
      isPublished: true,
      expiresAt: "",
    },
  });

  useEffect(() => {
    if (!isModalOpen) {
      setFormError(null);
    }
  }, [isModalOpen]);

  const saveMutation = useMutation({
    mutationFn: (values: NoticeFormValues) => {
      const payload: Record<string, unknown> = {
        title: values.title,
        content: values.content,
        targetRoles: values.targetRoles,
        isPublished: values.isPublished,
        department: values.department || (editing ? null : undefined),
        semester: values.semester
          ? Number(values.semester)
          : editing
            ? null
            : undefined,
        academicSession: values.academicSession || (editing ? null : undefined),
        expiresAt: values.expiresAt || (editing ? null : undefined),
      };
      return editing
        ? adminApi.updateNotice(editing._id, payload)
        : adminApi.createNotice(payload);
    },
    onSuccess: () => {
      notify.success(editing ? "Notice updated" : "Notice created");
      setIsModalOpen(false);
      setEditing(null);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "notices"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to save notice";
      setFormError(message);
      notify.error("Save failed", message);
    },
  });

  const publishMutation = useMutation({
    mutationFn: ({ id, publish }: { id: string; publish: boolean }) =>
      publish ? adminApi.publishNotice(id) : adminApi.unpublishNotice(id),
    onSuccess: (_res, vars) => {
      notify.success(vars.publish ? "Notice published" : "Notice unpublished");
      void queryClient.invalidateQueries({ queryKey: ["admin", "notices"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      notify.error(
        "Publish action failed",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setNoticeStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(vars.isActive ? "Notice activated" : "Notice deactivated");
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "notices"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      notify.error(
        "Status update failed",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  const activeDepartments = (deptData?.data ?? []).filter((d) => d.isActive);
  const activeSessions = (sessionData?.data ?? []).filter((s) => s.isActive);

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset({
      title: "",
      content: "",
      targetRoles: ["student", "teacher"],
      department: "",
      semester: "",
      academicSession: "",
      isPublished: true,
      expiresAt: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (item: NoticeRecord) => {
    setEditing(item);
    setFormError(null);
    reset({
      title: item.title,
      content: item.content,
      targetRoles: item.targetRoles,
      department: item.department?._id ?? "",
      semester: item.semester ? String(item.semester) : "",
      academicSession: item.academicSession?._id ?? "",
      isPublished: item.isPublished,
      expiresAt: toDateInputValue(item.expiresAt),
    });
    setIsModalOpen(true);
  };

  const onValidSubmit = (vals: NoticeFormValues) => {
    setFormError(null);
    saveMutation.mutate(vals);
  };

  const onInvalidSubmit = (formErrors: FieldErrors<NoticeFormValues>) => {
    const firstError = Object.values(formErrors).find(
      (item) => item && typeof item === "object" && "message" in item
    );
    const msg =
      firstError && typeof firstError.message === "string"
        ? firstError.message
        : "Please check all required fields before submitting.";
    setFormError(msg);
  };

  const columns: DataTableColumn<NoticeRecord>[] = [
    {
      key: "title",
      label: "Notice",
      renderCell: (item) => (
        <div className="max-w-md min-w-0">
          <p className="truncate font-medium text-slate-900">{item.title}</p>
          <p className="line-clamp-1 text-xs text-slate-500">{item.content}</p>
        </div>
      ),
    },
    {
      key: "targeting",
      label: "Audience & Scope",
      renderCell: (item) => (
        <div className="text-xs text-slate-600">
          <p className="font-medium capitalize text-slate-800">
            {item.targetRoles.join(", ")}
          </p>
          <p>
            {item.department ? item.department.code : "All Depts"}
            {item.semester ? ` • Sem ${item.semester}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "publish",
      label: "Publication",
      renderCell: (item) => (
        <div className="space-y-1">
          <StatusBadge status={item.isPublished ? "published" : "draft"} />
          <p className="text-[11px] text-slate-400">
            {item.publishedAt
              ? formatDateShort(item.publishedAt)
              : formatDateShort(item.createdAt)}
          </p>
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
      key: "actions",
      label: "Actions",
      align: "end",
      renderCell: (item) => (
        <div className="flex justify-end gap-1.5">
          {item.isActive && (
            <>
              <Button
                size="sm"
                variant="flat"
                color={item.isPublished ? "warning" : "success"}
                startContent={
                  item.isPublished ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Globe className="h-3.5 w-3.5" />
                  )
                }
                onPress={() =>
                  publishMutation.mutate({
                    id: item._id,
                    publish: !item.isPublished,
                  })
                }
              >
                {item.isPublished ? "Unpublish" : "Publish"}
              </Button>
              <Button
                size="sm"
                variant="flat"
                startContent={<Edit3 className="h-3.5 w-3.5" />}
                onPress={() => openEdit(item)}
              >
                Edit
              </Button>
            </>
          )}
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
    <section className="w-full max-w-full space-y-6 overflow-x-hidden">
      <PageHeader
        role="admin"
        title="Notices"
        description="Publish and manage targeted notices across roles, departments, and semesters."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Create Notice
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search notice title or content..."
        filters={[
          {
            key: "targetRole",
            label: "Audience",
            value: roleFilter,
            options: ROLE_OPTIONS,
            onChange: (val) => {
              setRoleFilter(val);
              setPage(1);
            },
          },
          {
            key: "published",
            label: "Publication",
            value: publishedFilter,
            options: [
              { label: "Published", value: "true" },
              { label: "Draft", value: "false" },
            ],
            onChange: (val) => {
              setPublishedFilter(val);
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
          setPublishedFilter("");
          setStatusFilter("true");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Notices table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No notices found"
        emptyDescription="Create an announcement to notify teachers or students."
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

      <Modal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        size="xl"
        placement="center"
        scrollBehavior="inside"
      >
        <ModalContent className="max-h-[90vh]">
          {(onClose) => (
            <form
              onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
              className="flex max-h-[90vh] flex-col overflow-hidden"
              noValidate
            >
              <ModalHeader className="flex flex-col gap-1 border-b border-slate-100">
                <h2 className="font-heading text-lg font-semibold text-slate-900">
                  {editing ? "Update Notice" : "Create Notice"}
                </h2>
                <p className="text-xs font-normal text-slate-500">
                  Target specific roles, departments, or semesters and control publication status.
                </p>
              </ModalHeader>

              <ModalBody className="space-y-3.5 overflow-y-auto py-4">
                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                  >
                    {formError}
                  </div>
                )}

                <Controller
                  name="title"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      className="min-w-0"
                      label="Notice Title"
                      placeholder="Semester Mid-Term Schedule Announcement"
                      variant="bordered"
                      size="sm"
                      isInvalid={Boolean(errors.title)}
                      errorMessage={errors.title?.message}
                    />
                  )}
                />

                <Controller
                  name="content"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      className="min-w-0"
                      label="Content"
                      minRows={3}
                      maxRows={6}
                      placeholder="Enter notice details..."
                      variant="bordered"
                      size="sm"
                      isInvalid={Boolean(errors.content)}
                      errorMessage={errors.content?.message}
                    />
                  )}
                />

                <Controller
                  name="targetRoles"
                  control={control}
                  render={({ field }) => (
                    <CheckboxGroup
                      label="Target Audience"
                      orientation="horizontal"
                      size="sm"
                      value={field.value}
                      onValueChange={(vals) => field.onChange(vals as UserRole[])}
                      isInvalid={Boolean(errors.targetRoles)}
                      errorMessage={errors.targetRoles?.message}
                      classNames={{
                        label: "text-xs font-semibold text-slate-700",
                      }}
                    >
                      <Checkbox value="admin">Admin</Checkbox>
                      <Checkbox value="teacher">Teacher</Checkbox>
                      <Checkbox value="student">Student</Checkbox>
                    </CheckboxGroup>
                  )}
                />

                <FormGrid className="gap-3">
                  <Controller
                    name="department"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Department Scope (Optional)"
                        placeholder="All Departments"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                      >
                        {activeDepartments.map((d) => (
                          <SelectItem
                            key={d._id}
                            textValue={`${d.code} — ${d.name}`}
                          >
                            {d.code} — {d.name}
                          </SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                  <Controller
                    name="semester"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Semester Scope (Optional)"
                        placeholder="All Semesters"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                      >
                        {SEMESTER_8_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} textValue={opt.label}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
                  <Controller
                    name="academicSession"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Academic Session (Optional)"
                        placeholder="All Sessions"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                      >
                        {activeSessions.map((s) => (
                          <SelectItem key={s._id} textValue={s.name}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                  <Controller
                    name="expiresAt"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        type="date"
                        label="Expiration Date (Optional)"
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  />
                </FormGrid>

                <Controller
                  name="isPublished"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      isSelected={field.value}
                      onValueChange={field.onChange}
                      color="primary"
                      size="sm"
                    >
                      Publish immediately to selected audience
                    </Switch>
                  )}
                />
              </ModalBody>

              <ModalFooter className="border-t border-slate-100 bg-white">
                <Button
                  type="button"
                  variant="flat"
                  onPress={onClose}
                  isDisabled={saveMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  isLoading={saveMutation.isPending}
                >
                  {editing ? "Save Changes" : "Create Notice"}
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={statusTarget?.isActive ? "Deactivate Notice" : "Activate Notice"}
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.title}" removes it from user feeds while keeping an audit copy.`
            : `Reactivate "${statusTarget?.title}" (remains draft until published).`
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