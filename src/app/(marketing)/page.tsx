import { Check, ClipboardList, Eye, FileClock, Lock, ScrollText, ShieldAlert } from "lucide-react";
import { HeroBallot } from "@/components/marketing/hero-ballot";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { LinkButton } from "@/components/ui/button";

const principles = [
  { icon: Lock, title: "Ballots carry no name", body: "A ballot is stored with a random ID and no link to the voter, the voter list or the time it was cast. Attendance is recorded separately, to the hour. The security page lists what this does not protect against." },
  { icon: FileClock, title: "The list locks 24 hours early", body: "Eligible voters can be added or removed only until 24 hours before voting starts. Rescheduling never reopens a frozen list." },
  { icon: Check, title: "One voter, one ballot", body: "Each voter gets a single-use pass that expires. Two people can’t spend one pass, and one person can’t spend two, even at the same instant." },
  { icon: Eye, title: "Results appear when you say", body: "Choose live, after close, or on publish. The rule is enforced on the server for every screen, API call and download, so hidden means hidden." },
  { icon: ScrollText, title: "Every admin action is logged", body: "Who changed the ballot, opened voting or downloaded a report is recorded in an append-only log the database itself refuses to edit." },
  { icon: ShieldAlert, title: "Clear about its limits", body: "Quorum suits clubs, societies, unions and associations. It isn’t certified for statutory or regulated elections, and says so." },
];

const faqs = [
  {
    q: "Who is Quorum for?",
    a: "Clubs, societies, unions, residents’ associations, co-ops, student councils and alumni groups — anywhere a trusted administrator runs the vote and members need a fair, private ballot.",
  },
  {
    q: "Is Quorum certified for government elections?",
    a: "No. Quorum is not certified for statutory or regulated elections, and it does not provide end-to-end verifiability or coercion resistance. Read the security & limits page before using it for anything contested.",
  },
  {
    q: "How does voter privacy work?",
    a: "Ballots carry no voter name, credential or timestamp. Attendance (who checked in) and ballots (what was chosen) are stored separately, so there is no row that links a person to their choice.",
  },
  {
    q: "Can I change the ballot after voting starts?",
    a: "No. Once voting is scheduled to open, the ballot is locked. You can extend the closing time while voting is open, but you cannot add or remove positions or candidates.",
  },
  {
    q: "What happens if two people vote at the same instant?",
    a: "Each credential is single-use and compared-and-swapped in one database transaction. Only one transaction can spend a credential, so double-spending is impossible even under concurrency.",
  },
  {
    q: "Do I need a credit card to try it?",
    a: "No. It’s free to try — create an organization, build an election and invite members without entering payment details.",
  },
];

export default function Home() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-16 sm:pt-24 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <h1 className="max-w-2xl text-[clamp(2.4rem,5.4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
            <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
              <span className="block q-line">Run an election</span>
            </span>
            <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
              <span className="block q-line" style={{ animationDelay: ".12s" }}>your members can trust.</span>
            </span>
          </h1>
          <p className="q-rise mt-6 max-w-xl text-lg leading-8 text-muted-fg" style={{ animationDelay: ".3s" }}>Build a ballot, import your voter list and open voting. Quorum keeps ballots separate from voter records, counts every ballot once, and shows turnout and results exactly when you decide.</p>
          <div className="q-rise mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: ".42s" }}>
            <LinkButton href="/sign-up" size="lg">Create an election</LinkButton>
            <LinkButton href="/#how" size="lg" variant="secondary">See how it works</LinkButton>
          </div>
          <p className="q-rise mt-5 text-sm text-muted-fg" style={{ animationDelay: ".52s" }}>Free to try. No card needed.</p>
        </div>
        <HeroBallot />
      </section>

      <section id="how" className="scroll-mt-20 border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-5 pt-24">
          <div className="reveal reveal-delay-1">
            <h2 className="max-w-xl text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">Four steps, start to finish.</h2>
            <p className="mt-3 max-w-lg text-[17px] leading-7 text-muted-fg">Scroll down — the steps advance as you go.</p>
          </div>
        </div>
        <HowItWorks />
      </section>

      <section id="principles" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-24">
        <div className="reveal reveal-delay-1">
          <h2 className="max-w-xl text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">What we hold ourselves to.</h2>
          <p className="mt-3 max-w-lg text-[17px] leading-7 text-muted-fg">Plain commitments, each one enforced in code and covered by tests.</p>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((p) => (
            <li key={p.title} className="reveal flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-muted-fg/40">
              <p.icon className="size-5 text-muted-fg" aria-hidden />
              <h3 className="mt-5 text-[17px] font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-6 text-muted-fg">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-24">
        <div className="reveal reveal-delay-1">
          <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">Frequently asked questions.</h2>
          <p className="mt-3 max-w-xl text-[17px] leading-7 text-muted-fg">Straight answers about what Quorum does, and what it does not.</p>
        </div>
        <div className="mt-12 divide-y divide-border">
          {faqs.map((f) => (
            <details key={f.q} className="mt-6 reveal group">
              <summary className="flex items-center justify-between cursor-pointer list-none font-medium text-[17px] tracking-tight">
                <span>{f.q}</span>
                <span className="size-5 shrink-0 text-muted-fg group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-4 text-[15px] leading-7 text-muted-fg">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-border bg-primary p-8 text-primary-fg sm:p-12 reveal reveal-delay-1">
            <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">Ready to set up your first election?</h2>
            <p className="mt-4 max-w-md text-[17px] leading-7 opacity-75">It takes about ten minutes if you have your candidates and voter list to hand.</p>
            <ul className="mt-8 space-y-3 text-[15px]">
              {["Names of the positions and candidates", "Voter list as a CSV file (or paste it in)", "A start and end time for voting"].map((t) => (
                <li key={t} className="flex items-center gap-3"><Check className="size-4 shrink-0 opacity-70" aria-hidden />{t}</li>
              ))}
            </ul>
            <LinkButton href="/sign-up" size="lg" variant="secondary" className="mt-10 border-transparent">Get started</LinkButton>
          </div>
          <aside className="flex flex-col self-start rounded-2xl border border-border bg-card p-8 sm:p-10 reveal reveal-delay-2" aria-label="Who it is for">
            <div>
              <ClipboardList className="size-5 text-muted-fg" aria-hidden />
              <h3 className="mt-5 text-xl font-semibold tracking-tight">A good fit for</h3>
              <p className="mt-2 text-[15px] leading-6 text-muted-fg">Clubs, societies, unions, residents’ associations, co-ops, student councils and alumni groups.</p>
            </div>
            <div className="mt-10 border-t border-border pt-6">
              <h3 className="text-xl font-semibold tracking-tight">Not a fit for</h3>
              <p className="mt-2 text-[15px] leading-6 text-muted-fg">Elections governed by law or regulation. Quorum isn’t certified and hasn’t been independently audited. <a className="text-fg underline underline-offset-4 decoration-border hover:decoration-fg" href="/security">Read the limits.</a></p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}