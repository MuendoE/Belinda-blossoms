import { ADDRESS_TYPES } from "@/lib/catalog";
import { getOption } from "@/lib/delivery";
import { prettyDate } from "@/lib/format";
import { cityName, windowText, type BoardOrder } from "../_lib/orders";
import { OrderLines } from "./OrderCard";

/**
 * Hides the shop's header, footer and tab bar when printing, and sets up the
 * page. Each docket fills one A4 sheet: the card to cut out on top, the
 * delivery docket below.
 */
export function PrintStyles() {
  return (
    <style>{`
      @page { size: A4; margin: 12mm; }
      @media print {
        body { background: #fff !important; }
        body > header, body > footer, body > nav, body > a { display: none !important; }
        .docket-sheet { break-after: page; box-shadow: none !important; border: 0 !important; margin: 0 !important; padding: 0 !important; }
        .docket-sheet:last-child { break-after: auto; }
      }
    `}</style>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line py-2 last:border-b-0">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function Docket({ order }: { order: BoardOrder }) {
  const option = getOption(order.deliveryOption);
  const isCollect = order.deliveryOption === "collect";
  const signOff = order.anonymous ? "" : order.cardSignOff ?? "";

  return (
    <article className="docket-sheet mx-auto max-w-[210mm] rounded-[var(--radius-card)] bg-white p-6 shadow-sm sm:p-10">
      {/* The card: sized to an A6 card (148 × 105 mm) so it can be cut out and tucked in. */}
      <section aria-label="Card message" className="mx-auto flex h-[105mm] w-full max-w-[148mm] flex-col justify-center rounded-xl border-[1.5px] border-dashed border-kraft px-[12mm] text-center">
        {order.cardMessage ? (
          <>
            <p className="hand text-[1.45rem] leading-snug">{order.cardMessage}</p>
            {signOff && <p className="hand mt-4 text-xl">{signOff}</p>}
          </>
        ) : (
          <p className="hand text-[1.45rem] leading-snug">With love, from Belinda Blossoms</p>
        )}
      </section>
      <p className="mt-2 text-center text-xs text-muted">✂ Cut along the dashed line{order.anonymous ? ". Anonymous gift: don't sign the card or name the sender." : ""}</p>

      <hr className="my-8 border-t-2 border-dashed border-line" />

      {/* The docket */}
      <section aria-label="Delivery docket">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-xl text-protea">Belinda Blossoms</p>
            <p className="text-xs text-muted">Rosebank studio, Johannesburg</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tracking-wide">{order.reference}</p>
            <p className="text-sm text-muted">{isCollect ? "Collection" : "Delivery"} docket</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-mist p-4">
          <p className="text-2xl font-bold">{prettyDate(order.deliveryDate, true)}</p>
          <p className="font-semibold">
            {option?.name ?? order.deliveryOption}, {windowText(order)}
          </p>
        </div>

        <dl className="mt-4 text-[0.95rem]">
          <Row label={isCollect ? "Collected by" : "Deliver to"}>
            <span className="text-lg font-bold">{order.recipientName}</span>
            <span className="block">{order.recipientPhone}</span>
          </Row>
          {isCollect ? (
            <Row label="Where">Rosebank studio, open until 6pm</Row>
          ) : (
            <Row label="Address">
              {order.addressLine}
              <br />
              {order.suburb}, {cityName(order.city)}
              {order.postalCode ? ` ${order.postalCode}` : ""}
              {order.addressType && (
                <span className="block text-sm text-muted">{ADDRESS_TYPES[order.addressType as keyof typeof ADDRESS_TYPES] ?? order.addressType}</span>
              )}
            </Row>
          )}
          {order.deliveryInstructions && (
            <Row label="Instructions">
              <span className="font-semibold">{order.deliveryInstructions}</span>
            </Row>
          )}
          <Row label="Make up">
            <OrderLines order={order} compact />
          </Row>
          <Row label="Sender">
            {order.anonymous ? (
              <span className="font-semibold">Anonymous. Don&rsquo;t reveal who sent it.</span>
            ) : (
              <>
                {order.senderName}
                {order.senderPhone ? `, ${order.senderPhone}` : ""}
              </>
            )}
          </Row>
        </dl>

        <div className="mt-8 grid grid-cols-3 gap-6 text-sm">
          {["Received by", "Signature", "Time"].map((l) => (
            <div key={l}>
              <div className="h-10 border-b-[1.5px] border-ink" />
              <p className="mt-1 text-muted">{l}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
