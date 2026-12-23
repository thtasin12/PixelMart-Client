import { ProtectedPage } from "@/components/protected-page";
import { AdminManagement } from "@/components/admin-management";

export default function Page() {
    return <ProtectedPage
        roles={["admin"]}
    >
        <AdminManagement
            view="products"
        />
    </ProtectedPage>
}
