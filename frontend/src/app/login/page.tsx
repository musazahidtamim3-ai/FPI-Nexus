"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Spinner } from "@heroui/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { getDashboardPathForUser, useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { notify } from "@/lib/toast";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid institutional email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (!user.isActive) {
        router.replace("/inactive");
        return;
      }
      router.replace(getDashboardPathForUser(user));
    }
  }, [isAuthenticated, isLoading, router, user]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const authenticatedUser = await login(values.email, values.password);
      notify.success(
        "Welcome back",
        `Signed in to ${authenticatedUser.role.toUpperCase()} portal`
      );
      router.replace(getDashboardPathForUser(authenticatedUser));
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 403) {
          router.replace("/inactive");
          return;
        }
        setServerError(error.message);
      } else {
        setServerError("Unable to sign in. Please try again.");
      }
    }
  };

  if (isLoading || (isAuthenticated && user)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-100 text-slate-700">
        <Spinner color="primary" size="lg" />
        <p className="text-sm font-medium">Restoring your session...</p>
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-200 px-4 py-8 selection:bg-blue-600 selection:text-white">
      {/* Full-Screen Softly Blurred Campus Background Image */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 scale-105 bg-cover bg-center bg-no-repeat blur-[4px]"
        style={{
          backgroundImage: `url("/fpi-2.jpeg")`,
        }}
      />

      {/* Top-Left Crystal Glass Back Pill */}
      <Link
        href="/"
        className="absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-4 py-2 text-xs font-semibold text-slate-800 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-all hover:scale-[1.02] hover:bg-white"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#2563EB]" />
        <span>Back to Home</span>
      </Link>

      {/* Wider Luminous Crystal Frosted Glass Card */}
      <section className="relative z-10 w-full max-w-[480px] rounded-[30px] border border-white/85 bg-white/75 px-7 pt-8 pb-6 text-slate-900 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.32),inset_0_1px_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:px-9">
        

        {/* Header */}
        <div className="flex flex-col items-center text-center">

          <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
            FPI NEXUS
          </h1>

          <p className="mt-1 text-xs font-medium text-slate-600">
            Sign in with your institutional credentials
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-10 space-y-9"
          noValidate
        >
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/95 px-3.5 py-2.5 text-xs font-medium text-red-700 shadow-2xs"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{serverError}</span>
            </div>
          )}

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="email"
                label="Institutional Email"
                labelPlacement="outside"
                placeholder="name@fpi.edu.bd"
                variant="bordered"
                size="md"
                autoComplete="email"
                isInvalid={Boolean(errors.email)}
                errorMessage={errors.email?.message}
                classNames={{
                  label: "text-xs font-semibold text-slate-800 pb-1",
                  inputWrapper:
                    "h-11 rounded-xl border-white/90 bg-white/85 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] hover:border-blue-400 hover:bg-white focus-within:!border-[#2563EB] focus-within:bg-white transition-all",
                  input:
                    "text-sm font-medium text-slate-900 placeholder:text-slate-400",
                  errorMessage: "text-red-600 text-[11px] font-medium",
                }}
                startContent={
                  <Mail className="mr-1 h-4 w-4 text-slate-400" />
                }
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type={showPassword ? "text" : "password"}
                label="Password"
                labelPlacement="outside"
                placeholder="••••••••••••"
                variant="bordered"
                size="md"
                autoComplete="current-password"
                isInvalid={Boolean(errors.password)}
                errorMessage={errors.password?.message}
                classNames={{
                  label: "text-xs font-semibold text-slate-800 pb-1",
                  inputWrapper:
                    "h-11 rounded-xl border-white/90 bg-white/85 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] hover:border-blue-400 hover:bg-white focus-within:!border-[#2563EB] focus-within:bg-white transition-all",
                  input:
                    "text-sm font-medium text-slate-900 placeholder:text-slate-400",
                  errorMessage: "text-red-600 text-[11px] font-medium",
                }}
                startContent={
                  <Lock className="mr-1 h-4 w-4 text-slate-400" />
                }
                endContent={
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />
            )}
          />

          <div className="pt-2">
            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isSubmitting}
              endContent={!isSubmitting && <ArrowRight className="h-4 w-4" />}
              className="h-11 rounded-xl bg-gradient-to-r from-[#2563EB] via-blue-600 to-indigo-600 text-sm font-semibold tracking-wide text-white shadow-[0_12px_28px_-6px_rgba(37,99,235,0.55)] transition-all hover:brightness-105 hover:shadow-[0_16px_32px_-6px_rgba(37,99,235,0.65)] active:scale-[0.99]"
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </Button>
          </div>
        </form>

        {/* Bottom Caption */}
        <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-slate-900/10 pt-4 text-[11px] font-medium text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
          <span>Provisioned by FPI Administration • Auto-Role Routing</span>
        </div>
      </section>
    </main>
  );
}