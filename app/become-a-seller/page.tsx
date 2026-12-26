"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ProtectedPage } from "@/components/protected-page";
import { notifySellerApplicationUpdated } from "@/components/seller-nav-link";
import { useAuth } from "@/hooks/use-auth";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

type Application = {
  _id: string
  storeName: string
  storeDescription: string
  status: "pending" | "approved" | "rejected"
  rejectionReason?: string
  createdAt: string
}

function FormContent() {
  const { user } = useAuth()
  const isApprovedSeller = user?.role === "seller"

  const [storeName, setStoreName] = useState("")
  const [storeDescription, setStoreDescription] = useState("")
  const [portfolioUrl, setPortfolioUrl] = useState("")
  const [socialUrl, setSocialUrl] = useState("")

  const [application, setApplication] = useState<Application | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true

    apiFetch<{
      data: Application | null
    }>("/sellers/applications/me")
      .then((r) => {
        if (active) {
          setApplication(r.data)
        }
      })
      .catch((e) => {
        if (active) {
          setError(
            e instanceof Error
              ? e.message
              : "Could not load application status."
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()

    if (
      isApprovedSeller ||
      application?.status === "pending" ||
      application?.status === "approved"
    ) {
      return
    }

    setError("")
    setNotice("")
    setBusy(true)

    try {
      const result = await apiFetch<{ data: Application }>(
        "/sellers/applications",
        {
          method: "POST",
          body: JSON.stringify({
            storeName,
            storeDescription,
            portfolioUrl,
            socialUrl
          })
        }
      );

      setApplication(result.data);
      notifySellerApplicationUpdated(result.data.status, user?.id);
      setNotice(
        "Your application has been submitted. The Admin team will review it."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit application."
      );
    } finally {
      setBusy(false);
    }
  }

  if (isApprovedSeller) {
    return (
      <section className="pm-shell grid min-h-[65vh] place-items-center py-14">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]">
              Creator account active
            </p>

            <CardTitle className="text-3xl">
              You are already an approved Seller
            </CardTitle>

            <p className="text-sm leading-6 text-[#788278]">
              Your Seller account has been approved and is ready to use. Manage
              your products, sales, earnings, and reviews from your Seller
              Dashboard.
            </p>
          </CardHeader>

          <CardContent className="grid gap-5">
            {application && (
              <div className="rounded-2xl border border-[#e5eae1] bg-[#f8faf6] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{application.storeName}</p>
                    <p className="mt-1 text-xs text-[#879187]">
                      Submitted{" "}
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <Badge variant="default">approved</Badge>
                </div>
              </div>
            )}

            <div>
              <Button asChild>
                <Link href="/dashboard/seller">Go to Seller Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    )
  }

  const canApply = !application || application.status === "rejected";

  return (
    <section
      className="pm-shell grid min-h-[65vh] place-items-center py-14"
    >
      <Card
        className="w-full max-w-2xl"
      >
        <CardHeader>
          <p
            className="text-xs font-bold uppercase tracking-[.18em] text-[#84917f]"
          >
            Creator programme
          </p>

          <CardTitle
            className="text-3xl"
          >
            {application?.status === "pending"
              ? "Application Under Review"
              : "Become a PixelMart seller"}
          </CardTitle>

          <p
            className="text-sm leading-6 text-[#788278]"
          >
            Tell us about your creator store. Seller permissions are only
            granted after Admin approval.
          </p>
        </CardHeader>

        <CardContent
          className="grid gap-5"
        >
          {loading && (
            <div
              className="h-16 animate-pulse rounded-xl bg-[#e9ede5]"
            />
          )}

          {application && (
            <div
              className="rounded-2xl border border-[#e5eae1] bg-[#f8faf6] p-4"
            >
              <div
                className="flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p
                    className="font-semibold"
                  >
                    {
                      application.storeName
                    }
                  </p>

                  <p
                    className="mt-1 text-xs text-[#879187]"
                  >
                    Submitted{" "}
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <Badge
                  variant={
                    application.status === "approved"
                      ? "default"
                      : application.status === "rejected"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {application.status}
                </Badge>
              </div>

              {
                application.rejectionReason && (
                  <p
                    className="mt-3 text-sm text-red-700">
                    Admin feedback: {application.rejectionReason}
                  </p>
                )
              }

              {
                application.status === "pending" && (
                  <p
                    className="mt-3 text-sm text-[#788278]"
                  >
                    Application Under Review. You cannot submit another
                    application or access Seller tools until the Admin team
                    completes its review.
                  </p>
                )
              }

              {
                application.status === "approved" && (
                  <div className="mt-3 grid gap-3">
                    <p className="text-sm text-[#52684a]">
                      Your Seller application has been approved. Please log out
                      and log in again if your Seller Dashboard is not active
                      yet.
                    </p>
                    <div>
                      <Button asChild size="sm" variant="outline">
                        <Link href="/login">Log in to refresh access</Link>
                      </Button>
                    </div>
                  </div>
                )
              }
            </div>
          )}

          {
            canApply && !loading && (
              <form
                onSubmit={submit}
                className="grid gap-4"
              >
                <div
                  className="grid gap-2"
                >
                  <Label
                    htmlFor="storeName"
                  >
                    Store name
                  </Label>

                  <Input
                    id="storeName"
                    required
                    minLength={2}
                    maxLength={80}
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                  />
                </div>

                <div
                  className="grid gap-2"
                >
                  <Label
                    htmlFor="storeDescription"
                  >
                    Store description
                  </Label>

                  <Textarea
                    id="storeDescription"
                    required
                    minLength={30}
                    maxLength={1200}
                    value={storeDescription}
                    onChange={(e) => setStoreDescription(e.target.value)}
                  />
                </div>

                <div
                  className="grid gap-2"
                >
                  <Label
                    htmlFor="portfolioUrl"
                  >
                    Portfolio URL (optional)
                  </Label>

                  <Input
                    id="portfolioUrl"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                  />
                </div>

                <div
                  className="grid gap-2"
                >
                  <Label
                    htmlFor="socialUrl"
                  >
                    Social profile URL (optional)
                  </Label>

                  <Input
                    id="socialUrl"
                    type="url"
                    value={socialUrl}
                    onChange={(e) => setSocialUrl(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={busy}
                >
                  {
                    busy ? "Submitting…" : "Submit seller application"
                  }
                </Button>
              </form>
            )
          }

          {
            error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )
          }

          {
            notice && (
              <p
                role="status"
                className="rounded-xl bg-[#eef4e6] p-3 text-sm text-[#52684a]"
              >
                {notice}
              </p>
            )
          }
        </CardContent>
      </Card>
    </section>
  )
}

export default function BecomeSeller() {
  return (
    <ProtectedPage
      roles={["buyer", "seller"]}
    >
      <FormContent />
    </ProtectedPage>
  )
}