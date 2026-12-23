"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

export default function DashboardRedirect() {
    const { user, isPending } = useAuth()
    const router = useRouter()
    useEffect(() => {
        if (!isPending) {
            if (!user) router.replace('/login')
            else router.replace(`/dashboard/${user.role ?? 'buyer'}`)
        }
    }, [user, isPending, router])
    return <div
        className="pm-shell py-20 text-sm text-[#788278]"
    >
        Opening your dashboard…
    </div>
}
