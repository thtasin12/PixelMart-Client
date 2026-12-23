
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { UserRound, Save, LoaderCircle, RotateCw } from "lucide-react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Profile = {
  id?: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  role: string;
  accountStatus: string;
  createdAt?: string | null;
};

type ProfileResponse = {
  success: boolean;
  data: Profile;
};

export function ProfileEditor() {
  const { user, isPending: authPending } = useAuth();

  const [data, setData] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (authPending) return;

    const controller = new AbortController();

    // Use Better Auth session data as an immediate fallback.
    if (user) {
      setData((current) => current ?? {
        id: user.id,
        name: user.name ?? "",
        email: user.email ?? "",
        image: user.image ?? "",
        phone: "",
        bio: "",
        role: user.role ?? "buyer",
        accountStatus: "active",
      });
    }

    async function loadProfile() {
      setLoading(true);
      setError("");

      try {
        const result = await apiFetch<ProfileResponse>(
          "/profile/me",
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setData(result.data);
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load your profile."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => controller.abort();
  }, [
    authPending,
    user?.id,
    user?.name,
    user?.email,
    user?.image,
    user?.role,
    retry,
  ]);

  function update(key: keyof Profile, value: string) {
    setData((current) =>
      current ? { ...current, [key]: value } : current
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!data) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await apiFetch<ProfileResponse>(
        "/profile/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: data.name,
            image: data.image,
            phone: data.phone,
            bio: data.bio,
          }),
        }
      );

      setData(result.data);
      setNotice("Your profile was updated successfully.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not update your profile."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">

      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-muted-foreground">
          Account settings
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-[-.05em] text-foreground">
          Your profile
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage your personal information and public profile.
          Your role and account status are managed by PixelMart.
        </p>
      </div>

      {/* Show errors even when profile data is unavailable. */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <span>{error}</span>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setRetry((value) => value + 1)}
          >
            <RotateCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-green-600/20 bg-green-600/10 p-3 text-sm text-green-700 dark:text-green-300"
        >
          {notice}
        </div>
      )}

      <Card className="border-border bg-card text-card-foreground">

        <CardHeader>
          <CardTitle>Personal information</CardTitle>
        </CardHeader>

        <CardContent>

          {loading && !data ? (
            <div className="grid gap-4">
              <div className="h-12 animate-pulse rounded-xl bg-muted" />
              <div className="h-12 animate-pulse rounded-xl bg-muted" />
              <div className="h-24 animate-pulse rounded-xl bg-muted" />
            </div>
          ) : data ? (

            <form onSubmit={submit} className="grid gap-5">

              {/* Profile preview */}
              <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/40 p-4">

                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted">
                  {data.image ? (
                    <img
                      src={data.image}
                      alt={data.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound className="h-7 w-7 text-muted-foreground" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-semibold text-foreground">
                    {data.name || "Your name"}
                  </p>

                  <p className="truncate text-sm text-muted-foreground">
                    {data.email}
                  </p>

                  <p className="mt-1 text-xs capitalize text-muted-foreground">
                    {data.role} account
                  </p>
                </div>

              </div>

              {/* Name */}
              <div className="grid gap-2">
                <Label htmlFor="profile-name">
                  Display name
                </Label>

                <Input
                  id="profile-name"
                  value={data.name}
                  onChange={(event) =>
                    update("name", event.target.value)
                  }
                  minLength={2}
                  maxLength={80}
                  required
                  className="bg-background text-foreground"
                />
              </div>

              {/* Email */}
              <div className="grid gap-2">
                <Label htmlFor="profile-email">
                  Email address
                </Label>

                <Input
                  id="profile-email"
                  type="email"
                  value={data.email}
                  disabled
                  className="bg-muted text-muted-foreground"
                />

                <p className="text-xs text-muted-foreground">
                  Email cannot be changed from this page.
                </p>
              </div>

              {/* Image */}
              <div className="grid gap-2">
                <Label htmlFor="profile-image">
                  Profile image URL
                </Label>

                <Input
                  id="profile-image"
                  type="url"
                  value={data.image}
                  onChange={(event) =>
                    update("image", event.target.value)
                  }
                  placeholder="https://example.com/avatar.jpg"
                  className="bg-background text-foreground"
                />
              </div>

              {/* Phone */}
              <div className="grid gap-2">
                <Label htmlFor="profile-phone">
                  Phone number
                </Label>

                <Input
                  id="profile-phone"
                  value={data.phone}
                  onChange={(event) =>
                    update("phone", event.target.value)
                  }
                  maxLength={30}
                  placeholder="+880..."
                  className="bg-background text-foreground"
                />
              </div>

              {/* Bio */}
              <div className="grid gap-2">
                <Label htmlFor="profile-bio">
                  About you
                </Label>

                <Textarea
                  id="profile-bio"
                  value={data.bio}
                  onChange={(event) =>
                    update("bio", event.target.value)
                  }
                  maxLength={500}
                  placeholder="Tell the community something about yourself..."
                  className="bg-background text-foreground"
                />

                <p className="text-right text-xs text-muted-foreground">
                  {data.bio.length}/500
                </p>
              </div>

              {/* Protected account information */}
              <div className="grid gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Account role
                  </p>
                  <p className="mt-1 font-semibold capitalize text-foreground">
                    {data.role}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Account status
                  </p>
                  <p className="mt-1 font-semibold capitalize text-foreground">
                    {data.accountStatus}
                  </p>
                </div>
              </div>

              {/* Save */}
              <div className="flex justify-end">
                <Button type="submit" disabled={busy || loading}>
                  {busy ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}

                  {busy ? "Saving..." : "Save changes"}
                </Button>
              </div>

            </form>

          ) : (
            <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">
              <p className="font-semibold text-foreground">
                Profile information unavailable
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                Please retry or check your authentication session.
              </p>

              <Button
                className="mt-4"
                variant="outline"
                onClick={() => setRetry((value) => value + 1)}
              >
                Retry loading profile
              </Button>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}
