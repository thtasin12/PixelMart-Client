import { ProtectedPage } from "@/components/protected-page";
import { ProfileEditor } from "@/components/profile-editor";

export default function Page() {
    return <ProtectedPage
        roles={["seller"]}
    >
        <ProfileEditor />
    </ProtectedPage>
}
