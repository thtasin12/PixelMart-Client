import { ProtectedPage } from "@/components/protected-page";
import { DashboardOverview } from "@/components/dashboard-data";

export default function Page() {
    return <ProtectedPage
        roles={["buyer"]}
    >
        <DashboardOverview
            role="buyer"
        />
    </ProtectedPage>
}
