"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  Mail,
  Pencil,
  Phone,
  RotateCw,
  Save,
  Store,
  UserRound,
  X,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";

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
import { Textarea } from "@/components/ui/textarea";

type SellerProfileData = {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  storeName?: string;
  role: string;
  accountStatus: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type SellerProfileResponse = {
  success: boolean;
  message?: string;
  data: SellerProfileData;
};

type ProfileDraft = {
  name: string;
  storeName: string;
  image: string;
  phone: string;
  bio: string;
};

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toDraft(profile: SellerProfileData): ProfileDraft {
  return {
    name: profile.name,
    storeName: profile.storeName ?? "",
    image: profile.image,
    phone: profile.phone,
    bio: profile.bio,
  };
}

function formatStatusLabel(status: string): string {
  if (status === "active") return "Active";
  if (status === "blocked") return "Blocked";
  if (!status) return "Inactive";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function SellerProfile() {
  const { refetch } = useAuth();

  const [profile, setProfile] = useState<SellerProfileData | null>(null);
  const [draft, setDraft] = useState<ProfileDraft>({
    name: "",
    storeName: "",
    image: "",
    phone: "",
    bio: "",
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiFetch<SellerProfileResponse>("/profile/me");
      setProfile(result.data);
      setDraft(toDraft(result.data));
      setAvatarFailed(false);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load your seller profile.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  function startEditing() {
    if (!profile) return;
    setDraft(toDraft(profile));
    setAvatarFailed(false);
    setError("");
    setNotice("");
    setEditing(true);
  }

  function cancelEditing() {
    if (profile) {
      setDraft(toDraft(profile));
    }
    setAvatarFailed(false);
    setError("");
    setEditing(false);
  }

  function updateDraft<K extends keyof ProfileDraft>(
    key: K,
    value: ProfileDraft[K],
  ) {
    if (key === "image") {
      setAvatarFailed(false);
    }
    setDraft((current) => ({ ...current, [key]: value }));
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    const trimmedName = draft.name.trim();
    const trimmedStoreName = draft.storeName.trim();
    const trimmedImage = draft.image.trim();
    const trimmedPhone = draft.phone.trim();
    const trimmedBio = draft.bio.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError("Full name must be between 2 and 80 characters.");
      return;
    }

    const hadStoreName = Boolean(profile.storeName?.trim());
    if (
      (trimmedStoreName && (trimmedStoreName.length < 2 || trimmedStoreName.length > 80)) ||
      (!trimmedStoreName && hadStoreName)
    ) {
      setError("Store name must be between 2 and 80 characters.");
      return;
    }

    if (trimmedImage) {
      try {
        const parsed = new URL(trimmedImage);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          setError("Avatar URL must start with http:// or https://.");
          return;
        }
      } catch {
        setError("Please enter a valid avatar image URL.");
        return;
      }
    }

    if (trimmedPhone.length > 30) {
      setError("Phone number must be at most 30 characters.");
      return;
    }

    if (trimmedBio.length > 500) {
      setError("Bio must be at most 500 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload: Record<string, string> = {
        name: trimmedName,
        image: trimmedImage,
        phone: trimmedPhone,
        bio: trimmedBio,
      };

      if (trimmedStoreName) {
        payload.storeName = trimmedStoreName;
      }

      const result = await apiFetch<SellerProfileResponse>("/profile/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      setProfile(result.data);
      setDraft(toDraft(result.data));
      setAvatarFailed(false);
      setEditing(false);
      setNotice(result.message ?? "Your seller profile has been updated.");
      await refetch();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not save your profile changes.",
      );
    } finally {
      setSaving(false);
    }
  }

  const displayedImage = editing ? draft.image.trim() : profile?.image ?? "";
  const isActive = profile?.accountStatus === "active";
  const statusLabel = formatStatusLabel(profile?.accountStatus ?? "");
  const storeName = profile?.storeName?.trim() ?? "";

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
            Seller workspace
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tighter">
            My Profile
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#788278]">
            View and update your seller profile and storefront identity. Your
            role, account status, and email address are protected by the server.
          </p>
        </div>

        {profile && !editing && (
          <Button variant="outline" onClick={startEditing}>
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>

          {!profile && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => void loadProfile()}
            >
              <RotateCw className="h-4 w-4" />
              Retry
            </Button>
          )}
        </div>
      )}

      {notice && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl bg-[#eef5e6] p-3 text-sm text-[#52684a]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </p>
      )}

      {/* Loading skeleton */}
      {loading && !profile && (
        <div className="grid gap-5" aria-label="Loading seller profile">
          <div className="h-36 animate-pulse rounded-2xl border border-[#e4e9e1] bg-[#e9ede5]" />
          <div className="h-80 animate-pulse rounded-2xl border border-[#e4e9e1] bg-[#e9ede5]" />
        </div>
      )}

      {profile && (
        <>
          {/* Profile Overview */}
          <Card>
            <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#dfe5dc] bg-[#eef4e6] text-xl font-bold text-[#4f6840]">
                {displayedImage && !avatarFailed ? (
                  <img
                    src={displayedImage}
                    alt={profile.name || "Seller avatar"}
                    className="h-full w-full object-cover"
                    onError={() => setAvatarFailed(true)}
                  />
                ) : profile.name ? (
                  getInitials(profile.name)
                ) : (
                  <UserRound className="h-8 w-8" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="truncate text-xl font-semibold tracking-tight text-[#171a19]">
                    {profile.name || "Seller"}
                  </h2>

                  <Badge variant="default" className="whitespace-nowrap">
                    <Store className="mr-1 h-3 w-3" />
                    Seller
                  </Badge>

                  <Badge
                    variant={isActive ? "secondary" : "destructive"}
                    className="whitespace-nowrap"
                  >
                    {statusLabel}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#69746a]">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Store className="h-4 w-4 shrink-0 text-[#84917f]" />
                    <span className="truncate">
                      {storeName || "No store name set"}
                    </span>
                  </span>

                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#84917f]" />
                    <span className="truncate">{profile.email}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#84917f]" />
                    {profile.phone || "No phone number added"}
                  </span>
                </div>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5e695f]">
                  {profile.bio || "No short bio added yet."}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[#879187]">
                  <span>Joined: {formatDate(profile.createdAt)}</span>
                  <span>Last updated: {formatDate(profile.updatedAt)}</span>
                  {isActive && profile.id && (
                    <Link
                      href={`/creators/${encodeURIComponent(profile.id)}`}
                      className="inline-flex items-center gap-1 font-medium text-[#4f6840] hover:underline"
                    >
                      View public storefront
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seller Information */}
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Seller information</CardTitle>
                <CardDescription className="mt-1">
                  {editing
                    ? "Update your details below and click Save Changes."
                    : "Your current seller profile and storefront details."}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              {editing ? (
                <form onSubmit={saveProfile} className="grid gap-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="seller-profile-name">Full name</Label>
                      <Input
                        id="seller-profile-name"
                        value={draft.name}
                        onChange={(event) =>
                          updateDraft("name", event.target.value)
                        }
                        minLength={2}
                        maxLength={80}
                        required
                        autoComplete="name"
                        placeholder="Your full name"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="seller-profile-email">
                        Email address (read-only)
                      </Label>
                      <Input
                        id="seller-profile-email"
                        type="email"
                        value={profile.email}
                        disabled
                        className="bg-[#f5f7f2] text-[#788278]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="seller-profile-store-name">
                        Store name
                      </Label>
                      <Input
                        id="seller-profile-store-name"
                        value={draft.storeName}
                        onChange={(event) =>
                          updateDraft("storeName", event.target.value)
                        }
                        minLength={2}
                        maxLength={80}
                        required={Boolean(storeName)}
                        placeholder="Your storefront name"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="seller-profile-phone">Phone number</Label>
                      <Input
                        id="seller-profile-phone"
                        type="tel"
                        value={draft.phone}
                        onChange={(event) =>
                          updateDraft("phone", event.target.value)
                        }
                        maxLength={30}
                        autoComplete="tel"
                        placeholder="+880..."
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="seller-profile-image">
                      Profile picture URL
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="seller-profile-image"
                        type="url"
                        value={draft.image}
                        onChange={(event) =>
                          updateDraft("image", event.target.value)
                        }
                        placeholder="https://example.com/avatar.jpg"
                        className="min-w-0 flex-1"
                      />

                      {draft.image && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => updateDraft("image", "")}
                          aria-label="Clear avatar URL"
                        >
                          <X className="h-4 w-4" />
                          Clear
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-[#879187]">
                      Direct file upload is not enabled for avatars; the
                      existing local storage endpoint is reserved for private
                      seller product downloads.
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="seller-profile-bio">Short bio</Label>
                    <Textarea
                      id="seller-profile-bio"
                      value={draft.bio}
                      onChange={(event) =>
                        updateDraft("bio", event.target.value)
                      }
                      maxLength={500}
                      rows={4}
                      placeholder="Describe yourself and the digital products your store creates…"
                    />
                    <p className="text-right text-xs text-[#879187]">
                      {draft.bio.length}/500
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#edf0eb] pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={cancelEditing}
                      disabled={saving}
                    >
                      Cancel
                    </Button>

                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      {saving ? "Saving…" : "Save Changes"}
                    </Button>
                  </div>
                </form>
              ) : (
                <dl className="grid gap-5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Full name
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#171a19]">
                      {profile.name || "—"}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Store name
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#171a19]">
                      {storeName || "Not set"}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Email address
                    </dt>
                    <dd className="mt-1.5 break-all text-sm font-medium text-[#171a19]">
                      {profile.email || "—"}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Phone number
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#171a19]">
                      {profile.phone || "Not provided"}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Role &amp; status
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap items-center gap-2">
                      <Badge variant="default">Seller</Badge>
                      <Badge variant={isActive ? "secondary" : "destructive"}>
                        {statusLabel}
                      </Badge>
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Seller since
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-[#171a19]">
                      {formatDate(profile.createdAt)}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#edf0eb] bg-[#f8faf6] p-4 sm:col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#84917f]">
                      Short bio
                    </dt>
                    <dd className="mt-1.5 text-sm leading-6 text-[#5e695f]">
                      {profile.bio || "No short bio added yet."}
                    </dd>
                  </div>
                </dl>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
