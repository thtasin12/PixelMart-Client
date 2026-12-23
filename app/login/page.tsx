import { Suspense } from "react";
import { LoginForm } from "@/components/auth-form";

function LoginContent() {
    return <LoginForm />
}
export default function LoginPage() {
    return <section
        className="pm-shell grid min-h-[72vh] place-items-center py-14"
    >
        <Suspense
            fallback={
                <div
                    className="h-120 w-full max-w-md animate-pulse rounded-2xl bg-[#e9ede5]"
                />
            }
        >
            <LoginContent />
        </Suspense>
    </section>
}
