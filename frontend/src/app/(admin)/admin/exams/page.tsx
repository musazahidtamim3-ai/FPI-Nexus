"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Select, SelectItem } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Power, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
  EXAM_TYPE_OPTIONS,
  SEMESTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  formatDateShort,
  toDateInputValue,
} from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { ExamRecord } from "@/types/admin";

const examSubjectRowSchema = z
  .object({
    subject: z.string().min(1, "Subject is required"),
    totalMarks: z.coerce.number().min(1).max(1000),
    passMarks: z.coerce.number().min(0).max(1000),
    durationMinutes: z.coerce.number().int().min(15).max(600),
    examDate: z.string().optional(),
  })
  .refine((d) => d.passMarks <= d.totalMarks, {
    message: "Pass marks cannot exceed total marks",
    path: ["passMarks"],
  });

const examSchema = z
  .object({
    title: z.string().trim().min(3, "Exam title is required").max(150),
    examType: z.enum(["class_test", "mid_term", "final", "practical", "other"]),
    department: z.string().min(1, "Department is required"),
    academicSession: z.string().min(1, "Academic session is required"),
    semester: z.coerce.number().int().min(1).max(8),
    durationMinutes: z.coerce.number().int().min(15).max(600),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    subjects: z.array(examSubjectRowSchema).min(1, "Add at least one subject"),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

type ExamFormValues = z.infer<typeof examSchema>;

export default function AdminExamsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("true");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExamRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<ExamRecord | null>(null);

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });
  const { data: sessionData } = useQuery({
    queryKey: ["admin", "sessions", "options"],
    queryFn: () => adminApi.listSessions({ page: 1, limit: 100 }),
  });
  const { data: subjectData } = useQuery({
    queryKey: ["admin", "subjects", "options"],
    queryFn: () => adminApi.listSubjects({ page: 1, limit: 100, isActive: "true" }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "exams",
      page,
      search,
      deptFilter,
      semesterFilter,
      typeFilter,
      statusFilter,
    ],
    queryFn: () =>
      adminApi.listExams({
        page,
        limit: 10,
        search,
        department: deptFilter,
        semester: semesterFilter,
        examType: typeFilter,
        isActive: statusFilter,
      }),
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: "",
      examType: "final",
      department: "",
      academicSession: "",
      semester: 1,
      durationMinutes: 180,
      startDate: "",
      endDate: "",
      subjects: [
        {
          subject: "",
          totalMarks: 100,
          passMarks: 40,
          durationMinutes: 180,
          examDate: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "subjects",
  });

  const watchedDept = watch("department");
  const watchedSem = Number(watch("semester"));
  const watchedDuration = Number(watch("durationMinutes")) || 180;

  const departments = deptData?.data ?? [];
  const activeDepartments = departments.filter((d) => d.isActive);
  const sessions = sessionData?.data ?? [];
  const activeSessions = sessions.filter((s) => s.isActive);
  const currentSession = activeSessions.find((s) => s.isCurrent) ?? activeSessions[0];
  const allSubjects = subjectData?.data ?? [];
  const cohortSubjects = allSubjects.filter(
    (s) =>
      (!watchedDept || s.department?._id === watchedDept) &&
      (!watchedSem || s.semester === watchedSem)
  );

  const saveMutation = useMutation({
    mutationFn: (values: ExamFormValues) => {
      const payload = {
        ...values,
        subjects: values.subjects.map((row) => ({
          subject: row.subject,
          totalMarks: row.totalMarks,
          passMarks: row.passMarks,
          durationMinutes: row.durationMinutes,
          ...(row.examDate ? { examDate: row.examDate } : {}),
        })),
      };
      return editing
        ? adminApi.updateExam(editing._id, payload)
        : adminApi.createExam(payload);
    },
    onSuccess: () => {
      notify.success(editing ? "Exam updated" : "Exam created");
      setIsModalOpen(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "exams"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      setFormError(
        err instanceof ApiClientError ? err.message : "Failed to save exam"
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setExamStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(vars.isActive ? "Exam activated" : "Exam deactivated");
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "exams"] });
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
    const defaultDept = activeDepartments[0]?._id ?? "";
    const firstSub = allSubjects.find(
      (s) => s.department?._id === defaultDept && s.semester === 1
    );
    reset({
      title: "",
      examType: "final",
      department: defaultDept,
      academicSession: currentSession?._id ?? "",
      semester: 1,
      durationMinutes: 180,
      startDate: "",
      endDate: "",
      subjects: [
        {
          subject: firstSub?._id ?? "",
          totalMarks: 100,
          passMarks: 40,
          durationMinutes: 180,
          examDate: "",
        },
      ],
    });
    setIsModalOpen(true);
  };

  const openEdit = (exam: ExamRecord) => {
    setEditing(exam);
    setFormError(null);
    reset({
      title: exam.title,
      examType: exam.examType,
      department: exam.department?._id ?? "",
      academicSession: exam.academicSession?._id ?? "",
      semester: exam.semester,
      durationMinutes: exam.durationMinutes ?? 180,
      startDate: toDateInputValue(exam.startDate),
      endDate: toDateInputValue(exam.endDate),
      subjects: exam.subjects.map((item) => ({
        subject:
          typeof item.subject === "string"
            ? item.subject
            : item.subject?._id ?? "",
        totalMarks: item.totalMarks,
        passMarks: item.passMarks,
        durationMinutes: item.durationMinutes ?? exam.durationMinutes ?? 180,
        examDate: toDateInputValue(item.examDate),
      })),
    });
    setIsModalOpen(true);
  };

  const columns: DataTableColumn<ExamRecord>[] = [
    {
      key: "title",
      label: "Examination",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">{item.title}</p>
          <p className="text-xs capitalize text-slate-500">
            {item.examType.replace("_", " ")} • {item.subjects.length} subject(s)
          </p>
        </div>
      ),
    },
    {
      key: "cohort",
      label: "Cohort",
      renderCell: (item) => (
        <div>
          <p className="text-sm text-slate-800">
            {item.department?.code} • Sem {item.semester}
          </p>
          <p className="text-xs text-slate-500">{item.academicSession?.name}</p>
        </div>
      ),
    },
    {
      key: "window",
      label: "Dates & Duration",
      renderCell: (item) => (
        <div className="text-xs text-slate-600">
          <p>
            {formatDateShort(item.startDate)} — {formatDateShort(item.endDate)}
          </p>
          <p>{item.durationMinutes ?? 180} mins default</p>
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
            <Button
              size="sm"
              variant="flat"
              startContent={<Edit3 className="h-3.5 w-3.5" />}
              onPress={() => openEdit(item)}
            >
              Edit
            </Button>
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
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Examinations"
        description="Configure exam schedules, durations, and per-subject mark thresholds."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Schedule Exam
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search exam title..."
        filters={[
          {
            key: "department",
            label: "Department",
            value: deptFilter,
            options: departments.map((d) => ({ label: d.code, value: d._id })),
            onChange: (val) => {
              setDeptFilter(val);
              setPage(1);
            },
          },
          {
            key: "semester",
            label: "Semester",
            value: semesterFilter,
            options: SEMESTER_OPTIONS,
            onChange: (val) => {
              setSemesterFilter(val);
              setPage(1);
            },
          },
          {
            key: "examType",
            label: "Type",
            value: typeFilter,
            options: EXAM_TYPE_OPTIONS,
            onChange: (val) => {
              setTypeFilter(val);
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
          setDeptFilter("");
          setSemesterFilter("");
          setTypeFilter("");
          setStatusFilter("true");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Examinations table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No examinations scheduled"
        emptyDescription="Create an examination so teachers can enter marks and publish results."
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
        size="2xl"
        title={editing ? "Update Examination" : "Schedule Examination"}
        onSubmit={handleSubmit((vals) => {
          setFormError(null);
          saveMutation.mutate(vals as ExamFormValues);
        })}
        submitLabel={editing ? "Update Exam" : "Create Exam"}
        isSubmitting={saveMutation.isPending}
        errorMessage={formError}
      >
        <FormGrid>
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Exam Title"
                placeholder="4th Semester Final Examination"
                variant="bordered"
                isInvalid={Boolean(errors.title)}
                errorMessage={errors.title?.message}
              />
            )}
          />
          <Controller
            name="examType"
            control={control}
            render={({ field }) => (
              <Select
                label="Exam Type"
                variant="bordered"
                selectedKeys={field.value ? [field.value] : []}
                onSelectionChange={(keys) => {
                  const first = Array.from(keys)[0];
                  field.onChange(first ? String(first) : "final");
                }}
              >
                {EXAM_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value}>{opt.label}</SelectItem>
                ))}
              </Select>
            )}
          />
        </FormGrid>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Controller
            name="department"
            control={control}
            render={({ field }) => (
              <Select
                label="Department"
                variant="bordered"
                selectedKeys={field.value ? [field.value] : []}
                onSelectionChange={(keys) => {
                  const first = Array.from(keys)[0];
                  field.onChange(first ? String(first) : "");
                }}
                isInvalid={Boolean(errors.department)}
                errorMessage={errors.department?.message}
              >
                {activeDepartments.map((d) => (
                  <SelectItem key={d._id}>{d.code}</SelectItem>
                ))}
              </Select>
            )}
          />
          <Controller
            name="academicSession"
            control={control}
            render={({ field }) => (
              <Select
                label="Session"
                variant="bordered"
                selectedKeys={field.value ? [field.value] : []}
                onSelectionChange={(keys) => {
                  const first = Array.from(keys)[0];
                  field.onChange(first ? String(first) : "");
                }}
                isInvalid={Boolean(errors.academicSession)}
                errorMessage={errors.academicSession?.message}
              >
                {activeSessions.map((s) => (
                  <SelectItem key={s._id}>{s.name}</SelectItem>
                ))}
              </Select>
            )}
          />
          <Controller
            name="semester"
            control={control}
            render={({ field }) => (
              <Select
                label="Semester"
                variant="bordered"
                selectedKeys={field.value ? [String(field.value)] : []}
                onSelectionChange={(keys) => {
                  const first = Array.from(keys)[0];
                  field.onChange(first ? Number(first) : 1);
                }}
              >
                {SEMESTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value}>{opt.label}</SelectItem>
                ))}
              </Select>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
          <Controller
            name="durationMinutes"
            control={control}
            render={({ field }) => (
              <Input
                type="number"
                label="Default Duration (mins)"
                variant="bordered"
                value={String(field.value ?? "")}
                onValueChange={(v) => field.onChange(v)}
                isInvalid={Boolean(errors.durationMinutes)}
                errorMessage={errors.durationMinutes?.message}
              />
            )}
          />
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="font-heading text-sm font-semibold text-slate-900">
              Exam Subjects &amp; Marks
            </p>
            <Button
              size="sm"
              variant="flat"
              color="primary"
              startContent={<Plus className="h-3.5 w-3.5" />}
              onPress={() =>
                append({
                  subject: cohortSubjects[0]?._id ?? "",
                  totalMarks: 100,
                  passMarks: 40,
                  durationMinutes: watchedDuration,
                  examDate: "",
                })
              }
            >
              Add Subject
            </Button>
          </div>

          {fields.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <Controller
                  name={`subjects.${idx}.subject`}
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Subject"
                      size="sm"
                      variant="bordered"
                      selectedKeys={field.value ? [field.value] : []}
                      onSelectionChange={(keys) => {
                        const first = Array.from(keys)[0];
                        field.onChange(first ? String(first) : "");
                      }}
                      isInvalid={Boolean(errors.subjects?.[idx]?.subject)}
                    >
                      {cohortSubjects.map((s) => (
                        <SelectItem key={s._id}>
                          {s.code} — {s.name}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                />
              </div>
              <div className="sm:col-span-2">
                <Controller
                  name={`subjects.${idx}.totalMarks`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      size="sm"
                      label="Total"
                      variant="bordered"
                      value={String(field.value ?? "")}
                      onValueChange={(v) => field.onChange(v)}
                      isInvalid={Boolean(errors.subjects?.[idx]?.totalMarks)}
                    />
                  )}
                />
              </div>
              <div className="sm:col-span-2">
                <Controller
                  name={`subjects.${idx}.passMarks`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      size="sm"
                      label="Pass"
                      variant="bordered"
                      value={String(field.value ?? "")}
                      onValueChange={(v) => field.onChange(v)}
                      isInvalid={Boolean(errors.subjects?.[idx]?.passMarks)}
                    />
                  )}
                />
              </div>
              <div className="sm:col-span-3">
                <Controller
                  name={`subjects.${idx}.examDate`}
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="date"
                      size="sm"
                      label="Date"
                      variant="bordered"
                    />
                  )}
                />
              </div>
              <div className="flex items-center justify-end sm:col-span-1">
                <Button
                  isIconOnly
                  size="sm"
                  color="danger"
                  variant="light"
                  isDisabled={fields.length <= 1}
                  aria-label="Remove subject"
                  onPress={() => remove(idx)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={statusTarget?.isActive ? "Deactivate Exam" : "Activate Exam"}
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.title}" hides it from active exam lists while preserving any recorded results.`
            : `Reactivate "${statusTarget?.title}".`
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
