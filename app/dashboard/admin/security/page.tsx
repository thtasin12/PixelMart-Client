import { ProtectedPage } from "@/components/protected-page";
import { AdminSecurity } from "@/components/admin-security";

export default function Page() {
  return (
    <ProtectedPage roles={["admin"]}>
      <AdminSecurity />
    </ProtectedPage>
  );
}
