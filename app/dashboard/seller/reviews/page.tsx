import { ProtectedPage } from "@/components/protected-page";
import { SellerReviewManager } from "@/components/review-managers";

export default function Page() {
    return <ProtectedPage
        roles={["seller"]}
    >
        <SellerReviewManager />
    </ProtectedPage>
}
