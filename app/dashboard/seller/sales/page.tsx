import { ProtectedPage } from "@/components/protected-page";
import { SellerSalesManager } from "@/components/seller-workspace";

export default function Page() {
    return <ProtectedPage
        roles={["seller"]}
    >
        <SellerSalesManager />
    </ProtectedPage>
}
