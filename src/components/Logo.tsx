import Link from "next/link";

/** Wordmark with a small protea mark. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-lg" aria-label="Belinda Blossoms, home">
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#1d3a2f" />
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d="M0,0 C4,-5 3,-11 0,-14 C-3,-11 -4,-5 0,0Z"
            fill={i % 2 ? "#e0457b" : "#f28ab0"}
            transform={`translate(20 24) rotate(${-66 + i * 22})`}
          />
        ))}
        <ellipse cx="20" cy="21" rx="5.5" ry="5" fill="#f4e5ea" />
      </svg>
      <span className={`font-[family-name:var(--font-display)] leading-none text-ink ${compact ? "text-xl" : "text-[1.45rem]"}`}>
        Belinda <span className="text-protea">Blossoms</span>
      </span>
    </Link>
  );
}
