// ─────────────────────────────────────────────────────────────
// ReqAlign — Deterministic offline engine
//
// Used when no proxy/LLM credentials are configured so the
// app remains fully demoable. Mirrors the JSON contract the LLM
// would return, driven purely by the shared schema.
// ─────────────────────────────────────────────────────────────

import { getNextGap, summarizeForModel } from "./schema";
import { SYSTEM_DEFAULTS } from "./config";

// Plain-language question templates per field (no technical jargon).
const QUESTION_TEMPLATES = {
  feature_summary:
    "In one sentence, what should the customer or agent be able to do once this is in place?",
  service_capability:
    "Which part of your service process does this touch — for example handling cases, routing work to agents, knowledge articles, chat or voice, SLAs, or something else?",
  regions:
    "Which regions or teams will use this first? You can name one or several.",
  language_locale:
    "What language will customers write in, and should replies be in that same language?",
  trigger_event:
    "What exactly kicks this off — for example a message arriving, a web form, a call, a chat, or a change in status?",
  captured_data:
    "What specific pieces of information must we always capture or update as part of this?",
  routing_rule:
    "Once it's captured, who or which team should this land with so the right person picks it up?",
  data_sensitivity:
    "Does any of this information count as sensitive or personal data we must protect?",
  access_control:
    "Who should be allowed to see and work on these records — everyone, or only specific teams?",
  failure_behavior:
    "If something goes wrong and we can't process the request automatically, what should happen instead?",
  escalation_path:
    "When there's a problem, who should be notified so it doesn't get missed?",
};

export function nextQuestionOffline({ profile }) {
  const gap = getNextGap(profile, { criticalOnly: false });
  if (!gap) {
    return { question: "", target_field: "", is_complete: true };
  }
  return {
    question:
      QUESTION_TEMPLATES[gap.key] ||
      `Can you tell me more about: ${gap.label}?`,
    target_field: gap.key,
    is_complete: false,
  };
}

export function generateBlueprintOffline({ problem, profile, fallbackMode }) {
  const { discovered, missing } = summarizeForModel(profile);

  const capabilityArea = discovered.service_capability || "Service Cloud";
  const role = discovered.regions
    ? `regional support agent (${discovered.regions})`
    : "regional support agent";
  const capability =
    discovered.feature_summary ||
    problem ||
    `work within ${capabilityArea}`;
  const benefit =
    "requests are handled consistently and resolved by the right team";

  const ac = [];
  if (discovered.trigger_event) {
    ac.push(
      `Given a ${discovered.trigger_event}, when it occurs, then the corresponding ${capabilityArea} process is initiated automatically.`
    );
  }
  if (discovered.captured_data) {
    ac.push(
      `Given the process runs, when the record is saved, then the following information is captured or updated: ${discovered.captured_data}.`
    );
  }
  if (discovered.routing_rule) {
    ac.push(
      `Given the record is ready, when routing runs, then it is assigned to ${discovered.routing_rule}.`
    );
  }
  ac.push(
    `Given the automation cannot complete (edge case), when it fails, then ${
      discovered.failure_behavior ||
      "the record is flagged 'Needs Attention' and an owner is notified"
    }.`
  );

  const risks = [];
  const isDefaultMode = fallbackMode === "default";
  for (const m of missing) {
    if (isDefaultMode) {
      risks.push(
        `"${m.label}" (${m.pillar}) was unknown — applied a ${SYSTEM_DEFAULTS.targetSystem} global default. Flagged as architectural risk.`
      );
    } else {
      risks.push(`"${m.label}" (${m.pillar}) is still unresolved.`);
    }
  }

  const ready =
    missing.length === 0 ? true : fallbackMode === "default" ? true : false;

  const points = Math.min(13, Math.max(2, 2 + ac.length + missing.length));
  const snapped = [1, 2, 3, 5, 8, 13].reduce((prev, curr) =>
    Math.abs(curr - points) < Math.abs(prev - points) ? curr : prev
  );

  return {
    user_story: `As a ${role}, I want to ${capability}, so that ${benefit}.`,
    acceptance_criteria: ac,
    story_points: snapped,
    story_points_justification: `Estimate reflects ${ac.length} configured behaviors on ${SYSTEM_DEFAULTS.targetSystem}${
      missing.length ? ` plus ${missing.length} unresolved area(s) adding integration risk` : ""
    }.`,
    jira_fields: {
      summary: discovered.feature_summary
        ? discovered.feature_summary.slice(0, 80)
        : "Service Cloud requirement",
      issue_type: "Story",
      epic: "Service Cloud Regional Enablement",
      components: [discovered.service_capability || "Service Cloud"],
      labels: ["service-cloud", "reqalign", fallbackMode],
      priority: discovered.data_sensitivity ? "High" : "Medium",
      affected_regions: discovered.regions
        ? [discovered.regions]
        : ["All 10 regions"],
      target_system: SYSTEM_DEFAULTS.targetSystem,
    },
    risks: risks.length ? risks : ["No outstanding architectural risks identified."],
    ready,
  };
}
