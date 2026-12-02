import { logout } from "@/app/actions/auth";
import { AccountTabs } from "@/components/AccountTabs";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { firstName } from "@/lib/format";
import { tierFor } from "@/lib/personalise";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  const orderCount = await prisma.order.count({ where: { userId: user.id, status: { not: "pending" } } });
  const { tier } = tierFor(orderCount);

  return (
    <div className="container-page pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">{tier.name} member</p>
          <h1 className="text-[2.2rem] sm:text-[2.8rem]">Hi, {firstName(user.name)}</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="btn btn-ghost min-h-10 py-2 text-sm">Sign out</button>
        </form>
      </div>
      <AccountTabs />
      <div className="mt-8">{children}</div>
    </div>
  );
}
