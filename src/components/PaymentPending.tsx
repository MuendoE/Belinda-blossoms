"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const EVERY_MS = 3000;
const GIVE_UP_AFTER = 20; // about a minute

/**
 * Shown on an order that is still waiting for PayFast's payment notification.
 * Re-fetches the page every few seconds until the order turns paid.
 */
export function PaymentPending({ reference }: { reference: string }) {
  const router = useRouter();
  const [tries, setTries] = useState(0);
  const waiting = tries < GIVE_UP_AFTER;

  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => {
      router.refresh();
      setTries((n) => n + 1);
    }, EVERY_MS);
    return () => clearTimeout(t);
  }, [router, tries, waiting]);

  return (
    <div className="text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-pollen-tint" aria-hidden="true">
        <span className={`size-6 rounded-full border-[3px] border-ink/20 border-t-ink ${waiting ? "animate-spin" : ""}`} />
      </span>
      <h1 className="mt-4 text-[2.2rem] sm:text-[2.8rem]">{waiting ? "Confirming your payment" : "Still waiting for PayFast"}</h1>
      <p role="status" className="mx-auto mt-2 max-w-xl text-muted">
        {waiting ? (
          <>We&rsquo;re waiting for PayFast to confirm payment for order {reference}. This usually takes a few seconds.</>
        ) : (
          <>
            If you paid, you&rsquo;ll get a confirmation email as soon as PayFast lets us know, and this page will show it.{" "}
            If you didn&rsquo;t finish paying, you can <Link href={`/checkout?cancelled=${reference}`} className="font-semibold text-ink underline underline-offset-2">go back to checkout</Link>.
          </>
        )}
      </p>
      {!waiting && (
        <button type="button" className="btn btn-ghost mt-4" onClick={() => setTries(0)}>
          Check again
        </button>
      )}
    </div>
  );
}
