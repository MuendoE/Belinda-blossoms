import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { firstName } from "@/lib/format";
import { AdminTabs } from "./_components/AdminTabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Studio", template: "%s · Studio · Belinda Blossoms" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="container-page pt-8 print:max-w-none print:p-0">
      <div className="print:hidden">
        <p className="text-sm font-semibold text-muted">Studio · signed in as {firstName(user.name)}</p>
        <h1 className="text-[2.2rem] sm:text-[2.8rem]">Run the shop</h1>
        <AdminTabs />
      </div>
      <div className="mt-8 print:mt-0">{children}</div>
    </div>
  );
}
