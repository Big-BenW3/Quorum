import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

const LABELS = ["Too short", "Weak", "Okay", "Good", "Strong"] as const;

/** 0–4 guidance score. Only the 10-character minimum is enforced; the rest is advice. */
export function passwordStrength(pw: string): number {
  if (pw.length < 10) return 0;
  let s = 1;
  if (pw.length >= 14) s += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9\s]/.test(pw)) s += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s += 1;
  return s;
}

/** Live strength meter + requirement checklist, shown under a new-password field. */
export function PasswordStrength({ pw, caps = false }: { pw: string; caps?: boolean }) {
  const score = passwordStrength(pw);
  const longEnough = pw.length >= 10;
  const hasSymbol = /\d/.test(pw) || /[^A-Za-z0-9\s]/.test(pw);
  const segColor = score <= 1 ? "bg-danger" : score === 2 ? "bg-warn" : "bg-accent";
  return (
    <span className="block space-y-2">
      <span className="flex items-center gap-2.5">
        <span className="flex flex-1 gap-1" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < score ? segColor : "bg-muted")} />
          ))}
        </span>
        <span className="text-[13px] font-medium text-fg">{LABELS[score]}</span>
      </span>
      <span className="space-y-1 text-[13px]">
        <span className="flex items-center gap-1.5">
          <Check className={cn("size-3.5 shrink-0", longEnough ? "text-good" : "text-muted-fg/40")} />
          <span className={longEnough ? "text-fg" : undefined}>10 or more characters</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Check className={cn("size-3.5 shrink-0", hasSymbol ? "text-good" : "text-muted-fg/40")} />
          <span className={hasSymbol ? "text-fg" : undefined}>A number or symbol makes it stronger</span>
        </span>
        {caps && <span className="block text-warn">Caps Lock is on</span>}
      </span>
    </span>
  );
}
