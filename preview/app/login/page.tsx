import type { Metadata } from "next";
import { NotInPreview } from "../../components/Notices";

export const metadata: Metadata = { title: "Sign in" };

export default function PreviewLogin() {
  return <NotInPreview title="Sign-in isn't in the preview" body="This preview is browse-only, so there are no accounts to sign in to." />;
}
