import Link from "next/link";

/** A single protea, drawn in seven petals, beside a plain wordmark. */
export function ProteaMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          d="M0,0 C4.6,-5.5 3.6,-12.5 0,-16 C-3.6,-12.5 -4.6,-5.5 0,0Z"
          fill={i % 2 ? "#c9285f" : "#e0578a"}
          transform={`translate(20 27) rotate(${-66 + i * 22})`}
        />
      ))}
      <ellipse cx="20" cy="24.5" rx="5.6" ry="5" fill="#f7dde6" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="press flex items-center gap-1.5 rounded-lg" aria-label="Belinda Blossoms, home">
      <ProteaMark className={compact ? "size-6" : "size-7"} />
      <span className={`font-semibold tracking-[-0.03em] text-ink ${compact ? "text-base" : "text-[1.125rem]"}`}>Belinda Blossoms</span>
    </Link>
  );
}
