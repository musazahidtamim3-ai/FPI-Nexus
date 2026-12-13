"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Select, SelectItem } from "@heroui/react";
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
import {
  DAYS_OF_WEEK_OPTIONS,
  SEMESTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { RoutineRecord } from "@/types/admin";

const routineSchema = z
  .object({
    department: z.string().min(1, "Department is required"),
    academicSession: z.string().min(1, "Academic session is required"),
    semester: z.coerce.number().int().min(1).max(8),
    subject: z.string().min(1, "Subject is required"),
    teacher: z.string().min(1, "Teacher is required"),
    dayOfWeek: z.string().min(1, "Day is required"),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
    room: z.string().trim().min(1, "Room is required").max(40),
  })
  .refine((d) => d.endTime > d.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

type RoutineFormValues = z.infer<typeof routineSchema>;

export default function AdminRoutinesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [dayFilter, setDayFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("true");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoutineRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<RoutineRecord | null>(null);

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
  const { data: teacherData } = useQuery({
    queryKey: ["admin", "teachers", "options"],
    queryFn: () => adminApi.listTeachers({ page: 1, limit: 100, isActive: "true" }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "admin",
      "routines",
      page,
      search,
      deptFilter,
      semesterFilter,
      dayFilter,
      statusFilter,
    ],
    queryFn: () =>
      adminApi.listRoutines({
        page,
        limit: 10,
        search,
        department: deptFilter,
        semester: semesterFilter,
        dayOfWeek: dayFilter,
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
    resolver: zodResolver(routineSchema),
    defaultValues: {
      department: "",
      academicSession: "",
      semester: 1,
      subject: "",
      teacher: "",
      dayOfWeek: "Sunday",
      startTime: "09:00",
      endTime: "10:00",
      room: "",
    },
  });

  const watchedDept = watch("department");
  const watchedSem = Number(watch("semester"));

  const departments = deptData?.data ?? [];
  const activeDepartments = departments.filter((d) => d.isActive);
  const sessions = sessionData?.data ?? [];
  const activeSessions = sessions.filter((s) => s.isActive);
  const currentSession = activeSessions.find((s) => s.isCurrent) ?? activeSessions[0];
  const allSubjects = subjectData?.data ?? [];
  const filteredSubjects = allSubjects.filter(
    (s) =>
      (!watchedDept || s.department?._id === watchedDept) &&
      (!watchedSem || s.semester === watchedSem)
  );
  const teachers = teacherData?.data ?? [];

  const saveMutation = useMutation({
    mutationFn: (values: RoutineFormValues) =>
      editing
        ? adminApi.updateRoutine(editing._id, values)
        : adminApi.createRoutine(values),
    onSuccess: () => {
      notify.success(editing ? "Routine updated" : "Routine slot created");
      setIsModalOpen(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "routines"] });
    },
    onError: (err) => {
      setFormError(
        err instanceof ApiClientError ? err.message : "Failed to save routine"
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setRoutineStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "Routine slot activated" : "Routine slot deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "routines"] });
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
      department: defaultDept,
      academicSession: currentSession?._id ?? "",
      semester: 1,
      subject: firstSub?._id ?? "",
      teacher: teachers[0]?._id ?? "",
      dayOfWeek: "Sunday",
      startTime: "09:00",
      endTime: "10:00",
      room: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (item: RoutineRecord) => {
    setEditing(item);
    setFormError(null);
    reset({
      department: item.department?._id ?? "",
      academicSession: item.academicSession?._id ?? "",
      semester: item.semester,
      subject: item.subject?._id ?? "",
      teacher: item.teacher?._id ?? "",
      dayOfWeek: item.dayOfWeek,
      startTime: item.startTime,
      endTime: item.endTime,
      room: item.room,
    });
    setIsModalOpen(true);
  };

  const columns: DataTableColumn<RoutineRecord>[] = [
    {
      key: "schedule",
      label: "Day & Time",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">{item.dayOfWeek}</p>
          <p className="text-xs font-medium text-[#2563EB]">
            {item.startTime} — {item.endTime}
          </p>
        </div>
      ),
    },
    {
      key: "subject",
      label: "Subject & Cohort",
      renderCell: (item) => (
        <div>
          <p className="font-medium text-slate-900">
            {item.subject?.code} — {item.subject?.name}
          </p>
          <p className="text-xs text-slate-500">
            {item.department?.code} Sem {item.semester} •{" "}
            {item.academicSession?.name}
          </p>
        </div>
      ),
    },
    {
      key: "teacher",
      label: "Teacher",
      renderCell: (item) => (
        <span className="text-sm text-slate-700">
          {item.teacher?.user?.fullName}
        </span>
      ),
    },
    {
      key: "room",
      label: "Room",
      renderCell: (item) => <span className="font-medium">{item.room}</span>,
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
        title="Class Routine"
        description="Schedule classes with automated class, teacher, and room time-conflict validation."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Add Routine Slot
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search room or subject..."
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
            key: "day",
            label: "Day",
            value: dayFilter,
            options: DAYS_OF_WEEK_OPTIONS,
            onChange: (val) => {
              setDayFilter(val);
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
          setDayFilter("");
          setStatusFilter("true");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Class routines table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No routine slots found"
        emptyDescription="Add routine slots to build the weekly timetable."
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
        size="xl"
        title={editing ? "Update Routine Slot" : "Create Routine Slot"}
        description="Backend checks overlapping class, teacher, and room conflicts automatically."
        onSubmit={handleSubmit((vals) => {
          setFormError(null);
          saveMutation.mutate(vals as RoutineFormValues);
        })}
        submitLabel={editing ? "Update Slot" : "Create Slot"}
        isSubmitting={saveMutation.isPending}
        errorMessage={formError}
      >
        <FormGrid>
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
                  <SelectItem key={d._id}>
                    {d.code} — {d.name}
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
        </FormGrid>

        <FormGrid>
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
                isInvalid={Boolean(errors.semester)}
                errorMessage={errors.semester?.message}
              >
                {SEMESTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value}>{opt.label}</SelectItem>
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
                {filteredSubjects.map((s) => (
                  <SelectItem key={s._id}>
                    {s.code} — {s.name}
                  </SelectItem>
                ))}
              </Select>
            )}
          />
        </FormGrid>

        <FormGrid>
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
                    {t.user?.fullName} ({t.department?.code})
                  </SelectItem>
                ))}
              </Select>
            )}
          />
          <Controller
            name="dayOfWeek"
            control={control}
            render={({ field }) => (
              <Select
                label="Day of Week"
                variant="bordered"
                selectedKeys={field.value ? [field.value] : []}
                onSelectionChange={(keys) => {
                  const first = Array.from(keys)[0];
                  field.onChange(first ? String(first) : "Sunday");
                }}
                isInvalid={Boolean(errors.dayOfWeek)}
                errorMessage={errors.dayOfWeek?.message}
              >
                {DAYS_OF_WEEK_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value}>{opt.label}</SelectItem>
                ))}
              </Select>
            )}
          />
        </FormGrid>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Controller
            name="startTime"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="time"
                label="Start Time"
                variant="bordered"
                isInvalid={Boolean(errors.startTime)}
                errorMessage={errors.startTime?.message}
              />
            )}
          />
          <Controller
            name="endTime"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="time"
                label="End Time"
                variant="bordered"
                isInvalid={Boolean(errors.endTime)}
                errorMessage={errors.endTime?.message}
              />
            )}
          />
          <Controller
            name="room"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Room"
                placeholder="Room 301"
                variant="bordered"
                isInvalid={Boolean(errors.room)}
                errorMessage={errors.room?.message}
              />
            )}
          />
        </div>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive
            ? "Deactivate Routine Slot"
            : "Activate Routine Slot"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating this ${statusTarget?.dayOfWeek} (${statusTarget?.startTime}-${statusTarget?.endTime}) slot frees up the room and teacher.`
            : `Reactivating this slot will re-check teacher, class, and room time conflicts.`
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
