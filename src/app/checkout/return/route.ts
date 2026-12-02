// PayFast's return_url. The buyer lands here after paying on PayFast's page.
// Empties the cart (kept until now in case they cancelled) and shows the order.
// The order itself is marked paid by the ITN, not by this redirect.

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { writeCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { appUrl } from "@/lib/notify";

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref") ?? "";
  const order = /^BB-[A-Z0-9]{6}$/.test(ref)
    ? await prisma.order.findUnique({ where: { reference: ref }, select: { reference: true } })
    : null;
  if (!order) return NextResponse.redirect(appUrl("/"));

  await writeCart({ lines: [] });
  return NextResponse.redirect(appUrl(`/orders/${order.reference}`), 303);
}
