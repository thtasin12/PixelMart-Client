import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Unauthorized() {
    return <section
        className="pm-shell grid min-h-[60vh] place-items-center py-14"
    >
        <div
            className="max-w-md text-center"
        >
            <p
                className="text-xs font-bold uppercase tracking-[.2em] text-[#84917f]"
            >
                403 · Access denied
            </p>
            <h1
                className="mt-3 text-4xl font-semibold"
            >
                You cannot access this page.
            </h1>
            <p
                className="mt-4 text-sm leading-7 text-[#788278]"
            >
                Your account does not have the required role for this resource.
            </p>
            <Button
                asChild
                className="mt-6"
            >
                <Link
                    href="/"
                >
                    Return home
                </Link>
            </Button>
        </div>
    </section>
}