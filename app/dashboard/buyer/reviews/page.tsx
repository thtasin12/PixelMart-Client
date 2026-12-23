import { ProtectedPage } from "@/components/protected-page";
import { BuyerReviewManager } from "@/components/review-managers";

export default function Page() {
    return <ProtectedPage
        roles={["buyer"]}
    >
        <BuyerReviewManager />
    </ProtectedPage>
}
