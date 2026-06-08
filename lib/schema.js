// ─────────────────────────────────────────────────────────────
// ReqAlign — Requirements Profile Schema (Dual-State Engine)
//
// This module is the single source of truth for the "pillars" the
// dynamic interviewer must fill. It is shared by the client State
// Engine and the server Route Handler. The LLM is NEVER given the
// full decision tree — only the compact list of *unfilled* fields,
// keeping token usage minimal and hallucination low.
// ─────────────────────────────────────────────────────────────

/**
 * Each pillar groups one or more target fields. `priority` (lower =
 * asked first) lets the server resolve the next highest-priority gap
 * deterministically without spending tokens asking the model "what next?".
 */
export const PILLARS = [
  {
    id: "target_system",
    label: "Target System & Scope",
    priority: 1,
    critical: true,
    fields: [
      {
        key: "feature_summary",
        label: "Business behavior to be delivered",
        hint: "What the customer/agent should be able to do.",
      },
      {
        key: "service_capability",
        label: "Service Cloud capability / area",
        hint: "Any Service Cloud function — e.g. Case Management, Web/Email/Social-to-Case, Omni-Channel routing, Knowledge, Entitlements & SLAs/Milestones, CTI/Voice, Chat/Messaging, Macros, Assignment/Escalation rules, Field Service, Einstein Bots, reporting.",
      },
    ],
  },
  {
    id: "region",
    label: "Regional Guardrails",
    priority: 2,
    critical: true,
    fields: [
      {
        key: "regions",
        label: "Impacted regions",
        hint: "Which of the 10 standard regions are in scope.",
      },
      {
        key: "language_locale",
        label: "Language & locale handling",
        hint: "e.g. French inbound, localized templates.",
      },
    ],
  },
  {
    id: "data_flow",
    label: "Data Flow & Capture",
    priority: 3,
    critical: true,
    fields: [
      {
        key: "trigger_event",
        label: "Triggering event",
        hint: "What starts the process — an inbound message, web form, call, chat, status change, scheduled job, agent action, etc.",
      },
      {
        key: "captured_data",
        label: "Essential data to capture or update",
        hint: "The exact pieces of information that must be recorded or changed.",
      },
      {
        key: "routing_rule",
        label: "Routing / ownership",
        hint: "Who, which queue, or which Omni-Channel skill receives the work.",
      },
    ],
  },
  {
    id: "security_infra",
    label: "Security & Infrastructure",
    priority: 4,
    critical: true,
    fields: [
      {
        key: "data_sensitivity",
        label: "Data sensitivity",
        hint: "PII, regulated data, retention expectations.",
      },
      {
        key: "access_control",
        label: "Access & visibility",
        hint: "Who is allowed to see or act on the records.",
      },
    ],
  },
  {
    id: "fallback_logic",
    label: "Fallback & Edge Cases",
    priority: 5,
    critical: false,
    fields: [
      {
        key: "failure_behavior",
        label: "Failure behavior",
        hint: "What should happen if the process can't complete.",
      },
      {
        key: "escalation_path",
        label: "Escalation path",
        hint: "Who is notified when something is wrong.",
      },
    ],
  },
];

/** Flat list of every field key across all pillars. */
export const ALL_FIELDS = PILLARS.flatMap((p) =>
  p.fields.map((f) => ({ ...f, pillarId: p.id, pillarLabel: p.label }))
);

/** A field is "satisfied" when it has a non-empty, non-skipped value. */
export function isFieldFilled(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

/**
 * Build a blank profile keyed by field. Values are either a string,
 * or an object { value, status } where status ∈ filled|default|skipped.
 */
export function createEmptyProfile() {
  const profile = {};
  for (const field of ALL_FIELDS) {
    profile[field.key] = { value: "", status: "empty" };
  }
  return profile;
}

/**
 * Returns the next highest-priority unfilled field, or null when the
 * critical set is complete. Drives both the progress UI and the
 * context the server hands to the model.
 */
export function getNextGap(profile, { criticalOnly = false } = {}) {
  const sorted = [...PILLARS].sort((a, b) => a.priority - b.priority);
  for (const pillar of sorted) {
    if (criticalOnly && !pillar.critical) continue;
    for (const field of pillar.fields) {
      const entry = profile[field.key];
      const filled = entry && entry.status !== "empty" && isFieldFilled(entry.value);
      if (!filled) {
        return { ...field, pillarId: pillar.id, pillarLabel: pillar.label, priority: pillar.priority };
      }
    }
  }
  return null;
}

/** Pillar-level completion stats for the progress indicator. */
export function getProgress(profile) {
  const pillars = PILLARS.map((pillar, index) => {
    const total = pillar.fields.length;
    const done = pillar.fields.filter((f) => {
      const entry = profile[f.key];
      return entry && entry.status !== "empty" && isFieldFilled(entry.value);
    }).length;
    return {
      id: pillar.id,
      label: pillar.label,
      index: index + 1,
      total,
      done,
      complete: done === total,
      critical: pillar.critical,
    };
  });

  const criticalPillars = pillars.filter((p) => p.critical);
  const criticalComplete = criticalPillars.every((p) => p.complete);
  const totalPillars = pillars.length;
  const completedPillars = pillars.filter((p) => p.complete).length;

  return {
    pillars,
    totalPillars,
    completedPillars,
    criticalComplete,
    percent: Math.round((completedPillars / totalPillars) * 100),
  };
}

/** Compact representation handed to the LLM (token-frugal). */
export function summarizeForModel(profile) {
  const discovered = {};
  const missing = [];
  for (const field of ALL_FIELDS) {
    const entry = profile[field.key];
    if (entry && entry.status !== "empty" && isFieldFilled(entry.value)) {
      discovered[field.key] = entry.value;
    } else {
      missing.push({ key: field.key, label: field.label, pillar: field.pillarLabel });
    }
  }
  return { discovered, missing };
}
