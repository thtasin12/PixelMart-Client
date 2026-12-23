import { ProtectedPage } from "@/components/protected-page";
import { DashboardOverview } from "@/components/dashboard-data";

export default function Page() {
    return <ProtectedPage
        roles={["admin"]}
    >
        <DashboardOverview
            role="admin"
        />
    </ProtectedPage>
}
