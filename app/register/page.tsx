import { Suspense } from "react";
import { RegisterForm } from "@/components/auth-form";

export default function RegisterPage() {
    return <section
        className="pm-shell grid min-h-[72vh] place-items-center py-14"
    >
        <Suspense
            fallback={
                <div
                    className="h-140 w-full max-w-md animate-pulse rounded-2xl bg-[#e9ede5]"
                />
            }
        >
            <RegisterForm />
        </Suspense>
    </section>
}
