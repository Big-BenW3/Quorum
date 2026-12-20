import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/ui/theme";

/** Panel artwork: fanned ballot papers, the front one cast. Decorative; copy sits over it. */
function AuthArtwork() {
  return (
    <svg viewBox="0 0 800 1000" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="1000" fill="#08231c" />
      <circle cx="620" cy="180" r="340" fill="none" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.5" />
      <circle cx="620" cy="180" r="250" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1.5" />
      {/* back papers */}
      <g transform="rotate(14 400 520)">
        <rect x="255" y="270" width="300" height="430" rx="14" fill="#123528" />
        <rect x="285" y="320" width="150" height="16" rx="8" fill="#ffffff" fillOpacity="0.14" />
        <rect x="285" y="368" width="240" height="12" rx="6" fill="#ffffff" fillOpacity="0.09" />
        <rect x="285" y="404" width="210" height="12" rx="6" fill="#ffffff" fillOpacity="0.09" />
        <rect x="285" y="440" width="225" height="12" rx="6" fill="#ffffff" fillOpacity="0.09" />
      </g>
      <g transform="rotate(-11 400 540)">
        <rect x="262" y="285" width="300" height="430" rx="14" fill="#1a4634" />
        <rect x="292" y="335" width="150" height="16" rx="8" fill="#ffffff" fillOpacity="0.18" />
        <rect x="292" y="383" width="240" height="12" rx="6" fill="#ffffff" fillOpacity="0.1" />
        <rect x="292" y="419" width="210" height="12" rx="6" fill="#ffffff" fillOpacity="0.1" />
        <rect x="292" y="455" width="225" height="12" rx="6" fill="#ffffff" fillOpacity="0.1" />
      </g>
      {/* front ballot, cast */}
      <g transform="rotate(-3 400 560)">
        <rect x="268" y="300" width="300" height="430" rx="14" fill="#f8f6f0" />
        <rect x="302" y="344" width="168" height="18" rx="9" fill="#101410" fillOpacity="0.82" />
        <rect x="302" y="392" width="232" height="13" rx="6.5" fill="#101410" fillOpacity="0.18" />
        <rect x="302" y="430" width="198" height="13" rx="6.5" fill="#101410" fillOpacity="0.18" />
        <rect x="302" y="468" width="220" height="13" rx="6.5" fill="#101410" fillOpacity="0.12" />
        <rect x="302" y="540" width="232" height="54" rx="10" fill="none" stroke="#059669" strokeOpacity="0.35" strokeWidth="2.5" />
        <path d="M326 567l14 14 26-30" fill="none" stroke="#059669" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="382" y="556" width="140" height="14" rx="7" fill="#101410" fillOpacity="0.55" />
        <rect x="382" y="580" width="110" height="12" rx="6" fill="#101410" fillOpacity="0.16" />
        <rect x="302" y="660" width="232" height="13" rx="6.5" fill="#101410" fillOpacity="0.1" />
        <rect x="302" y="690" width="180" height="13" rx="6.5" fill="#101410" fillOpacity="0.1" />
      </g>
      {/* falling ballot — motion frozen mid-drop toward the box line */}
      <g transform="rotate(9 610 640)">
        <rect x="540" y="560" width="130" height="180" rx="10" fill="#f8f6f0" fillOpacity="0.92" />
        <path d="M582 650l10 10 20-22" fill="none" stroke="#059669" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <rect y="880" width="800" height="3" fill="#ffffff" fillOpacity="0.1" />
    </svg>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Picture panel — large screens only; the form side carries mobile alone. */}
      <aside className="relative hidden overflow-hidden lg:block" aria-label="About Quorum">
        <AuthArtwork />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/5" aria-hidden />
        <div className="absolute inset-x-0 top-0 p-8">
          <Wordmark onDark />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-8 text-white">
          <p className="max-w-md text-[28px] font-semibold leading-9 tracking-tight">
            Ballots separate from names.
            <br />
            Results on your terms.
          </p>
          <p className="mt-3 max-w-md text-[15px] leading-6 text-white/75">
            For clubs, unions and associations that want a vote everyone can trust.
          </p>
        </div>
      </aside>

      {/* Form side */}
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-16 items-center justify-between px-5 lg:justify-end">
          <span className="lg:hidden">
            <Wordmark />
          </span>
          <ThemeToggle />
        </header>
        <main id="main" className="flex flex-1 items-start justify-center px-5 pb-16 pt-8 sm:pt-16">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <footer className="px-5 pb-6 text-center text-sm text-muted-fg">
          <Link href="/security" className="hover:text-fg">Security &amp; limits</Link>
        </footer>
      </div>
    </div>
  );
}
