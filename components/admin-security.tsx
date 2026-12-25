"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Laptop,
  LoaderCircle,
  LogOut,
  RotateCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import { AdminPasswordBootstrap } from "@/components/admin-password-bootstrap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProviderRecord = {
  id: string;
  providerId: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type SessionRecord = {
  id: string;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
};

type SecurityPayload = {
  authMethods: {
    hasGoogle: boolean;
    hasPassword: boolean;
    providers: ProviderRecord[];
  };
  sessions: SessionRecord[];
  sessionsRequireFreshLogin: boolean;
  otherSessionCount: number;
  bootstrapEligible: boolean;
};

const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z]).{6,128}$/;

function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function summarizeUserAgent(ua: string | null): {
  label: string;
  isMobile: boolean;
} {
  if (!ua) {
    return { label: "Unknown device", isMobile: false };
  }

  const isMobile = /mobile|android|iphone|ipad/i.test(ua);

  let browser = "Browser";
  if (/edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) browser = "Google Chrome";
  else if (/firefox\//i.test(ua)) browser = "Mozilla Firefox";
  else if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) browser = "Safari";

  let os = "";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ios/i.test(ua)) os = "iOS";
  else if (/linux/i.test(ua)) os = "Linux";

  return {
    label: os ? `${browser} on ${os}` : browser,
    isMobile,
  };
}

