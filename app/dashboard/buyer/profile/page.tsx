import { ProtectedPage } from "@/components/protected-page";
import { BuyerProfile } from "@/components/buyer-profile";

export default function Page() {
  return <ProtectedPage
        roles={["buyer"]}
    >
        <BuyerProfile />
    </ProtectedPage>
}
