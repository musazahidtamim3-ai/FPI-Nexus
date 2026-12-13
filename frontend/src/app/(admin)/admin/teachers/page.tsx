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
import { TeacherRecord } from "@/types/admin";

const createTeacherSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  phone: z.string().trim().max(30).optional(),
  department: z.string().min(1, "Department is required"),
  employeeId: z.string().trim().max(40).optional(),
  designation: z.string().trim().min(2, "Designation is required").max(80),
  qualification: z.string().trim().max(150).optional(),
  joiningDate: z.string().optional(),
});

const editTeacherSchema = createTeacherSchema
  .omit({ email: true, password: true })
  .extend({
    email: z.string().optional(),
    password: z.string().optional(),
  });

type TeacherFormValues = z.infer<typeof editTeacherSchema>;

export default function AdminTeachersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<TeacherRecord | null>(null);
  const [viewing, setViewing] = useState<TeacherRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<TeacherRecord | null>(null);

  const { data: deptData } = useQuery({
    queryKey: ["admin", "departments", "options"],
    queryFn: () => adminApi.listDepartments({ page: 1, limit: 100 }),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "teachers", page, search, deptFilter, statusFilter],
    queryFn: () =>
      adminApi.listTeachers({
        page,
        limit: 10,
        search,
        department: deptFilter,
        isActive: statusFilter,
      }),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(editing ? editTeacherSchema : createTeacherSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      phone: "",
      department: "",
      employeeId: "",
      designation: "",
      qualification: "",
      joiningDate: "",
    },
  });

  useEffect(() => {
    if (!isModalOpen) {
      setFormError(null);
    }
  }, [isModalOpen]);

  const saveMutation = useMutation({
    mutationFn: (values: TeacherFormValues) => {
      const payload: Record<string, unknown> = { ...values };
      if (!payload.employeeId) delete payload.employeeId;
      if (!payload.joiningDate) delete payload.joiningDate;
      if (editing) {
        delete payload.email;
        delete payload.password;
        return adminApi.updateTeacher(editing._id, payload);
      }
      return adminApi.createTeacher(payload);
    },
    onSuccess: () => {
      notify.success(editing ? "Teacher updated" : "Teacher account created");
      setIsModalOpen(false);
      setEditing(null);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "teachers"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => {
      const message =
        err instanceof ApiClientError ? err.message : "Failed to save teacher";
      setFormError(message);
      notify.error("Save failed", message);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.setTeacherStatus(id, isActive),
    onSuccess: (_res, vars) => {
      notify.success(
        vars.isActive ? "Teacher activated" : "Teacher deactivated"
      );
      setStatusTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "teachers"] });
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
      fullName: "",
      email: "",
      password: "",
      phone: "",
      department: activeDepartments[0]?._id ?? "",
      employeeId: "",
      designation: "Instructor",
      qualification: "",
      joiningDate: "",
    });
    setIsModalOpen(true);
  };

  const openEdit = (tch: TeacherRecord) => {
    setEditing(tch);
    setFormError(null);
    reset({
      fullName: tch.user?.fullName ?? "",
      email: tch.user?.email ?? "",
      password: "",
      phone: tch.user?.phone ?? "",
      department: tch.department?._id ?? "",
      employeeId: tch.employeeId,
      designation: tch.designation,
      qualification: tch.qualification ?? "",
      joiningDate: toDateInputValue(tch.joiningDate),
    });
    setIsModalOpen(true);
  };

  const onValidSubmit = (vals: TeacherFormValues) => {
    setFormError(null);
    saveMutation.mutate(vals);
  };

  const onInvalidSubmit = (formErrors: FieldErrors<TeacherFormValues>) => {
    const firstError = Object.values(formErrors).find(
      (item) => item && typeof item === "object" && "message" in item
    );
    const msg =
      firstError && typeof firstError.message === "string"
        ? firstError.message
        : "Please check all required fields before submitting.";
    setFormError(msg);
  };

  const columns: DataTableColumn<TeacherRecord>[] = [
    {
      key: "teacherId",
      label: "Teacher ID",
      renderCell: (item) => (
        <span className="font-heading text-xs font-semibold text-[#2563EB]">
          {item.teacherId}
        </span>
      ),
    },
    {
      key: "name",
      label: "Faculty Member",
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
      key: "department",
      label: "Department & Role",
      renderCell: (item) => (
        <div>
          <p className="text-sm text-slate-800">{item.department?.code}</p>
          <p className="text-xs text-slate-500">{item.designation}</p>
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
        title="Teachers"
        description="Onboard faculty accounts, update department designations, and manage account status."
        actions={
          <Button
            color="primary"
            startContent={<Plus className="h-4 w-4" />}
            onPress={openCreate}
          >
            Add Teacher
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search name, email, ID, designation..."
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
          setStatusFilter("");
          setPage(1);
        }}
      />

      <DataTable
        ariaLabel="Teachers table"
        columns={columns}
        data={data?.data ?? []}
        getRowKey={(item) => item._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
        emptyTitle="No teachers found"
        emptyDescription="Create teacher accounts to assign subjects and class routines."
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
                  {editing ? "Update Teacher" : "Create Teacher"}
                </h2>
                <p className="text-xs font-normal text-slate-500">
                  {editing
                    ? `Teacher ID: ${editing.teacherId}`
                    : "A unique Teacher ID (FPI-T-DEPT-XXXX) is generated automatically."}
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
                        placeholder="Mahmudul Hasan"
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
                          placeholder="teacher@fpi.edu.bd"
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
                    name="designation"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Designation"
                        placeholder="Instructor / Chief Instructor"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.designation)}
                        errorMessage={errors.designation?.message}
                      />
                    )}
                  />
                </FormGrid>

                <FormGrid className="gap-3">
                  <Controller
                    name="employeeId"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        label="Employee Code (Optional)"
                        placeholder="Auto-defaults to Teacher ID"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.employeeId)}
                        errorMessage={errors.employeeId?.message}
                      />
                    )}
                  />
                  <Controller
                    name="joiningDate"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        className="min-w-0"
                        type="date"
                        label="Joining Date (Optional)"
                        variant="bordered"
                        size="sm"
                        isInvalid={Boolean(errors.joiningDate)}
                        errorMessage={errors.joiningDate?.message}
                      />
                    )}
                  />
                </FormGrid>

                <Controller
                  name="qualification"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      className="min-w-0"
                      label="Qualification (Optional)"
                      placeholder="B.Sc. in CSE"
                      variant="bordered"
                      size="sm"
                      isInvalid={Boolean(errors.qualification)}
                      errorMessage={errors.qualification?.message}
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
                  {editing ? "Update Teacher" : "Create Teacher"}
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
                    {viewing?.teacherId}
                  </p>
                </div>
              </ModalHeader>
              <ModalBody className="grid grid-cols-2 gap-3 py-5 text-sm">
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
                  <p className="text-xs text-slate-500">Designation</p>
                  <p className="font-medium text-slate-900">
                    {viewing?.designation}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Employee ID</p>
                  <p className="font-medium text-slate-900">
                    {viewing?.employeeId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Joining Date</p>
                  <p className="font-medium text-slate-900">
                    {formatDateShort(viewing?.joiningDate)}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-500">Qualification</p>
                  <p className="font-medium text-slate-900">
                    {viewing?.qualification || "—"}
                  </p>
                </div>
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
          statusTarget?.isActive ? "Deactivate Teacher" : "Activate Teacher"
        }
        description={
          statusTarget?.isActive
            ? `Deactivating "${statusTarget?.user?.fullName}" immediately revokes login access while preserving historical records.`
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