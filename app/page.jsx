import Link from "next/link";
import Logo from "@/components/Logo";
import {
  ArrowRight,
  MessagesSquare,
  ShieldCheck,
  Gauge,
  Layers,
  Target,
  Workflow,
  Sparkles,
} from "lucide-react";

const PILLARS = [
  {
    icon: Target,
    title: "Target System & Scope",
    body: "Anchored to any Salesforce Service Cloud capability — Cases, Omni-Channel, Knowledge, SLAs, Voice, Chat, Bots and more.",
  },
  {
    icon: Layers,
    title: "Regional Guardrails",
    body: "Captures locale, language, and which of the 10 standard regions are in scope.",
  },
  {
    icon: Workflow,
    title: "Data Flow & Capture",
    body: "Pins down triggering events, essential data, and ownership routing in plain language.",
  },
  {
    icon: ShieldCheck,
    title: "Security & Fallback",
    body: "Surfaces data sensitivity, access control, and graceful failure behavior up front.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Plain-language intake",
    body: "The PO describes the business problem in everyday words — no technical jargon required.",
  },
  {
    n: "02",
    title: "Dynamic one-question interview",
    body: "A context-constrained LLM asks exactly one targeted question at a time to fill the highest-priority gap.",
  },
  {
    n: "03",
    title: "Backlog-ready blueprint",
    body: "Generates an Agile user story, Given-When-Then acceptance criteria, story points, and Jira fields.",
  },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-white">
      {/* Soft brand glow accents (kept subtle on white) */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-100 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-80 w-80 rounded-full bg-brand-50 blur-3xl" />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="flex items-center gap-3">
          <Link href="/po/chat" className="hidden text-sm font-semibold text-zinc-600 transition hover:text-zinc-900 sm:inline">
            PO Workspace
          </Link>
          <Link href="/admin" className="hidden text-sm font-semibold text-zinc-600 transition hover:text-zinc-900 sm:inline">
            Admin
          </Link>
          <Link href="/po/chat" className="btn-primary">
            Launch Interview
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-12 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="chip mx-auto mb-6 border-brand-200 bg-brand-50 text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            Requirements intelligence before Sprint Grooming
          </span>
          <h1 className="text-balance text-5xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl">
            Turn vague requests into
            <span className="text-brand-500"> backlog-ready</span> user stories.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-zinc-600">
            ReqAlign bridges global Business Product Owners and regional POCs with a dynamic
            LLM interviewer. It asks one precise question at a time to extract complete technical
            requirements — no jargon, no walls of text, no hallucinated architecture.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/po/chat" className="btn-primary w-full sm:w-auto">
              <MessagesSquare className="h-4 w-4" />
              Start a PO interview
            </Link>
            <Link href="/admin" className="btn-secondary w-full sm:w-auto">
              <ShieldCheck className="h-4 w-4" />
              Open Admin dashboard
            </Link>
          </div>
        </div>

        {/* Dual workspace cards */}
        <div className="mx-auto mt-20 grid max-w-5xl gap-6 md:grid-cols-2">
          <Link
            href="/po/chat"
            className="card group relative overflow-hidden p-8 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
              <MessagesSquare className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900">Product Owner Chatbot</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              A guided, step-by-step interview that converts a plain-language business problem
              into a structured Agile story with acceptance criteria, story points, and Jira fields.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
              Enter workspace
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            href="/admin"
            className="card group relative overflow-hidden p-8 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900">Admin Dashboard</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Manage user access, configure the missing-data fallback router, set system defaults,
              and audit past generation sessions across all 10 regions.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
              Open controls
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 border-t border-zinc-100 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900">How ReqAlign works</h2>
            <p className="mt-3 text-zinc-600">
              A dual-state architecture keeps the model fast and grounded — only the unfilled gaps
              are ever sent for context.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.n} className="card p-7">
                <span className="text-sm font-bold text-brand-500">{step.n}</span>
                <h3 className="mt-2 text-lg font-bold text-zinc-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="relative z-10 border-t border-zinc-100 bg-zinc-50/60">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
              Five pillars of a complete requirement
            </h2>
            <p className="mt-3 text-zinc-600">
              The interviewer methodically closes each gap before a story is marked backlog-ready.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div key={p.title} className="card p-6 transition hover:border-brand-300">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-600">
                  <p.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-zinc-900">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{p.body}</p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-14 flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-brand-200 bg-white p-8 text-center shadow-sm">
            <Gauge className="h-7 w-7 text-brand-500" />
            <h3 className="text-xl font-bold text-zinc-900">
              Token-frugal. Grounded. Backlog-ready in minutes.
            </h3>
            <p className="max-w-xl text-sm text-zinc-600">
              Powered by Claude Haiku 4.5 via the PwC GenAI proxy, ReqAlign sends only the compact list of
              unfilled fields — never the entire chat history or a giant decision tree.
            </p>
            <Link href="/po/chat" className="btn-primary mt-2">
              Begin now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="text-sm text-zinc-500">
            Salesforce Service Cloud · 10 regions · Jira auto-update disabled
          </p>
        </div>
      </footer>
    </main>
  );
}
