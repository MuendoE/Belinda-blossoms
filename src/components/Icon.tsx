const PATHS = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.35-4.35",
  bag: "M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9zM9 8V6.5a3 3 0 0 1 6 0V8",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7.5 9a7.5 7.5 0 0 1 15 0",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zm4 4a2 2 0 0 0 4 0",
  flower: "M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12 9.5V5a2.5 2.5 0 1 0-5 0c0 2 2.5 3.5 5 4.5zm0 0c2.5-1 5-2.5 5-4.5a2.5 2.5 0 1 0-5 0M9.5 12H5a2.5 2.5 0 1 0 0 5c2 0 3.5-2.5 4.5-5zm5 0H19a2.5 2.5 0 1 1 0 5c-2 0-3.5-2.5-4.5-5zM12 14.5V22",
  heart: "M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10z",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  truck: "M3 6h11v10H3zm11 4h4l3 3v3h-7zM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  chevron: "m9 5 7 7-7 7",
  chevronLeft: "m15 5-7 7 7 7",
  check: "m5 12.5 4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6 6 18",
  calendar: "M4 6.5h16V20H4zM4 10h16M8 4v4m8-4v4",
  gift: "M4 10h16v10H4zM3 7h18v3H3zm9 0v13M12 7c-1-2.5-4.5-3.5-5-1.5S9 7 12 7zm0 0c1-2.5 4.5-3.5 5-1.5S15 7 12 7z",
  copy: "M9 9h10v11H9zM5 15V4h10",
  mail: "M3.5 6h17v12h-17zm0 0L12 13l8.5-7",
  chat: "M4 5h16v11H9l-5 4z",
  share: "M12 4v11m0-11L8 8m4-4 4 4M5 13v6h14v-6",
  minus: "M5 12h14",
  plus: "M12 5v14M5 12h14",
  trash: "M5 7h14M10 7V5h4v2m-7 0 1 13h8l1-13",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4.5l3 2",
  pin: "M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  eyeOff: "M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a16 16 0 0 1-2.6 3.2M6.5 7.6C4.3 9.2 3 12 3 12s4 6 9 6a9 9 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2",
  leaf: "M5 19c0-8 5-14 15-15-1 10-7 15-15 15zm0 0 7-7",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0-14v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  menu: "M4 7h16M4 12h16M4 17h16",
  arrowRight: "M5 12h14m-5-5 5 5-5 5",
  lock: "M5.5 11h13v9.5h-13zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "size-5", strokeWidth = 1.6 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
