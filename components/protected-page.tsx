"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/auth-redirect";

export function ProtectedPage({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: string[];
}) {
  const { user, isPending, isRefetching, refetch } = useAuth();
  const router = useRouter();

  const rolesKey = roles ? roles.join(",") : "";
  const allowedRoles = rolesKey ? rolesKey.split(",") : [];
  const hasRoleAccess = Boolean(
    user &&
      (!allowedRoles.length ||
        allowedRoles.includes(normalizeRole(user.role))),
  );

  useEffect(() => {
    if (isPending || isRefetching || hasRoleAccess) {
      return;
    }

    let cancelled = false;
    const expectedRoles = rolesKey ? rolesKey.split(",") : [];

    async function verifyFreshSession() {
      const loginUrl = `/login?next=${encodeURIComponent(
        window.location.pathname + window.location.search,
      )}`;

      try {
        const result = await authClient.getSession({
          query: { disableCookieCache: true },
          fetchOptions: { cache: "no-store" },
        });

        if (cancelled) {
          return;
        }

        const freshUser = result.data?.user as
          | { id?: string; role?: string }
          | undefined;

        if (!freshUser) {
          router.replace(loginUrl);
          return;
        }

        const freshRole = normalizeRole(freshUser.role);
        const freshAllowed =
          !expectedRoles.length || expectedRoles.includes(freshRole);

        if (freshAllowed) {
          await refetch({ query: { disableCookieCache: true } });
          return;
        }

        router.replace("/unauthorized");
      } catch {
        if (!cancelled) {
          router.replace(loginUrl);
        }
      }
    }

    void verifyFreshSession();

    return () => {
      cancelled = true;
    };
  }, [isPending, isRefetching, hasRoleAccess, rolesKey, refetch, router]);

  if (isPending || isRefetching || !hasRoleAccess) {
    return (
      <div className="pm-shell min-h-[55vh] py-16">
        <div className="h-56 animate-pulse rounded-2xl bg-[#e9ede5]" />
      </div>
    );
  }

  return <>{children}</>;
}
