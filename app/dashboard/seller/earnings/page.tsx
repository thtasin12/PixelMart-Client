import { ProtectedPage } from "@/components/protected-page";
import { SellerEarningsManager } from "@/components/seller-workspace";

export default function Page() {
    return <ProtectedPage
        roles={["seller"]}
    >
        <SellerEarningsManager />
    </ProtectedPage>
}
