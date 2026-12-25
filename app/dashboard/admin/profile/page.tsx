import { ProtectedPage } from "@/components/protected-page";
import { AdminProfile } from "@/components/admin-profile";

export default function Page() {
  return (
    <ProtectedPage roles={["admin"]}>
      <AdminProfile />
    </ProtectedPage>
  );
}