export function AdminSecurity() {
  const [data, setData] = useState<SecurityPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOthersOnPasswordChange, setRevokeOthersOnPasswordChange] =
    useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");

  // Session actions state
  const [sessionBusyId, setSessionBusyId] = useState("");
  const [revokingOthers, setRevokingOthers] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [sessionNotice, setSessionNotice] = useState("");

  const loadSecurity = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiFetch<{
        success: boolean;
        data: SecurityPayload;
      }>("/admin/security");
      setData(result.data);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load account security settings.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSecurity();
  }, [loadSecurity]);

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordNotice("");

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (!PASSWORD_POLICY.test(newPassword)) {
      setPasswordError(
        "New password must be 6–128 characters and include uppercase and lowercase letters.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from your current password.",
      );
      return;
    }

    setPasswordBusy(true);

    try {
      const result = await apiFetch<{ success: boolean; message: string }>(
        "/admin/security/password",
        {
          method: "POST",
          body: JSON.stringify({
            currentPassword,
            newPassword,
            revokeOtherSessions: revokeOthersOnPasswordChange,
          }),
        },
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setRevokeOthersOnPasswordChange(false);
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setPasswordNotice(result.message);

      if (revokeOthersOnPasswordChange) {
        await loadSecurity();
      }
    } catch (cause) {
      setPasswordError(
        cause instanceof Error
          ? cause.message
          : "Could not update your password.",
      );
    } finally {
      setPasswordBusy(false);
    }
  }

  async function handleRevokeSession(sessionId: string) {
    setSessionBusyId(sessionId);
    setSessionError("");
    setSessionNotice("");

    try {
      const result = await apiFetch<{ success: boolean; message: string }>(
        `/admin/security/sessions/${encodeURIComponent(sessionId)}/revoke`,
        {
          method: "POST",
        },
      );

      setSessionNotice(result.message);
      await loadSecurity();
    } catch (cause) {
      setSessionError(
        cause instanceof Error ? cause.message : "Could not revoke session.",
      );
    } finally {
      setSessionBusyId("");
    }
  }

  async function handleRevokeOtherSessions() {
    setRevokingOthers(true);
    setSessionError("");
    setSessionNotice("");

    try {
      const result = await apiFetch<{ success: boolean; message: string }>(
        "/admin/security/sessions/revoke-others",
        {
          method: "POST",
        },
      );

      setSessionNotice(result.message);
      await loadSecurity();
    } catch (cause) {
      setSessionError(
        cause instanceof Error
          ? cause.message
          : "Could not revoke other sessions.",
      );
    } finally {
      setRevokingOthers(false);
    }
  }

  const googleAccount = data?.authMethods.providers.find(
    (provider) => provider.providerId === "google",
  );
  const credentialAccount = data?.authMethods.providers.find(
    (provider) => provider.providerId === "credential",
  );

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
            Admin workspace
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
            Account security
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#788278]">
            Manage your connected sign-in methods, update your password, and
            monitor active sessions for your Administrator account.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadSecurity()}
          disabled={loading}
        >
          <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Top-level error */}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Loading skeleton */}
      {loading && !data && (
        <div className="grid gap-5" aria-label="Loading security settings">
          <div className="h-44 animate-pulse rounded-2xl border border-[#e4e9e1] bg-[#e9ede5]" />
          <div className="h-64 animate-pulse rounded-2xl border border-[#e4e9e1] bg-[#e9ede5]" />
          <div className="h-52 animate-pulse rounded-2xl border border-[#e4e9e1] bg-[#e9ede5]" />
        </div>
      )}

      {data && (
        <>
          {/* Authentication Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#52684a]" />
                Authentication methods
              </CardTitle>
              <CardDescription>
                Live connection status from your Better Auth account records.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start justify-between gap-3 rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 shrink-0 text-[#52684a]" />
                    <p className="font-semibold text-[#171a19]">Google OAuth</p>
                  </div>
                  <p className="mt-1.5 text-xs text-[#788278]">
                    {data.authMethods.hasGoogle
                      ? `Connected${
                          googleAccount?.createdAt
                            ? ` on ${formatDateTime(googleAccount.createdAt)}`
                            : ""
                        }`
                      : "Not linked to this account"}
                  </p>
                </div>

                <Badge
                  variant={data.authMethods.hasGoogle ? "default" : "outline"}
                  className="shrink-0 whitespace-nowrap"
                >
                  {data.authMethods.hasGoogle ? "Connected" : "Not connected"}
                </Badge>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 shrink-0 text-[#52684a]" />
                    <p className="font-semibold text-[#171a19]">
                      Email &amp; password
                    </p>
                  </div>
                  <p className="mt-1.5 text-xs text-[#788278]">
                    {data.authMethods.hasPassword
                      ? `Enabled${
                          credentialAccount?.updatedAt
                            ? ` · updated ${formatDateTime(
                                credentialAccount.updatedAt,
                              )}`
                            : ""
                        }`
                      : "No password credential attached yet"}
                  </p>
                </div>

                <Badge
                  variant={data.authMethods.hasPassword ? "default" : "secondary"}
                  className="shrink-0 whitespace-nowrap"
                >
                  {data.authMethods.hasPassword ? "Enabled" : "Not enabled"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Optional one-time bootstrap reuse if password is not enabled yet */}
          {data.bootstrapEligible && !data.authMethods.hasPassword && (
            <AdminPasswordBootstrap onEnabled={() => void loadSecurity()} />
          )}

          {/* Password Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#52684a]" />
                Change password
              </CardTitle>
              <CardDescription>
                Requires your current password. New passwords must be 6–128
                characters with uppercase and lowercase letters.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {data.authMethods.hasPassword ? (
                <form
                  onSubmit={handleChangePassword}
                  className="grid max-w-xl gap-4"
                >
                  <div className="grid gap-2">
                    <Label htmlFor="admin-current-password">
                      Current password
                    </Label>
                    <div className="relative">
                      <Input
                        id="admin-current-password"
                        type={showCurrent ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        maxLength={128}
                        value={currentPassword}
                        onChange={(event) =>
                          setCurrentPassword(event.target.value)
                        }
                        className="pr-11"
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent((v) => !v)}
                        aria-label={
                          showCurrent
                            ? "Hide current password"
                            : "Show current password"
                        }
                        className="absolute right-3 top-3 cursor-pointer text-[#879187]"
                      >
                        {showCurrent ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="admin-new-password">New password</Label>
                    <div className="relative">
                      <Input
                        id="admin-new-password"
                        type={showNew ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={6}
                        maxLength={128}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        className="pr-11"
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((v) => !v)}
                        aria-label={
                          showNew ? "Hide new password" : "Show new password"
                        }
                        className="absolute right-3 top-3 cursor-pointer text-[#879187]"
                      >
                        {showNew ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="admin-confirm-password">
                      Confirm new password
                    </Label>
                    <div className="relative">
                      <Input
                        id="admin-confirm-password"
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={6}
                        maxLength={128}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        className="pr-11"
                        placeholder="Re-enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={
                          showConfirm
                            ? "Hide confirmation password"
                            : "Show confirmation password"
                        }
                        className="absolute right-3 top-3 cursor-pointer text-[#879187]"
                      >
                        {showConfirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#5e695f]">
                    <input
                      type="checkbox"
                      checked={revokeOthersOnPasswordChange}
                      onChange={(event) =>
                        setRevokeOthersOnPasswordChange(event.target.checked)
                      }
                      className="h-4 w-4 cursor-pointer rounded border-[#dfe5dc]"
                    />
                    Sign out other devices after changing password
                  </label>

                  {passwordError && (
                    <p
                      role="alert"
                      className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                    >
                      {passwordError}
                    </p>
                  )}

                  {passwordNotice && (
                    <p
                      role="status"
                      className="flex items-center gap-2 rounded-xl bg-[#eef5e6] p-3 text-sm text-[#52684a]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {passwordNotice}
                    </p>
                  )}

                  <div className="pt-1">
                    <Button type="submit" disabled={passwordBusy}>
                      {passwordBusy && (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      )}
                      {passwordBusy ? "Updating password…" : "Update password"}
                    </Button>
                  </div>
                </form>
              ) : (
                <p className="rounded-xl bg-[#f5f7f2] p-4 text-sm text-[#69746a]">
                  Password login is not enabled on this account yet. Enable it
                  above (or via the Admin overview page) before changing your
                  password.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Active Sessions */}
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Active sessions</CardTitle>
                <CardDescription className="mt-1">
                  Devices currently signed in to your Administrator account.
                </CardDescription>
              </div>

              {data.otherSessionCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={revokingOthers}
                  onClick={() => void handleRevokeOtherSessions()}
                >
                  {revokingOthers ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  Revoke other sessions ({data.otherSessionCount})
                </Button>
              )}
            </CardHeader>

            <CardContent className="grid gap-3">
              {sessionError && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                  {sessionError}
                </p>
              )}

              {sessionNotice && (
                <p
                  role="status"
                  className="flex items-center gap-2 rounded-xl bg-[#eef5e6] p-3 text-sm text-[#52684a]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {sessionNotice}
                </p>
              )}

              {data.sessionsRequireFreshLogin ? (
                <p className="rounded-xl border border-[#e4e9e1] bg-[#f8faf6] p-4 text-sm leading-6 text-[#69746a]">
                  Better Auth requires a recent sign-in to list individual
                  active sessions. Sign out and back in to inspect each device.
                  {data.otherSessionCount > 0
                    ? ` You currently have ${data.otherSessionCount} other active session(s) that can still be revoked using the button above.`
                    : " No other active sessions were detected."}
                </p>
              ) : data.sessions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#dfe5dc] p-6 text-center text-sm text-[#879187]">
                  No active sessions found.
                </p>
              ) : (
                data.sessions.map((session) => {
                  const device = summarizeUserAgent(session.userAgent);
                  const DeviceIcon = device.isMobile ? Smartphone : Laptop;
                  const busy = sessionBusyId === session.id;

                  return (
                    <div
                      key={session.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#dfe5dc] bg-white text-[#52684a]">
                          <DeviceIcon className="h-4 w-4" />
                        </span>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-[#171a19]">
                              {device.label}
                            </p>
                            {session.isCurrent && (
                              <Badge
                                variant="default"
                                className="whitespace-nowrap"
                              >
                                Current session
                              </Badge>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-[#788278]">
                            {session.ipAddress
                              ? `IP ${session.ipAddress}`
                              : "IP unavailable"}{" "}
                            · Last active {formatDateTime(session.updatedAt)}
                          </p>

                          <p className="mt-0.5 text-xs text-[#879187]">
                            Created {formatDateTime(session.createdAt)} ·
                            Expires {formatDateTime(session.expiresAt)}
                          </p>
                        </div>
                      </div>

                      {!session.isCurrent && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busy || revokingOthers}
                          onClick={() => void handleRevokeSession(session.id)}
                          className="shrink-0"
                        >
                          {busy ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <LogOut className="h-4 w-4" />
                          )}
                          Revoke
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
