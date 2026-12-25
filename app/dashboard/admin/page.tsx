import { ProtectedPage } from "@/components/protected-page";
import { DashboardOverview } from "@/components/dashboard-data";
import { AdminPasswordBootstrap } from "@/components/admin-password-bootstrap";

export default function Page() {
    return <ProtectedPage
        roles={["admin"]}
    >
        <DashboardOverview
            role="admin"
        />
        <AdminPasswordBootstrap />
    </ProtectedPage>
}
