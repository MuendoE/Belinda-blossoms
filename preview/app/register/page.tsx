import type { Metadata } from "next";
import { NotInPreview } from "../../components/Notices";

export const metadata: Metadata = { title: "Create an account" };

export default function PreviewRegister() {
  return <NotInPreview title="Accounts aren't in the preview" body="This preview is browse-only, so there are no accounts to create." />;
}
