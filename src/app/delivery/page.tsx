import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { CITIES, DELIVERY_OPTIONS, FREE_DELIVERY_THRESHOLD, REGIONAL_SURCHARGE } from "@/lib/delivery";
import { rand } from "@/lib/format";

export const metadata: Metadata = { title: "Delivery options and areas" };

export default function DeliveryPage() {
  return (
    <div className="container-page max-w-4xl pt-8">
      <h1 className="text-[2.3rem] sm:text-[3rem]">Delivery</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Our own drivers deliver in Johannesburg, Pretoria, Cape Town and Durban. Everywhere else in South Africa, a trusted overnight courier delivers in two to three working days. We deliver Monday to Saturday.
      </p>

      <h2 className="mt-10 text-[1.75rem]">Options and prices</h2>
      <div className="mt-4 overflow-hidden rounded-[var(--radius-card)] bg-white">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">Delivery options</caption>
          <thead className="bg-sage">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Option</th>
              <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">What to expect</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Price</th>
            </tr>
          </thead>
          <tbody>
            {DELIVERY_OPTIONS.map((o) => (
              <tr key={o.id} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-4 font-semibold">
                  {o.name}
                  <p className="mt-1 font-normal text-muted sm:hidden">{o.summary}</p>
                </th>
                <td className="hidden px-4 py-4 text-muted sm:table-cell">{o.summary}</td>
                <td className="px-4 py-4 text-right font-semibold">{o.fee ? rand(o.fee) : "Free"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 space-y-2 text-sm text-muted">
        <li className="flex gap-2"><Icon name="check" className="size-4 shrink-0 text-leaf" strokeWidth={2.5} />Next-day and scheduled delivery are free on orders over {rand(FREE_DELIVERY_THRESHOLD)}.</li>
        <li className="flex gap-2"><Icon name="check" className="size-4 shrink-0 text-leaf" strokeWidth={2.5} />Full Bloom and Evergreen members get free delivery on everything except midnight surprises.</li>
        <li className="flex gap-2"><Icon name="check" className="size-4 shrink-0 text-leaf" strokeWidth={2.5} />Regional deliveries outside our metro areas add {rand(REGIONAL_SURCHARGE)} and take two to three working days.</li>
      </ul>

      <h2 className="mt-12 text-[1.75rem]">Where we deliver</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {CITIES.map((c) => (
          <div key={c.id} className="flex items-start gap-3 rounded-2xl bg-white p-4">
            <Icon name="pin" className="mt-0.5 size-5 shrink-0 text-protea" />
            <div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-muted">
                {c.metro ? "Same day, next day, timed windows" : `Choose a date, 2 to 3 working days, +${rand(REGIONAL_SURCHARGE)}`}
                {c.midnight ? ", and midnight surprises" : ""}
              </p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-[1.75rem]">Good to know</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[
          ["Funerals and services", "Choose a timed morning window and add the venue, the service time and the family name in the delivery instructions. We deliver to funeral homes, churches, mosques, temples and homes."],
          ["Hospitals", "Some wards, including ICU and maternity, don't accept flowers. Plants and hampers are safer, or deliver to their home after discharge."],
          ["Offices", "Add the company name and floor. If reception is closed, we'll call the recipient before leaving the gift with security."],
          ["Nobody home?", "We'll leave the flowers with a neighbour or a safe spot and send you a photo. Otherwise we'll try again the next day at no charge."],
        ].map(([title, body]) => (
          <div key={title} className="rounded-2xl bg-white p-5">
            <h3 className="font-sans font-bold">{title}</h3>
            <p className="mt-2 text-sm text-muted">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
