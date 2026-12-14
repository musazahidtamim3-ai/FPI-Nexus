"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Textarea,
} from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Power } from "lucide-react";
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
import { STATUS_FILTER_OPTIONS } from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { SubjectRecord } from "@/types/admin";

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

const subjectSchema = z.object({
  name: z.string().trim().min(2, "Subject name is required").max(150),
  code: z.string().trim().min(2, "Subject code is required").max(30),
  department: z.string().min(1, "Department is required"),
  semester: z.coerce.number().int().min(1).max(8),
  credits: z.coerce.number().min(0.5).max(10),
  description: z.string().trim().max(500).optional(),
});

type SubjectFormValues = z.infer<typeof subjectSchema>;

export default function AdminSubjectsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<SubjectRecord | null>(null);

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "subjects",
      page,
      search,
      departmentFilter,
      semesterFilter,
      statusFilter,
    ],
    queryFn: () =>
      adminApi.listSubjects({
        page,
        limit: 10,
        search,
        department: departmentFilter,
        semester: semesterFilter,
        isActive: statusFilter,
      }),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      name: "",
      code: "",
      department: "",
      semester: 1,
      credits: 3,
      description: "",
    },
  });

  useEffect(() => {
    if (!isModalOpen) {
      setFormError(null);
    }
  }, [isModalOpen]);

  const saveMutation = useMutation({
    mutationFn: (values: SubjectFormValues) => {
      const payload = {
        ...values,
        semester: Number(values.semester),
        credits: Number(values.credits),
      };
      return editing
        ? adminApi.updateSubject(editing._id, payload)
        : adminApi.createSubject(payload);
    },
    onSuccess: () => {
      notify.success(editing ? "Subject updated" : "Subject created");
      setIsModalOpen(false);
      setEditing(null);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "subjects"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to save subject";
      setFormError(message);
      notify.error("Save failed", message);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setSubjectStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "Subject activated" : "Subject deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "subjects"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      notify.error(
        "Status update failed",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  const departments = deptData?.data ?? [];
  const activeDepartments = departments.filter((d) => d.isActive);

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset({
      name: "",
      code: "",
      department: activeDepartments[0]?._id ?? "",
      semester: 1,
      credits: 3,
      description: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (subject: SubjectRecord) => {
    setEditing(subject);
    setFormError(null);
    reset({
      name: subject.name,
      code: subject.code,
      department: subject.department?._id ?? "",
      semester: subject.semester,
      credits: subject.credits,
      description: subject.description ?? "",
    });
    setIsModalOpen(true);
  };

  const onValidSubmit = (vals: SubjectFormValues) => {
    setFormError(null);
    saveMutation.mutate(vals);
  };

  const onInvalidSubmit = (formErrors: FieldErrors<SubjectFormValues>) => {
    const firstError = Object.values(formErrors).find(
      (item) => item && typeof item === "object" && "message" in item
    );
    const msg =
      firstError && typeof firstError.message === "string"
        ? firstError.message
        : "Please check all required fields before submitting.";
    setFormError(msg);
  };

  const columns: DataTableColumn<SubjectRecord>[] = [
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
      label: "Subject",
      renderCell: (item) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{item.name}</p>
          <p className="truncate text-xs text-slate-500">
            {item.department?.name} ({item.department?.code})
          </p>
        </div>
      ),
    },
    {
      key: "semester",
      label: "Semester",
      renderCell: (item) => <span>Semester {item.semester}</span>,
    },
    {
      key: "credits",
      label: "Credits",
      renderCell: (item) => <span>{item.credits}</span>,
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
    <section className="w-full max-w-full space-y-6 overflow-x-hidden">
      <PageHeader
        role="admin"
        title="Subjects"
        description="Manage department subjects, semester placement, and credit values."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Add Subject
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by subject name or code..."
        filters={[
          {
            key: "department",
            label: "Department",
            value: departmentFilter,
            options: departments.map((d) => ({
              label: `${d.code} — ${d.name}`,
              value: d._id,
            })),
            onChange: (val) => {
              setDepartmentFilter(val);
              setPage(1);
            },
          },
          {
            key: "semester",
            label: "Semester",
            value: semesterFilter,
            options: SEMESTER_8_OPTIONS,
            onChange: (val) => {
              setSemesterFilter(val);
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
          setDepartmentFilter("");
          setSemesterFilter("");
          setStatusFilter("");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Subjects table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No subjects found"
        emptyDescription="Add subjects under active departments to assign teachers and build routines."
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
                  {editing ? "Update Subject" : "Create Subject"}
                </h2>
                <p className="text-xs font-normal text-slate-500">
                  Define subject details, department placement, semester, and credit hours.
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

                <FormGrid className="gap-3">
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Subject Name"
                        placeholder="Data Structures & Algorithms"
                        variant="bordered"
                        size="sm"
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
                        className="min-w-0"
                        label="Subject Code"
                        placeholder="66641"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.code)}
                        errorMessage={errors.code?.message}
                      />
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
                  <Controller
                    name="department"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Department"
                        placeholder="Select department"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                        isInvalid={Boolean(errors.department)}
                        errorMessage={errors.department?.message}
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
                        label="Semester"
                        variant="bordered"
                        size="sm"
                        selectedKeys={
                          field.value !== undefined && field.value !== null
                            ? [String(field.value)]
                            : ["1"]
                        }
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? Number(first) : 1);
                        }}
                        isInvalid={Boolean(errors.semester)}
                        errorMessage={errors.semester?.message}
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

                <Controller
                  name="credits"
                  control={control}
                  render={({ field }) => (
                    <Input
                      className="min-w-0"
                      type="number"
                      step="0.5"
                      label="Credits"
                      variant="bordered"
                      size="sm"
                      value={String(field.value ?? "")}
                      onValueChange={(v) => field.onChange(v)}
                      isInvalid={Boolean(errors.credits)}
                      errorMessage={errors.credits?.message}
                    />
                  )}
                />

                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      className="min-w-0"
                      label="Description (Optional)"
                      placeholder="Brief syllabus overview or course notes..."
                      variant="bordered"
                      size="sm"
                      minRows={2}
                      maxRows={4}
                      isInvalid={Boolean(errors.description)}
                      errorMessage={errors.description?.message}
                    />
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
                  {editing ? "Update Subject" : "Create Subject"}
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive ? "Deactivate Subject" : "Activate Subject"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.name}" preserves past results and attendance while blocking new assignments.`
            : `Reactivate "${statusTarget?.name}".`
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