"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function AuthNav({ mobile = false }: { mobile?: boolean }) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const wrapper = mobile ? "grid gap-2" : "hidden items-center gap-3 sm:flex";
  if (isPending) return <div className={`${wrapper} h-10 w-36 animate-pulse rounded-xl bg-[#e9ede5]`} />;
  if (!user) return <div className={wrapper}>
    <Link href="/login" className={mobile ? "rounded-lg px-3 py-2.5 text-sm font-semibold text-[#59635b]" : "px-3 py-2 text-[13px] font-semibold text-[#59635b] hover:text-[#171a19]"}>Log in</Link>
    <Button
      asChild
      className={`get-started-button ${mobile ? "w-full" : ""}`}
    >
      <Link
        href="/register"
        className="get-started-button__link"
      >
        Get started ↗
      </Link>
    </Button>
  </div>;
  const role = (user.role ?? "buyer") as "admin" | "seller" | "buyer";
  return <div className={mobile ? "grid gap-2" : wrapper}>
    <Button
      variant="outline"
      asChild className={mobile ? "w-full" : undefined}
    >
      <Link
        href={`/dashboard/${role}`}
      >
        Dashboard
      </Link>
    </Button>
    <Button
      variant="ghost"
      className={mobile ? "w-full justify-start" : undefined}
      onClick={async () => {
        await authClient.signOut()
        router.replace("/")
        router.refresh()
      }
      }
    >
      Log out
    </Button>
  </div>
}
