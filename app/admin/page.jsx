"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import {
  FALLBACK_OPTIONS,
  DEFAULT_FALLBACK,
  STANDARD_REGIONS,
  SYSTEM_DEFAULTS,
} from "@/lib/config";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  ShieldX,
  GitBranch,
  Settings2,
  ScrollText,
  CheckCircle2,
  XCircle,
  Globe2,
  Database,
  RefreshCcw,
  CircleSlash,
  AlertTriangle,
  Clock,
} from "lucide-react";

const SEED_USERS = [
  { id: 1, name: "Amélie Laurent", email: "amelie.laurent@global.co", role: "Product Owner", region: "France (FR)", access: true },
  { id: 2, name: "Marcus Chen", email: "marcus.chen@global.co", role: "Regional POC", region: "Asia Pacific (APAC)", access: true },
  { id: 3, name: "Priya Nair", email: "priya.nair@global.co", role: "Product Owner", region: "Middle East & Africa (MEA)", access: false },
  { id: 4, name: "Lukas Müller", email: "lukas.muller@global.co", role: "Regional POC", region: "Germany, Austria, Switzerland (DACH)", access: true },
  { id: 5, name: "Sofia Romano", email: "sofia.romano@global.co", role: "Product Owner", region: "Iberia (IBERIA)", access: false },
];

const SEED_AUDIT = [
  { id: "S-481204", at: "2026-06-08T11:32:00Z", problem: "Route French complaint emails into owned Cases", ready: true, points: 5, fallbackMode: "default", source: "model" },
  { id: "S-481199", at: "2026-06-07T16:10:00Z", problem: "Escalate APAC high-priority chats to tier 2", ready: false, points: 8, fallbackMode: "review", source: "model" },
  { id: "S-481155", at: "2026-06-06T09:48:00Z", problem: "Capture warranty ID on DACH web form submissions", ready: true, points: 3, fallbackMode: "default", source: "fallback" },
];

