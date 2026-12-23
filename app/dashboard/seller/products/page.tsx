import { ProtectedPage } from "@/components/protected-page";
import { SellerProductManager } from "@/components/seller-workspace";

export default function Page() {
    return <ProtectedPage
        roles={["seller"]}
    >
        <SellerProductManager />
    </ProtectedPage>
}
