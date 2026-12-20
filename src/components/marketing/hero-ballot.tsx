/** A sample ballot that stacks in, selects a candidate, feeds into the ballot box, then lands on VERIFIED. */
"use client";
import { useEffect, useState } from "react";

/**
 * Predetermined sequence, phase-driven by timers:
 *   0 idle → 1 rows stack in, one candidate selected → 2 the ballot feeds
 *   into the ballot box → 3 VERIFIED lands → loop.
 * Transform + opacity only; CSS transitions run off the main thread.
 */
export function HeroBallot() {
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const run = () => {
      if (cancelled) return;
      setPhase(0);
      timers.push(setTimeout(() => setPhase(1), 300));
      timers.push(setTimeout(() => setPhase(2), 2400));
      timers.push(setTimeout(() => setPhase(3), 3700));
      timers.push(setTimeout(run, 7400));
    };
    run();
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, []);

  const rows = [
    { name: "Amara Okafor", note: "Treasurer, 2 terms", selected: true },
    { name: "Daniel Reyes", note: "Member since 2021", selected: false },
    { name: "Priya Nair", note: "Chair of events", selected: false },
  ];

  const ease = "cubic-bezier(0.23, 1, 0.32, 1)";

  return (
    <div className="relative mx-auto w-full max-w-[420px] overflow-hidden pt-1 pb-20" aria-label="Animated sample ballot">
      {/* ── The ballot card ── */}
      <div
        className="relative z-10 mx-auto w-full max-w-[380px] rounded-2xl border border-border bg-card p-6 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.08)]"
        style={{
          opacity: phase >= 3 ? 0 : 1,
          transform: phase >= 2 ? "translateY(115%)" : "translateY(0)",
          transition: `transform 800ms ${ease} ${phase >= 2 ? "300ms" : "250ms"}, opacity 300ms ${ease} ${phase === 0 ? "250ms" : "0ms"}`,
        }}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-fg">Sample ballot</p>
            <p className="text-[17px] font-semibold leading-6 tracking-tight">Club president</p>
          </div>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-text">Demo</span>
        </div>
        <p className="mb-4 text-sm leading-6 text-muted-fg">Choose one candidate, or abstain.</p>
        <ul className="space-y-2.5">
          {rows.map((r, i) => {
            const d = i * 0.1;
            const sel = r.selected && phase >= 1;
            return (
              <li
                key={r.name}
                className={`flex items-center gap-3 rounded-xl border p-3.5 ${sel ? "border-accent bg-accent-soft/50" : "border-border"}`}
                style={{
                  opacity: phase >= 1 ? 1 : 0,
                  transform: phase >= 1 ? "translateY(0)" : "translateY(16px)",
                  transition: `opacity 400ms ${ease} ${d}s, transform 400ms ${ease} ${d}s, border-color 300ms ${ease} 450ms, background-color 300ms ${ease} 450ms`,
                }}
              >
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full border ${sel ? "border-accent bg-accent" : "border-input"}`}
                  style={{ transition: `border-color 300ms ${ease} 450ms, background-color 300ms ${ease} 450ms` }}
                >
                  {r.selected && (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-3.5"
                      fill="none"
                      stroke="var(--primary-fg)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        opacity: phase >= 1 ? 1 : 0,
                        transform: phase >= 1 ? "scale(1)" : "scale(0.4)",
                        transition: `opacity 250ms ${ease} 550ms, transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1) 550ms`,
                      }}
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium leading-5">{r.name}</span>
                  <span className="block text-sm text-muted-fg">{r.note}</span>
                </span>
              </li>
            );
          })}
          <li
            className="flex items-center gap-3 rounded-xl border border-dashed border-border p-3.5 text-sm text-muted-fg"
            style={{
              opacity: phase >= 1 ? 1 : 0,
              transform: phase >= 1 ? "translateY(0)" : "translateY(16px)",
              transition: `opacity 400ms ${ease} 0.3s, transform 400ms ${ease} 0.3s`,
            }}
          >
            <span className="size-6 shrink-0 rounded-full border border-input" />Abstain
          </li>
        </ul>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-fg">Your ballot isn&rsquo;t linked to your name.</span>
          <span
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-300 ${phase >= 1 ? "bg-accent text-white" : "bg-primary text-primary-fg"}`}
            style={{ transitionDelay: "450ms" }}
          >
            Review
          </span>
        </div>
      </div>

      {/* ── Phase 2: the ballot box ── */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 mx-auto w-[300px] transition-all duration-300 ${phase >= 2 ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"}`}
        style={{ transitionTimingFunction: ease }}
        aria-hidden={phase < 2}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_48px_-20px_rgba(0,0,0,0.08)]">
          <div className="flex justify-center border-b border-border bg-muted/70 py-3">
            <span className="h-2 w-32 rounded-full bg-fg/80" />
          </div>
          <div className="flex items-center justify-between px-5 py-3.5 text-[11px] font-medium uppercase tracking-wider">
            <span className="text-muted-fg">Ballot box</span>
            <span className="flex items-center gap-1.5 text-accent">
              <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              Sealed
            </span>
          </div>
        </div>
      </div>

      {/* ── Phase 3: VERIFIED ── */}
      <div
        className={`absolute inset-0 z-30 grid place-items-center transition-all duration-500 ${phase >= 3 ? "scale-100 opacity-100" : "scale-125 opacity-0"}`}
        style={{ transitionTimingFunction: ease }}
        aria-hidden={phase < 3}
      >
        <div className="relative">
          <div
            className={`grid size-44 place-items-center rounded-full border-[3px] transition-all duration-500 ${phase >= 3 ? "border-accent scale-100 rotate-0" : "border-accent/40 scale-90 rotate-[-8deg]"}`}
            style={{ transitionTimingFunction: ease }}
          >
            <div className="text-center">
              <p
                className="text-[42px] font-black uppercase leading-none tracking-[-0.04em] text-accent"
                style={{ fontFamily: "'Bebas Neue', Impact, 'Arial Black', sans-serif", letterSpacing: "0.02em" }}
              >
                Verified
              </p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent/70">Ballot cast</p>
            </div>
          </div>
          {[0, 90, 180, 270].map((deg) => (
            <span
              key={deg}
              className={`absolute left-1/2 top-1/2 h-3 w-0.5 origin-bottom bg-accent/50 transition-all duration-300 ${phase >= 3 ? "opacity-100" : "opacity-0"}`}
              style={{
                transform: `translate(-50%,-100%) rotate(${deg}deg) translateY(-88px)`,
                transitionDelay: phase >= 3 ? `${(deg / 90) * 0.05}s` : "0s",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
