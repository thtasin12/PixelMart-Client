"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { apiFetch } from "@/lib/api";

export const SELLER_APPLICATION_UPDATED_EVENT =
  "pixelmart:seller-application-updated";

type ApplicationStatus = "pending" | "approved" | "rejected" | null;

type CacheEntry = {
  userId: string;
  status: ApplicationStatus;
  fetchedAt: number;
};

const CACHE_TTL_MS = 30_000;
let cachedEntry: CacheEntry | null = null;
let inFlight: { userId: string; promise: Promise<ApplicationStatus> } | null =
  null;

export function notifySellerApplicationUpdated(
  status?: ApplicationStatus,
  userId?: string,
) {
  if (userId && status !== undefined) {
    cachedEntry = { userId, status, fetchedAt: Date.now() };
  } else {
    cachedEntry = null;
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SELLER_APPLICATION_UPDATED_EVENT));
  }
}

async function fetchApplicationStatus(
  userId: string,
): Promise<ApplicationStatus> {
  if (
    cachedEntry &&
    cachedEntry.userId === userId &&
    Date.now() - cachedEntry.fetchedAt < CACHE_TTL_MS
  ) {
    return cachedEntry.status;
  }

  if (inFlight && inFlight.userId === userId) {
    return inFlight.promise;
  }

  const promise = apiFetch<{
    data: { status?: "pending" | "approved" | "rejected" } | null;
  }>("/sellers/applications/me")
    .then((res) => {
      const status = res.data?.status ?? null;
      cachedEntry = { userId, status, fetchedAt: Date.now() };
      return status;
    })
    .catch(() => null)
    .finally(() => {
      if (inFlight?.promise === promise) {
        inFlight = null;
      }
    });

  inFlight = { userId, promise };
  return promise;
}

export function SellerNavLink({
  className,
  suffix = "",
}: {
  className?: string;
  suffix?: string;
}) {
  const { user, isPending, isRefetching } = useAuth();
  const [statusByUser, setStatusByUser] = useState<{
    userId: string;
    status: ApplicationStatus;
  } | null>(null);

  const buyerUserId = user?.role === "buyer" ? user.id : null;

  useEffect(() => {
    if (!buyerUserId) {
      return;
    }

    let active = true;

    const loadStatus = () => {
      void fetchApplicationStatus(buyerUserId).then((status) => {
        if (active) {
          setStatusByUser({ userId: buyerUserId, status });
        }
      });
    };

    loadStatus();
    window.addEventListener(SELLER_APPLICATION_UPDATED_EVENT, loadStatus);

    return () => {
      active = false;
      window.removeEventListener(SELLER_APPLICATION_UPDATED_EVENT, loadStatus);
    };
  }, [buyerUserId]);

  if (isPending || isRefetching) {
    return null;
  }

  if (user?.role === "admin") {
    return null;
  }

  if (user?.role === "seller") {
    return (
      <Link href="/dashboard/seller" className={className}>
        Seller Dashboard{suffix}
      </Link>
    );
  }

  const applicationStatus =
    buyerUserId && statusByUser?.userId === buyerUserId
      ? statusByUser.status
      : null;

  if (applicationStatus === "pending") {
    return (
      <Link href="/become-a-seller" className={className}>
        Application Under Review{suffix}
      </Link>
    );
  }

  if (applicationStatus === "approved") {
    return (
      <Link href="/become-a-seller" className={className}>
        Application Approved{suffix}
      </Link>
    );
  }

  return (
    <Link href="/become-a-seller" className={className}>
      Become a seller{suffix}
    </Link>
  );
}
