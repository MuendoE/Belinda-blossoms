import Link from "next/link";
import { advanceOrder, revertOrder } from "@/app/actions/admin";
import { Icon } from "@/components/Icon";
import { ProductArt } from "@/components/ProductCard";
import { ADDRESS_TYPES } from "@/lib/catalog";
import { prettyDate } from "@/lib/format";
import {
  STATUS_BADGE,
  advanceLabel,
  cityName,
  isFlowStatus,
  previousStatus,
  statusLabel,
  windowText,
  type BoardOrder,
} from "../_lib/orders";
import { SubmitButton } from "./Buttons";

/** The lines a florist makes up, with package contents spelled out. */
export function OrderLines({ order, compact = false }: { order: BoardOrder; compact?: boolean }) {
  return (
    <ul className={compact ? "space-y-2" : "space-y-2.5"}>
      {order.items.map((i) => {
        const art = i.product ?? i.package?.items.find((pi) => pi.product.category !== "extra")?.product;
        return (
          <li key={i.id} className="flex items-start gap-3">
            {!compact && (
              <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-mist">
                {art && <ProductArt product={art} className="size-full" />}
              </span>
            )}
            <span className="min-w-0 flex-1 text-sm">
              <span className="font-semibold">
                {i.quantity > 1 && `${i.quantity} × `}
                {i.name}
              </span>
              {i.package && (
                <span className="block text-muted">
                  Package:{" "}
                  {i.package.items.map((pi) => `${pi.quantity > 1 ? `${pi.quantity} × ` : ""}${pi.product.name}`).join(", ")}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function CardMessage({ order, className = "" }: { order: BoardOrder; className?: string }) {
  if (!order.cardMessage) {
    return <p className={`rounded-xl bg-mist px-3 py-2 text-sm text-muted ${className}`}>No card message.</p>;
  }
  return (
    <div className={`gift-tag p-3.5 ${className}`}>
      <p className="hand text-[1.05rem] leading-snug">{order.cardMessage}</p>
      <p className="hand mt-1.5 text-right">
        {order.anonymous ? <span className="font-sans text-xs font-semibold text-protea-deep">Anonymous: leave unsigned</span> : order.cardSignOff}
      </p>
    </div>
  );
}

export function StatusBadge({ order }: { order: Pick<BoardOrder, "status" | "deliveryOption"> }) {
  if (!isFlowStatus(order.status)) return <span className="rounded-full bg-line px-2.5 py-0.5 text-xs font-bold">{order.status}</span>;
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[order.status]}`}>
      {statusLabel(order.status, order.deliveryOption === "collect")}
    </span>
  );
}

export function OrderCard({ order, today, showDate = false }: { order: BoardOrder; today: string; showDate?: boolean }) {
  const isCollect = order.deliveryOption === "collect";
  const status = isFlowStatus(order.status) ? order.status : null;
  const next = status ? advanceLabel(status, isCollect) : null;
  const back = status ? previousStatus(status) : null;
  const overdue = order.deliveryDate < today && order.status !== "delivered";
  const done = order.status === "delivered";

  return (
    <article id={order.reference} className={`flex flex-col rounded-[var(--radius-card)] bg-white p-4 sm:p-5 ${done ? "opacity-70" : ""} ${overdue ? "ring-2 ring-protea" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold tracking-wide">{order.reference}</span>
            <StatusBadge order={order} />
            {overdue && <span className="rounded-full bg-protea px-2.5 py-0.5 text-xs font-bold text-white">Overdue</span>}
          </div>
          <h3 className="mt-1.5 font-sans text-lg font-bold leading-tight">{order.recipientName}</h3>
          <a href={`tel:${order.recipientPhone.replace(/\s+/g, "")}`} className="text-sm font-medium text-leaf underline underline-offset-2">
            {order.recipientPhone}
          </a>
        </div>
        <Link href={`/admin/orders/${order.reference}/docket`} className="btn btn-ghost min-h-10 shrink-0 px-3.5 py-2 text-sm">
          Docket
        </Link>
      </div>

      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex gap-2">
          <dt className="sr-only">When</dt>
          <Icon name="clock" className="mt-0.5 size-4 shrink-0 text-muted" />
          <dd>
            {showDate && <span className="font-semibold">{prettyDate(order.deliveryDate)}, </span>}
            {windowText(order)}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="sr-only">{isCollect ? "Collection" : "Address"}</dt>
          <Icon name="pin" className="mt-0.5 size-4 shrink-0 text-muted" />
          <dd>
            {isCollect ? (
              "Collecting at the Rosebank studio"
            ) : (
              <>
                {order.addressLine}, {order.suburb}, {cityName(order.city)}
                {order.postalCode ? ` ${order.postalCode}` : ""}
                {order.addressType && order.addressType !== "home" && (
                  <span className="ml-1.5 inline-block rounded-full bg-sage px-2 py-px text-xs font-semibold">
                    {ADDRESS_TYPES[order.addressType as keyof typeof ADDRESS_TYPES] ?? order.addressType}
                  </span>
                )}
              </>
            )}
          </dd>
        </div>
        {order.deliveryInstructions && (
          <div className="rounded-xl bg-pollen-tint px-3 py-2">
            <dt className="text-xs font-bold uppercase tracking-wide">Instructions</dt>
            <dd>{order.deliveryInstructions}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4 border-t border-line pt-3">
        <OrderLines order={order} />
      </div>

      <CardMessage order={order} className="mt-3" />

      <p className="mt-3 text-xs text-muted">
        From {order.senderName}
        {order.senderPhone ? ` · ${order.senderPhone}` : ""}
        {order.anonymous ? " · sender stays anonymous" : ""}
      </p>

      {(next || back) && (
        <div className="mt-auto flex gap-2 pt-4">
          {next && (
            <form action={advanceOrder} className="flex-1">
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="from" value={order.status} />
              <SubmitButton className="btn btn-primary w-full" pendingText="Saving…">
                {next}
              </SubmitButton>
            </form>
          )}
          {back && (
            <form action={revertOrder} className={next ? "" : "flex-1"}>
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="from" value={order.status} />
              <SubmitButton className="btn btn-ghost w-full px-4" pendingText="…" title={`Move back to "${statusLabel(back, isCollect)}" (the sender isn't notified)`}>
                Undo
              </SubmitButton>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
