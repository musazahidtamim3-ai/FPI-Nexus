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
import { Edit3, Eye, Plus, Power } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, FieldErrors, useForm } from "react-hook-form";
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
import { StudentRecord } from "@/types/admin";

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

const createStudentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  phone: z.string().trim().max(30).optional(),
  department: z.string().min(1, "Department is required"),
  academicSession: z.string().min(1, "Academic session is required"),
  semester: z.coerce
    .number()
    .int()
    .min(1, "Semester must be between 1 and 8")
    .max(8, "Semester must be between 1 and 8"),
  rollNumber: z.string().trim().min(1, "Roll number is required").max(40),
  registrationNumber: z
    .string()
    .trim()
    .min(1, "Registration number is required")
    .max(40),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
});

const editStudentSchema = createStudentSchema
  .omit({ email: true, password: true })
  .extend({
    email: z.string().optional(),
    password: z.string().optional(),
  });

const studentFormSchema = z.union([
  createStudentSchema,
  editStudentSchema,
]);

type CreateStudentFormValues = z.output<typeof createStudentSchema>;
type StudentFormInput = z.input<typeof studentFormSchema>;
type StudentFormValues = z.output<typeof studentFormSchema>;

export default function AdminStudentsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudentRecord | null>(null);
  const [viewing, setViewing] = useState<StudentRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<StudentRecord | null>(null);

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
      "students",
      page,
      search,
      deptFilter,
      sessionFilter,
      semesterFilter,
      statusFilter,
    ],
    queryFn: () =>
      adminApi.listStudents({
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
  } = useForm<StudentFormInput, unknown, StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      phone: "",
      department: "",
      academicSession: "",
      semester: 1,
      rollNumber: "",
      registrationNumber: "",
      guardianName: "",
      guardianPhone: "",
      address: "",
    },
  });

  useEffect(() => {
    if (!isModalOpen) {
      setFormError(null);
    }
  }, [isModalOpen]);

  const saveMutation = useMutation({
    mutationFn: (values: StudentFormValues) => {
      if (editing) {
        const { email: _e, password: _p, ...updatePayload } = values;
        return adminApi.updateStudent(editing._id, updatePayload);
      }
      const createPayload = values as CreateStudentFormValues;
      return adminApi.createStudent({
        ...createPayload,
        semester: Number(createPayload.semester),
      });
    },
    onSuccess: () => {
      notify.success(editing ? "Student updated" : "Student account created");
      setIsModalOpen(false);
      setEditing(null);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to save student";
      setFormError(message);
      notify.error("Save failed", message);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setStudentStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "Student activated" : "Student deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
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
  const sessions = sessionData?.data ?? [];
  const activeSessions = sessions.filter((s) => s.isActive);
  const currentSession =
    activeSessions.find((s) => s.isCurrent) ?? activeSessions[0];

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset({
      fullName: "",
      email: "",
      password: "",
      phone: "",
      department: activeDepartments[0]?._id ?? "",
      academicSession: currentSession?._id ?? "",
      semester: 1,
      rollNumber: "",
      registrationNumber: "",
      guardianName: "",
      guardianPhone: "",
      address: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (stu: StudentRecord) => {
    setEditing(stu);
    setFormError(null);
    reset({
      fullName: stu.user?.fullName ?? "",
      email: stu.user?.email ?? "",
      password: "",
      phone: stu.user?.phone ?? "",
      department: stu.department?._id ?? "",
      academicSession: stu.academicSession?._id ?? "",
      semester: stu.semester,
      rollNumber: stu.rollNumber,
      registrationNumber: stu.registrationNumber,
      guardianName: stu.guardianName ?? "",
      guardianPhone: stu.guardianPhone ?? "",
      address: stu.address ?? "",
    });
    setIsModalOpen(true);
  };

  const onValidSubmit = (vals: StudentFormValues) => {
    setFormError(null);
    saveMutation.mutate(vals);
  };

  const onInvalidSubmit = (formErrors: FieldErrors<StudentFormInput>) => {
    const firstError = Object.values(formErrors).find(
      (item) => item && typeof item === "object" && "message" in item
    );
    const msg =
      firstError && typeof firstError.message === "string"
        ? firstError.message
        : "Please check all required fields before submitting.";
    setFormError(msg);
  };

  const columns: DataTableColumn<StudentRecord>[] = [
    {
      key: "studentId",
      label: "Student ID",
      renderCell: (item) => (
        <span className="font-heading text-xs font-semibold text-[#2563EB]">
          {item.studentId}
        </span>
      ),
    },
    {
      key: "name",
      label: "Student",
      renderCell: (item) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">
            {item.user?.fullName}
          </p>
          <p className="truncate text-xs text-slate-500">{item.user?.email}</p>
        </div>
      ),
    },
    {
      key: "academic",
      label: "Department & Sem",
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
      key: "roll",
      label: "Roll / Reg",
      renderCell: (item) => (
        <div className="text-xs text-slate-600">
          <p>Roll: {item.rollNumber}</p>
          <p>Reg: {item.registrationNumber}</p>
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
          <Button
            isIconOnly
            size="sm"
            variant="light"
            aria-label="View details"
            onPress={() => setViewing(item)}
          >
            <Eye className="h-4 w-4 text-slate-600" />
          </Button>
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
        title="Students"
        description="Create student accounts, manage academic placement, and control account status."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Add Student
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search name, email, ID, roll..."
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
          setDeptFilter("");
          setSessionFilter("");
          setSemesterFilter("");
          setStatusFilter("");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Students table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No students found"
        emptyDescription="Add a student account to generate an institutional Student ID and enroll them."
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
            >
              <ModalHeader className="flex flex-col gap-1 border-b border-slate-100">
                <h2 className="font-heading text-lg font-semibold text-slate-900">
                  {editing ? "Update Student" : "Enroll Student"}
                </h2>
                <p className="text-xs font-normal text-slate-500">
                  {editing
                    ? `Student ID: ${editing.studentId}`
                    : "A unique Student ID (FPI-S-DEPT-YEAR-XXXX) is generated automatically."}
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
                    name="fullName"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Full Name"
                        placeholder="Ariful Islam"
                        variant="bordered"
                        size="sm"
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
                        className="min-w-0"
                        label="Phone (Optional)"
                        placeholder="+8801XXXXXXXXX"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.phone)}
                        errorMessage={errors.phone?.message}
                      />
                    )}
                  />
                </FormGrid>

                {!editing && (
                  <FormGrid className="gap-3">
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          className="min-w-0"
                          type="email"
                          label="Institutional Email"
                          placeholder="student@fpi.edu.bd"
                          variant="bordered"
                          size="sm"
                          isInvalid={Boolean(errors.email)}
                          errorMessage={errors.email?.message}
                        />
                      )}
                    />
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          className="min-w-0"
                          type="password"
                          label="Initial Password"
                          placeholder="Minimum 8 characters"
                          variant="bordered"
                          size="sm"
                          isInvalid={Boolean(errors.password)}
                          errorMessage={errors.password?.message}
                        />
                      )}
                    />
                  </FormGrid>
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
                        placeholder="Select academic session"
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
                    name="rollNumber"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Board Roll Number"
                        placeholder="540101"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.rollNumber)}
                        errorMessage={errors.rollNumber?.message}
                      />
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
                  <Controller
                    name="registrationNumber"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Registration Number"
                        placeholder="1502100101"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.registrationNumber)}
                        errorMessage={errors.registrationNumber?.message}
                      />
                    )}
                  />
                  <Controller
                    name="guardianName"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Guardian Name (Optional)"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.guardianName)}
                        errorMessage={errors.guardianName?.message}
                      />
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
                  <Controller
                    name="guardianPhone"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Guardian Phone (Optional)"
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  />
                  <Controller
                    name="address"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Address (Optional)"
                        variant="bordered"
                        size="sm"
                      />
                    )}
                  />
                </FormGrid>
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
                  {editing ? "Update Student" : "Create Student"}
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>

      <Modal
        isOpen={Boolean(viewing)}
        onOpenChange={(open) => !open && setViewing(null)}
        size="md"
        placement="center"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="border-b border-slate-100">
                <div>
                  <p className="font-heading text-lg font-semibold text-slate-900">
                    {viewing?.user?.fullName}
                  </p>
                  <p className="text-xs font-medium text-[#2563EB]">
                    {viewing?.studentId}
                  </p>
                </div>
              </ModalHeader>
              <ModalBody className="space-y-3 py-5 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="font-medium break-all text-slate-900">
                      {viewing?.user?.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="font-medium text-slate-900">
                      {viewing?.user?.phone || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Department</p>
                    <p className="font-medium text-slate-900">
                      {viewing?.department?.name} ({viewing?.department?.code})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Session &amp; Semester</p>
                    <p className="font-medium text-slate-900">
                      {viewing?.academicSession?.name} • Sem {viewing?.semester}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Roll Number</p>
                    <p className="font-medium text-slate-900">
                      {viewing?.rollNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Registration No.</p>
                    <p className="font-medium text-slate-900">
                      {viewing?.registrationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Guardian</p>
                    <p className="font-medium text-slate-900">
                      {viewing?.guardianName || "—"}{" "}
                      {viewing?.guardianPhone ? `(${viewing.guardianPhone})` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Enrolled</p>
                    <p className="font-medium text-slate-900">
                      {formatDateShort(viewing?.createdAt)}
                    </p>
                  </div>
                </div>
                {viewing?.address && (
                  <div>
                    <p className="text-xs text-slate-500">Address</p>
                    <p className="break-words text-slate-800">
                      {viewing.address}
                    </p>
                  </div>
                )}
              </ModalBody>
              <ModalFooter className="border-t border-slate-100">
                <Button variant="flat" onPress={onClose}>
                  Close
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={
          statusTarget?.isActive ? "Deactivate Student" : "Activate Student"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.user?.fullName}" immediately revokes login access while preserving attendance and result history.`
            : `Reactivate "${statusTarget?.user?.fullName}" so they can sign in again.`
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