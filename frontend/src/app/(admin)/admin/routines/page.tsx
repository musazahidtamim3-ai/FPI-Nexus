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
} from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Power } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
  DAYS_OF_WEEK_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "@/lib/constants";
import { notify } from "@/lib/toast";
import { adminApi } from "@/services/admin.service";
import { RoutineRecord } from "@/types/admin";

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
  const {
    data: subjectData,
    isLoading: isSubjectsLoading,
    isError: isSubjectsError,
  } = useQuery({
    queryKey: ["admin", "subjects", "options"],
    queryFn: () => adminApi.listSubjects({ page: 1, limit: 100 }),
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
    setValue,
    formState: { errors },
  } = useForm<RoutineFormValues>({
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

  useEffect(() => {
    if (!isModalOpen) {
      setFormError(null);
    }
  }, [isModalOpen]);

  const watchedDept = watch("department");
  const watchedSem = Number(watch("semester"));
  const watchedSubject = watch("subject");

  const departments = deptData?.data ?? [];
  const activeDepartments = departments.filter((d) => d.isActive);
  const sessions = sessionData?.data ?? [];
  const activeSessions = sessions.filter((s) => s.isActive);
  const currentSession =
    activeSessions.find((s) => s.isCurrent) ?? activeSessions[0];

  const allSubjects = useMemo(
    () => (subjectData?.data ?? []).filter((s) => s.isActive !== false),
    [subjectData?.data]
  );

  const filteredSubjects = useMemo(() => {
    return allSubjects.filter((s) => {
      const deptId =
        typeof s.department === "string" ? s.department : s.department?._id;
      const matchesDept = !watchedDept || deptId === watchedDept;
      const matchesSem =
        !watchedSem || Number.isNaN(watchedSem) || Number(s.semester) === watchedSem;
      return matchesDept && matchesSem;
    });
  }, [allSubjects, watchedDept, watchedSem]);

  // Department বা Semester বদলালে current subject যদি filteredSubjects-এ না থাকে তবে ক্লিয়ার করুন
  useEffect(() => {
    if (!isModalOpen || !watchedSubject) return;
    const stillValid = filteredSubjects.some((s) => s._id === watchedSubject);
    if (!stillValid) {
      setValue("subject", "");
    }
  }, [filteredSubjects, isModalOpen, setValue, watchedSubject]);

  const teachers = teacherData?.data ?? [];

  const saveMutation = useMutation({
    mutationFn: (values: RoutineFormValues) => {
      const payload = {
        ...values,
        semester: Number(values.semester),
      };
      return editing
        ? adminApi.updateRoutine(editing._id, payload)
        : adminApi.createRoutine(payload);
    },
    onSuccess: () => {
      notify.success(editing ? "Routine updated" : "Routine slot created");
      setIsModalOpen(false);
      setEditing(null);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "routines"] });
    },
    onError: (err) => {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to save routine";
      setFormError(message);
      notify.error("Save failed", message);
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
    const firstSub = allSubjects.find((s) => {
      const deptId =
        typeof s.department === "string" ? s.department : s.department?._id;
      return deptId === defaultDept && Number(s.semester) === 1;
    });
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

  const onValidSubmit = (vals: RoutineFormValues) => {
    setFormError(null);
    saveMutation.mutate(vals);
  };

  const onInvalidSubmit = (formErrors: FieldErrors<RoutineFormValues>) => {
    const firstError = Object.values(formErrors).find(
      (item) => item && typeof item === "object" && "message" in item
    );
    const msg =
      firstError && typeof firstError.message === "string"
        ? firstError.message
        : "Please check all required fields before submitting.";
    setFormError(msg);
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
    <section className="w-full max-w-full space-y-6 overflow-x-hidden">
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
            options: SEMESTER_8_OPTIONS,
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
                  {editing ? "Update Routine Slot" : "Create Routine Slot"}
                </h2>
                <p className="text-xs font-normal text-slate-500">
                  Backend checks overlapping class, teacher, and room conflicts automatically.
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
                    name="academicSession"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Academic Session"
                        placeholder="Select session"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                        isInvalid={Boolean(errors.academicSession)}
                        errorMessage={errors.academicSession?.message}
                      >
                        {activeSessions.map((s) => (
                          <SelectItem key={s._id} textValue={s.name}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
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
                  <Controller
                    name="subject"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Subject"
                        placeholder={
                          isSubjectsLoading
                            ? "Loading subjects..."
                            : isSubjectsError
                              ? "Failed to load subjects"
                              : filteredSubjects.length === 0
                                ? "No subjects for selected dept & semester"
                                : "Select subject"
                        }
                        isDisabled={isSubjectsLoading || filteredSubjects.length === 0}
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                        isInvalid={Boolean(errors.subject)}
                        errorMessage={
                          errors.subject?.message ||
                          (filteredSubjects.length === 0 && !isSubjectsLoading
                            ? "Create a subject for this department & semester first."
                            : undefined)
                        }
                      >
                        {filteredSubjects.map((s) => (
                          <SelectItem
                            key={s._id}
                            textValue={`${s.code} — ${s.name}`}
                          >
                            {s.code} — {s.name}
                          </SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
                  <Controller
                    name="teacher"
                    control={control}
                    render={({ field }) => (
                      <Select
                        className="min-w-0"
                        label="Teacher"
                        placeholder="Select teacher"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : []}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "");
                        }}
                        isInvalid={Boolean(errors.teacher)}
                        errorMessage={errors.teacher?.message}
                      >
                        {teachers.map((t) => (
                          <SelectItem
                            key={t._id}
                            textValue={`${t.user?.fullName} (${t.department?.code})`}
                          >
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
                        className="min-w-0"
                        label="Day of Week"
                        variant="bordered"
                        size="sm"
                        selectedKeys={field.value ? [field.value] : ["Sunday"]}
                        onSelectionChange={(keys) => {
                          const first = Array.from(keys)[0];
                          field.onChange(first ? String(first) : "Sunday");
                        }}
                        isInvalid={Boolean(errors.dayOfWeek)}
                        errorMessage={errors.dayOfWeek?.message}
                      >
                        {DAYS_OF_WEEK_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} textValue={opt.label}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormGrid>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Controller
                    name="startTime"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        type="time"
                        label="Start Time"
                        variant="bordered"
                        size="sm"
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
                        className="min-w-0"
                        type="time"
                        label="End Time"
                        variant="bordered"
                        size="sm"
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
                        className="min-w-0"
                        label="Room"
                        placeholder="Room 301"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.room)}
                        errorMessage={errors.room?.message}
                      />
                    )}
                  />
                </div>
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
                  {editing ? "Update Slot" : "Create Slot"}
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