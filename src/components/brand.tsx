import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * The mark: a ballot paper with a cast vote. Ink tile inverts with the theme;
 * the check stays emerald in both modes. `onDark` is for photo panels.
 */
export function Mark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  const tile = onDark ? "#ffffff" : "var(--primary)";
  const paper = onDark ? "#101010" : "var(--primary-fg)";
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill={tile} />
      <rect x="10.5" y="7.5" width="11" height="17" rx="2.5" fill="none" stroke={paper} strokeWidth="2.2" />
      <path d="M13.4 16.4l2.1 2.1 3.6-4" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ href = "/", className, onDark = false }: { href?: string; className?: string; onDark?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", onDark && "text-white", className)}>
      <Mark onDark={onDark} />
      <span className="text-[17px]">Quorum</span>
    </Link>
  );
}
