"use client";

import { Button, Card, CardBody } from "@heroui/react";
import { ArrowLeft, ShieldOff } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function InactiveAccountPage() {
  const { inactiveReason } = useAuth();

  return (
    <main className="bg-nexus-hero flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md border border-slate-200/90 bg-white shadow-sm">
        <CardBody className="items-center space-y-5 px-6 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <ShieldOff className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase">
              Account Deactivated
            </p>
            <h1 className="font-heading text-xl font-bold text-slate-900">
              Account Access Paused
            </h1>
            <p className="text-sm text-slate-600">
              {inactiveReason ??
                "Your FPI NEXUS account or academic profile has been deactivated. Please contact Feni Government Polytechnic Institute Administration to restore access."}
            </p>
          </div>
          <Button
            as={Link}
            href="/login"
            color="primary"
            variant="flat"
            startContent={<ArrowLeft className="h-4 w-4" />}
          >
            Back to Sign In
          </Button>
        </CardBody>
      </Card>
    </main>
  );
}
