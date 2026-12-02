import type { Metadata } from "next";
import { NotInPreview } from "../../components/Notices";

export const metadata: Metadata = { title: "Your account" };

export default function PreviewAccount() {
  return (
    <NotInPreview
      title="Accounts aren't in the preview"
      body="In the full shop, members get tier discounts, a taste profile learned from their orders, saved recipients, date reminders and their choice links. This preview is browse-only, so there's nothing to sign in to."
    />
  );
}
