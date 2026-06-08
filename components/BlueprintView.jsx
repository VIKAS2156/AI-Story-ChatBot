"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Gauge,
  Copy,
  Check,
  Columns3,
  ShieldAlert,
  Clock,
} from "lucide-react";

function blueprintToMarkdown(bp) {
  const lines = [];
  lines.push(`# User Story`);
  lines.push(bp.user_story || "");
  lines.push("");
  lines.push(`## Acceptance Criteria`);
  (bp.acceptance_criteria || []).forEach((c) => lines.push(`- ${c}`));
  lines.push("");
  lines.push(`## Story Points: ${bp.story_points ?? "?"}`);
  lines.push(bp.story_points_justification || "");
  lines.push("");
  lines.push(`## Jira Fields`);
  const jf = bp.jira_fields || {};
  Object.entries(jf).forEach(([k, v]) => {
    lines.push(`- **${k}**: ${Array.isArray(v) ? v.join(", ") : v}`);
  });
  if (bp.risks?.length) {
    lines.push("");
    lines.push(`## Architectural Risks`);
    bp.risks.forEach((r) => lines.push(`- ${r}`));
  }
  return lines.join("\n");
}

function StatusBadge({ ready, fallbackMode }) {
  if (ready) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-200">
        <CheckCircle2 className="h-3.5 w-3.5" /> Backlog-ready
      </span>
    );
  }
  const label =
    fallbackMode === "review" ? "Routed to Needs Review" : "Blocked — gaps remain";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1 text-xs font-bold text-white">
      {fallbackMode === "review" ? (
        <Clock className="h-3.5 w-3.5" />
      ) : (
        <ShieldAlert className="h-3.5 w-3.5" />
      )}
      {label}
    </span>
  );
}

export default function BlueprintView({ blueprint, fallbackMode }) {
  const [copied, setCopied] = useState(false);
  if (!blueprint) return null;

  const jf = blueprint.jira_fields || {};

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(blueprintToMarkdown(blueprint));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="animate-fade-in-up space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
            <BookOpen className="h-4 w-4" />
          </span>
          <h2 className="text-lg font-bold text-zinc-900">Generated Blueprint</h2>
          <StatusBadge ready={blueprint.ready} fallbackMode={fallbackMode} />
        </div>
        <button onClick={copy} className="btn-secondary py-2 text-xs">
          {copied ? <Check className="h-4 w-4 text-brand-500" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy as Markdown"}
        </button>
      </div>

      {/* User story */}
      <div className="card p-6">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-600">
          Agile User Story
        </h3>
        <p className="text-lg leading-relaxed text-zinc-900">{blueprint.user_story}</p>
      </div>

      {/* Acceptance criteria */}
      <div className="card p-6">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-brand-600">
          Acceptance Criteria (Given · When · Then)
        </h3>
        <ul className="space-y-2.5">
          {(blueprint.acceptance_criteria || []).map((c, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-500" />
              <span className="text-sm leading-relaxed text-zinc-700">{c}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Story points */}
      <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-brand-500 text-white">
            <Gauge className="h-4 w-4" />
            <span className="text-xl font-extrabold leading-none">
              {blueprint.story_points ?? "?"}
            </span>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-brand-600">
              Recommended Story Points
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-zinc-700">
              {blueprint.story_points_justification}
            </p>
          </div>
        </div>
      </div>

      {/* Jira fields */}
      <div className="card p-6">
        <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-600">
          <Columns3 className="h-4 w-4" /> Pre-mapped Jira Fields
        </h3>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {Object.entries(jf).map(([key, value]) => (
            <div key={key} className="flex flex-col border-b border-zinc-100 pb-2">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                {key.replace(/_/g, " ")}
              </dt>
              <dd className="mt-0.5 text-sm font-medium text-zinc-900">
                {Array.isArray(value) ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {value.map((v, i) => (
                      <span key={i} className="chip border-brand-200 bg-brand-50 text-brand-700">
                        {v}
                      </span>
                    ))}
                  </div>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Risks */}
      {blueprint.risks?.length > 0 && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-6">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-700">
            <AlertTriangle className="h-4 w-4" /> Architectural Risks & Flagged Defaults
          </h3>
          <ul className="space-y-2">
            {blueprint.risks.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-700">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
