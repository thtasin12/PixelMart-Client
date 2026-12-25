import { ProtectedPage } from "@/components/protected-page";
import { SellerProfile } from "@/components/seller-profile";

export default function Page() {
  return (
    <ProtectedPage roles={["seller"]}>
      <SellerProfile />
    </ProtectedPage>
  );
}
