"use client";

import { useEffect, useState } from "react";
import { KeyRound, LoaderCircle, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type BootstrapStatus = {
  configured: boolean;
  eligible: boolean;
  hasPassword: boolean;
  hasGoogle: boolean;
};

type BootstrapResponse = {
  success: boolean;
  message: string;
  data: {
    hasPassword: boolean;
    hasGoogle: boolean;
  };
};

export function AdminPasswordBootstrap({
  onEnabled,
}: {
  onEnabled?: () => void;
} = {}) {
  const [status, setStatus] = useState<BootstrapStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch<{ success: boolean; data: BootstrapStatus }>(
      "/admin/bootstrap-password/status",
    )
      .then((result) => {
        if (active) {
          setStatus(result.data);
        }
      })
      .catch(() => {
        if (active) {
          setStatus(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (!status || !status.eligible) {
    return null;
  }

  const disabled = busy || !status.configured || status.hasPassword;

  async function enablePasswordLogin() {
    if (disabled) {
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await apiFetch<BootstrapResponse>(
        "/admin/bootstrap-password",
        {
          method: "POST",
        },
      );

      setStatus((current) =>
        current
          ? {
              ...current,
              hasPassword: result.data.hasPassword,
              hasGoogle: result.data.hasGoogle,
            }
          : current,
      );

      setNotice(result.message);
      onEnabled?.();
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not enable email and password login.";

      setError(message);

      if (message.toLowerCase().includes("already enabled")) {
        setStatus((current) =>
          current ? { ...current, hasPassword: true } : current,
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-6">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4 text-[#52684a]" />
            Admin sign-in methods
          </CardTitle>

          <CardDescription className="mt-1">
            Attach email &amp; password authentication to this existing Admin
            account using the server-configured credentials. Google login stays
            active.
          </CardDescription>
        </div>

        <Badge variant={status.hasPassword ? "default" : "secondary"} className="w-fit whitespace-nowrap">
          {status.hasPassword ? "Password enabled" : "One-time setup"}
        </Badge>
      </CardHeader>

      <CardContent className="grid gap-3">
        {!status.configured && !status.hasPassword && (
          <p className="rounded-xl bg-[#f5f7f2] p-3 text-sm text-[#69746a]">
            Password setup is currently unavailable because{" "}
            <code className="font-mono text-xs">ADMIN_EMAIL</code> or{" "}
            <code className="font-mono text-xs">ADMIN_PASSWORD</code> is not
            configured on the server.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl bg-[#eef5e6] p-3 text-sm text-[#52684a]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {notice}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant={status.hasPassword ? "outline" : "default"}
            disabled={disabled}
            onClick={() => void enablePasswordLogin()}
          >
            {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {status.hasPassword
              ? "Email & Password Login Enabled"
              : busy
                ? "Enabling…"
                : "Enable Email & Password Login"}
          </Button>

          {status.hasGoogle && (
            <span className="text-xs text-[#788278]">
              Google login is linked and preserved.
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
