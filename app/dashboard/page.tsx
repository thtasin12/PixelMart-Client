"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { dashboardPathForRole } from "@/lib/auth-redirect";

export default function DashboardRedirect() {
    const { user, isPending, isRefetching } = useAuth()
    const router = useRouter()
    useEffect(() => {
        if (!isPending && !isRefetching) {
            if (!user) router.replace('/login')
            else router.replace(dashboardPathForRole(user.role))
        }
    }, [user, isPending, isRefetching, router])
    return <div
        className="pm-shell py-20 text-sm text-[#788278]"
    >
        Opening your dashboard…
    </div>
}
