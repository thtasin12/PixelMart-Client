"use client";
import { authClient } from "@/lib/auth-client";
export type PixelMartClientUser = { id: string; name: string; email: string; image?: string | null; role?: "admin" | "seller" | "buyer"; };
export function useAuth() {
  const session = authClient.useSession();
  return {
    user: session.data?.user as PixelMartClientUser | undefined,
    isPending: session.isPending,
    isRefetching: session.isRefetching,
    error: session.error,
    refetch: session.refetch,
  };
}
