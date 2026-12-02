"use client";

import { useFormStatus } from "react-dom";

/** A submit button that shows it's working, so a tap on a slow tablet isn't repeated. */
export function SubmitButton({
  children,
  pendingText,
  className = "btn btn-ink",
  ...rest
}: { children: React.ReactNode; pendingText?: string; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending || undefined} {...rest}>
      {pending && pendingText ? pendingText : children}
    </button>
  );
}

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className="btn btn-ink" onClick={() => window.print()}>
      {label}
    </button>
  );
}
