"use client";

import { Button, Card, CardBody } from "@heroui/react";
import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { getDashboardPathForUser, useAuth } from "@/context/AuthContext";

export default function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const returnHref = user ? getDashboardPathForUser(user) : "/login";

  return (
    <main className="bg-nexus-hero flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md border border-slate-200/90 bg-white shadow-sm">
        <CardBody className="items-center space-y-5 px-6 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-red-600 uppercase">
              403 Unauthorized
            </p>
            <h1 className="font-heading text-xl font-bold text-slate-900">
              Access Restricted
            </h1>
            <p className="text-sm text-slate-600">
              Your current account role does not have permission to open this portal.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              as={Link}
              href={returnHref}
              color="primary"
              variant="flat"
              startContent={<ArrowLeft className="h-4 w-4" />}
            >
              {user ? "Return to My Dashboard" : "Go to Login"}
            </Button>
            {user && (
              <Button
                color="danger"
                variant="light"
                startContent={<LogOut className="h-4 w-4" />}
                onPress={() => void logout()}
              >
                Sign Out
              </Button>
            )}
          </div>
        </CardBody>
      </Card>
    </main>
  );
}
