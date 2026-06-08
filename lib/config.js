// ─────────────────────────────────────────────────────────────
// ReqAlign — System Config Defaults
// Hardcoded global context per current program constraints.
// ─────────────────────────────────────────────────────────────

export const SYSTEM_DEFAULTS = {
  targetSystem: "Salesforce Service Cloud",
  jiraAutoUpdate: false, // Disabled per current constraints
};

// Full Salesforce Service Cloud capability surface the interviewer can
// cover. Email-to-Case is just ONE of these — never the only one.
export const SERVICE_CLOUD_CAPABILITIES = [
  "Case Management",
  "Email-to-Case",
  "Web-to-Case",
  "Social / Messaging-to-Case",
  "Omni-Channel Routing",
  "Knowledge Base",
  "Entitlements, SLAs & Milestones",
  "CTI / Voice",
  "Live Chat & Messaging",
  "Service Console & Macros",
  "Assignment & Escalation Rules",
  "Field Service",
  "Einstein Bots & AI",
  "Reporting & Dashboards",
];

// 10 standard regions used across the program.
export const STANDARD_REGIONS = [
  "North America (NA)",
  "Latin America (LATAM)",
  "United Kingdom & Ireland (UKI)",
  "France (FR)",
  "Germany, Austria, Switzerland (DACH)",
  "Nordics (NORD)",
  "Iberia (IBERIA)",
  "Middle East & Africa (MEA)",
  "Asia Pacific (APAC)",
  "Japan (JP)",
];

// Fallback Logic Router — behavior when a PO answers "I don't know".
export const FALLBACK_OPTIONS = [
  {
    id: "block",
    label: "Block ticket readiness",
    description:
      "Prevent the story from being marked backlog-ready until every critical gap is resolved.",
  },
  {
    id: "default",
    label: "Apply Global System Default + flag risk",
    description:
      "Insert the global default value and flag it as an architectural risk inside the generated user story.",
  },
  {
    id: "review",
    label: "Route to 'Needs Review' queue",
    description:
      "Send the generated output to a dedicated review queue instead of marking it backlog-ready.",
  },
];

export const DEFAULT_FALLBACK = "default";
