import { ProtectedPage } from "@/components/protected-page";
import { BuyerPurchases } from "@/components/buyer-purchases";

export default function Page() {
    return <ProtectedPage
        roles={["buyer"]}
    >
        <BuyerPurchases />
    </ProtectedPage>
}
