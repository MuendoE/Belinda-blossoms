import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { saNow } from "@/lib/delivery";
import { PrintButton } from "../../../_components/Buttons";
import { Docket, PrintStyles } from "../../../_components/Docket";
import { OrderCard } from "../../../_components/OrderCard";
import { orderInclude } from "../../../_lib/orders";

export async function generateMetadata({ params }: { params: Promise<{ reference: string }> }): Promise<Metadata> {
  const { reference } = await params;
  return { title: `Docket ${reference}` };
}

export default async function DocketPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  await requireAdmin(`/admin/orders/${reference}/docket`);
  const order = await prisma.order.findUnique({ where: { reference }, include: orderInclude });
  if (!order) notFound();

  return (
    <div>
      <PrintStyles />
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <Link href={`/admin#${order.reference}`} className="btn btn-ghost">Back to orders</Link>
        <PrintButton label="Print card and docket" />
        <p className="text-sm text-muted">Prints on one A4 sheet: the card on top, the docket below.</p>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <Docket order={order} />
        <aside className="print:hidden" aria-label="Order status">
          <OrderCard order={order} today={saNow().date} showDate />
        </aside>
      </div>
    </div>
  );
}
