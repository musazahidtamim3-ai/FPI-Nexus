"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Select, SelectItem } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import {
  ConfirmDialog,
  DataTable,
  DataTableColumn,
  FormModal,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from "@/components/ui";
import { ApiClientError } from "@/lib/api";
import { SEMESTER_OPTIONS, STATUS_FILTER_OPTIONS } from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { TeacherAssignmentRecord } from "@/types/admin";

const assignmentSchema = z.object({
  teacher: z.string().min(1, "Teacher is required"),
  subject: z.string().min(1, "Subject is required"),
  academicSession: z.string().min(1, "Academic session is required"),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

export default function AdminAssignmentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("true");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<TeacherAssignmentRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] =
    useState<TeacherAssignmentRecord | null>(null);

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });
  const { data: sessionData } = useQuery({
    queryKey: ["admin", "sessions", "options"],
    queryFn: () => adminApi.listSessions({ page: 1, limit: 100 }),
  });
  const { data: teacherData } = useQuery({
    queryKey: ["admin", "teachers", "options"],
    queryFn: () => adminApi.listTeachers({ page: 1, limit: 100, isActive: "true" }),
  });
  const { data: subjectData } = useQuery({
    queryKey: ["admin", "subjects", "options"],
    queryFn: () => adminApi.listSubjects({ page: 1, limit: 100, isActive: "true" }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "assignments",
      page,
      search,
      deptFilter,
      sessionFilter,
      semesterFilter,
      statusFilter,
    ],
    queryFn: () =>
      adminApi.listAssignments({
        page,
        limit: 10,
        search,
        department: deptFilter,
        academicSession: sessionFilter,
        semester: semesterFilter,
        isActive: statusFilter,
      }),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: { teacher: "", subject: "", academicSession: "" },
  });

  const saveMutation = useMutation({
    mutationFn: (values: AssignmentFormValues) =>
      editing
        ? adminApi.updateAssignment(editing._id, values)
        : adminApi.createAssignment(values),
    onSuccess: () => {
      notify.success(
        editing ? "Assignment updated" : "Subject assigned to teacher"
      );
      setIsModalOpen(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "assignments"] });
    },
    onError: (err) => {
      setFormError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to save assignment"
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => adminApi.removeAssignment(id),
    onSuccess: () => {
      notify.success("Assignment deactivated (history preserved)");
      setRemoveTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "assignments"] });
    },
    onError: (err) => {
      notify.error(
        "Unable to remove assignment",
        err instanceof ApiClientError ? err.message : undefined
      );
    },
  });

  const departments = deptData?.data ?? [];
  const sessions = sessionData?.data ?? [];
  const activeSessions = sessions.filter((s) => s.isActive);
  const currentSession = activeSessions.find((s) => s.isCurrent) ?? activeSessions[0];
  const teachers = teacherData?.data ?? [];
  const subjects = subjectData?.data ?? [];

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset({
      teacher: teachers[0]?._id ?? "",
      subject: subjects[0]?._id ?? "",
      academicSession: currentSession?._id ?? "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (item: TeacherAssignmentRecord) => {
    setEditing(item);
    setFormError(null);
    reset({
      teacher: item.teacher?._id ?? "",
      subject: item.subject?._id ?? "",
      academicSession: item.academicSession?._id ?? "",
    });
    setIsModalOpen(true);
  };

  const columns: DataTableColumn<TeacherAssignmentRecord>[] = [
    {
      key: "teacher",
      label: "Teacher",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">
            {item.teacher?.user?.fullName}
          </p>
          <p className="text-xs text-slate-500">
            {item.teacher?.teacherId} • {item.teacher?.designation}
          </p>
        </div>
      ),
    },
    {
      key: "subject",
      label: "Subject",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">
            {item.subject?.code} — {item.subject?.name}
          </p>
          <p className="text-xs text-slate-500">
            {item.department?.code} • Semester {item.semester}
          </p>
        </div>
      ),
    },
    {
      key: "session",
      label: "Session",
      renderCell: (item) => <span>{item.academicSession?.name}</span>,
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
      renderCell: (item) =>
        item.isActive ? (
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
              color="danger"
              startContent={<Trash2 className="h-3.5 w-3.5" />}
              onPress={() => setRemoveTarget(item)}
            >
              Remove
            </Button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Archived</span>
        ),
    },
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        role="admin"
        title="Teacher Assignments"
        description="Assign active teachers to subjects per academic session with duplicate prevention."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Assign Subject
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search teacher or subject..."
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
            key: "session",
            label: "Session",
            value: sessionFilter,
            options: sessions.map((s) => ({ label: s.name, value: s._id })),
            onChange: (val) => {
              setSessionFilter(val);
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
          setSessionFilter("");
          setSemesterFilter("");
          setStatusFilter("true");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Teacher assignments table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No teacher assignments found"
        emptyDescription="Assign subjects to teachers so they can submit attendance, upload materials, and publish results."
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
        title={editing ? "Update Assignment" : "Assign Subject to Teacher"}
        description="Department and semester are derived automatically from the selected subject."
        onSubmit={handleSubmit((vals) => {
          setFormError(null);
          saveMutation.mutate(vals);
        })}
        submitLabel={editing ? "Update Assignment" : "Create Assignment"}
        isSubmitting={saveMutation.isPending}
        errorMessage={formError}
      >
        <Controller
          name="teacher"
          control={control}
          render={({ field }) => (
            <Select
              label="Teacher"
              variant="bordered"
              selectedKeys={field.value ? [field.value] : []}
              onSelectionChange={(keys) => {
                const first = Array.from(keys)[0];
                field.onChange(first ? String(first) : "");
              }}
              isInvalid={Boolean(errors.teacher)}
              errorMessage={errors.teacher?.message}
            >
              {teachers.map((t) => (
                <SelectItem key={t._id}>
                  {t.user?.fullName} ({t.teacherId} • {t.department?.code})
                </SelectItem>
              ))}
            </Select>
          )}
        />

        <Controller
          name="subject"
          control={control}
          render={({ field }) => (
            <Select
              label="Subject"
              variant="bordered"
              selectedKeys={field.value ? [field.value] : []}
              onSelectionChange={(keys) => {
                const first = Array.from(keys)[0];
                field.onChange(first ? String(first) : "");
              }}
              isInvalid={Boolean(errors.subject)}
              errorMessage={errors.subject?.message}
            >
              {subjects.map((s) => (
                <SelectItem key={s._id}>
                  {s.code} — {s.name} ({s.department?.code} Sem {s.semester})
                </SelectItem>
              ))}
            </Select>
          )}
        />

        <Controller
          name="academicSession"
          control={control}
          render={({ field }) => (
            <Select
              label="Academic Session"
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
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove Teacher Assignment"
        description={`Soft-deactivate assignment of "${removeTarget?.subject?.name}" from "${removeTarget?.teacher?.user?.fullName}"? Historical attendance and results remain preserved.`}
        confirmLabel="Remove Assignment"
        tone="danger"
        isLoading={removeMutation.isPending}
        onConfirm={() => {
          if (removeTarget) {
            removeMutation.mutate(removeTarget._id);
          }
        }}
      />
    </section>
  );
}
