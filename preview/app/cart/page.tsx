import type { Metadata } from "next";
import { NotInPreview } from "../../components/Notices";

export const metadata: Metadata = { title: "Your cart" };

export default function PreviewCart() {
  return (
    <NotInPreview
      title="The cart isn't in the preview"
      body="Ordering is switched off here. In the full shop you add flowers and extras to a cart, choose a delivery option and pay securely on PayFast."
    />
  );
}