export default function AdminPage() {
  const [fallbackMode, setFallbackMode] = useState(DEFAULT_FALLBACK);
  const [users, setUsers] = useState(SEED_USERS);
  const [audit, setAudit] = useState(SEED_AUDIT);

  useEffect(() => {
    try {
      const storedMode = localStorage.getItem("reqalign_fallback_mode");
      if (storedMode) setFallbackMode(storedMode);
      const storedAudit = JSON.parse(localStorage.getItem("reqalign_audit") || "[]");
      if (Array.isArray(storedAudit) && storedAudit.length) {
        setAudit([...storedAudit, ...SEED_AUDIT].slice(0, 30));
      }
    } catch {
      /* ignore */
    }
  }, []);

  function chooseFallback(id) {
    setFallbackMode(id);
    try {
      localStorage.setItem("reqalign_fallback_mode", id);
    } catch {
      /* ignore */
    }
  }

  function toggleAccess(id) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, access: !u.access } : u))
    );
  }

  function clearAudit() {
    try {
      localStorage.removeItem("reqalign_audit");
    } catch {
      /* ignore */
    }
    setAudit(SEED_AUDIT);
  }

  const activeCount = users.filter((u) => u.access).length;

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-zinc-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden h-5 w-px bg-zinc-200 sm:block" />
            <span className="hidden text-sm font-semibold text-zinc-500 sm:block">
              Admin Dashboard
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/po/chat" className="btn-secondary py-2 text-xs">
              PO Workspace
            </Link>
            <Link href="/" className="btn-secondary py-2 text-xs">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        {/* Header + stats */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            Control Panel
          </h1>
          <p className="mt-2 text-zinc-600">
            Manage access, configure fallback behavior, and review generation activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Active users" value={`${activeCount}/${users.length}`} />
          <StatCard icon={Globe2} label="Standard regions" value={STANDARD_REGIONS.length} />
          <StatCard icon={ScrollText} label="Audit sessions" value={audit.length} />
          <StatCard
            icon={GitBranch}
            label="Fallback policy"
            value={FALLBACK_OPTIONS.find((o) => o.id === fallbackMode)?.label.split(" ")[0] || "—"}
          />
        </div>

        {/* System config defaults */}
        <section className="card p-6">
          <SectionHeader
            icon={Settings2}
            title="System Configuration Defaults"
            subtitle="Hardcoded global context per current program constraints."
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <ConfigTile icon={Database} label="Target system" value={SYSTEM_DEFAULTS.targetSystem} locked />
            <ConfigTile icon={Globe2} label="Region coverage" value={`${STANDARD_REGIONS.length} standard regions`} locked />
            <ConfigTile
              icon={RefreshCcw}
              label="Jira auto-update"
              value={SYSTEM_DEFAULTS.jiraAutoUpdate ? "Enabled" : "Disabled"}
              locked
              negative={!SYSTEM_DEFAULTS.jiraAutoUpdate}
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {STANDARD_REGIONS.map((r) => (
              <span key={r} className="chip">
                <Globe2 className="h-3 w-3 text-brand-500" />
                {r}
              </span>
            ))}
          </div>
        </section>

        {/* Fallback router */}
        <section className="card p-6">
          <SectionHeader
            icon={GitBranch}
            title="Missing Data — Fallback Logic Router"
            subtitle={'Defines what happens when a PO answers "I don\'t know" during an interview.'}
          />
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {FALLBACK_OPTIONS.map((opt) => {
              const active = fallbackMode === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => chooseFallback(opt.id)}
                  className={`group rounded-2xl border p-5 text-left transition-all duration-200 ${
                    active
                      ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-200"
                      : "border-zinc-200 bg-white hover:border-brand-300 hover:bg-zinc-50"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <FallbackIcon id={opt.id} active={active} />
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        active ? "border-brand-500 bg-brand-500" : "border-zinc-300"
                      }`}
                    >
                      {active && <CheckCircle2 className="h-4 w-4 text-white" />}
                    </span>
                  </div>
                  <p className={`text-sm font-bold ${active ? "text-brand-700" : "text-zinc-900"}`}>
                    {opt.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">{opt.description}</p>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-zinc-400">
            This policy is shared live with the PO workspace and applied during blueprint generation.
          </p>
        </section>

        {/* Access control */}
        <section className="card overflow-hidden">
          <div className="p-6 pb-0">
            <SectionHeader
              icon={Users}
              title="Access Control"
              subtitle="Simulate granting or revoking workspace access per user."
            />
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-zinc-100 bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-400">
                  <th className="px-6 py-3 font-semibold">User</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold">Region</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-zinc-50 transition hover:bg-zinc-50/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                          {u.name.split(" ").map((n) => n[0]).join("")}
                        </span>
                        <div>
                          <p className="font-semibold text-zinc-900">{u.name}</p>
                          <p className="text-xs text-zinc-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-600">{u.role}</td>
                    <td className="px-6 py-4 text-zinc-600">{u.region}</td>
                    <td className="px-6 py-4">
                      {u.access ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-500">
                          <XCircle className="h-3.5 w-3.5" /> Revoked
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => toggleAccess(u.id)}
                        className={
                          u.access
                            ? "inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
                            : "inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
                        }
                      >
                        {u.access ? (
                          <>
                            <ShieldX className="h-3.5 w-3.5" /> Revoke
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-3.5 w-3.5" /> Grant
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Audit log */}
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <SectionHeader
              icon={ScrollText}
              title="Generation Audit Log"
              subtitle="Past interview sessions and their outcomes."
            />
            <button onClick={clearAudit} className="btn-secondary py-2 text-xs">
              <RefreshCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
          <ul className="mt-5 divide-y divide-zinc-100">
            {audit.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-brand-600">
                    {a.ready ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{a.problem}</p>
                    <p className="text-xs text-zinc-400">
                      {a.id} · {formatDate(a.at)} · {a.source === "fallback" ? "offline engine" : "Haiku 4.5"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip">{a.points != null ? `${a.points} pts` : "—"}</span>
                  <span className="chip">{a.fallbackMode}</span>
                  {a.ready ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-white">
                      <AlertTriangle className="h-3.5 w-3.5" /> Review
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-zinc-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-zinc-400">
          <Logo compact />
          <span>ReqAlign Admin · {SYSTEM_DEFAULTS.targetSystem} · Jira auto-update disabled</span>
        </div>
      </footer>
    </div>
  );
}

/* ───────────────────────── Sub-components ───────────────────────── */
function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">{label}</p>
        <p className="text-xl font-extrabold text-zinc-900">{value}</p>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="text-base font-bold text-zinc-900">{title}</h2>
        <p className="text-sm text-zinc-500">{subtitle}</p>
      </div>
    </div>
  );
}

function ConfigTile({ icon: Icon, label, value, locked, negative }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
          <Icon className="h-3.5 w-3.5" /> {label}
        </span>
        {locked && <CircleSlash className="h-3.5 w-3.5 text-zinc-300" title="Locked" />}
      </div>
      <p className={`mt-1.5 text-sm font-bold ${negative ? "text-zinc-500" : "text-zinc-900"}`}>
        {value}
      </p>
    </div>
  );
}

function FallbackIcon({ id, active }) {
  const cls = `h-6 w-6 ${active ? "text-brand-600" : "text-zinc-400"}`;
  if (id === "block") return <ShieldX className={cls} />;
  if (id === "review") return <Clock className={cls} />;
  return <AlertTriangle className={cls} />;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
