// ─────────────────────────────────────────────────────────────
// ReqAlign — LLM client (Anthropic SDK via PwC GenAI proxy)
//
// Uses the official Anthropic SDK pointed at a custom base URL
// (the PwC GenAI shared-service gateway) and authenticated with a
// proxy API key. When no key is configured, callers detect this via
// isModelConfigured() and fall back to the deterministic engine so
// the app stays functional in local/demo mode.
// ─────────────────────────────────────────────────────────────

import Anthropic from "@anthropic-ai/sdk";

const DEFAULT_BASE_URL = "https://genai-sharedservice-americas.pwc.com";
const MODEL_ID = process.env.ANTHROPIC_MODEL_ID || "claude-haiku-4-5";

function baseURL() {
  return (process.env.ANTHROPIC_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

function apiKey() {
  const raw = process.env.ANTHROPIC_API_KEY;
  if (!raw) return "";
  // Tolerate accidental quotes / whitespace / a stray "Bearer " prefix.
  return raw.trim().replace(/^["']|["']$/g, "").replace(/^Bearer\s+/i, "").trim();
}

export function isModelConfigured() {
  return Boolean(apiKey());
}

export function validateCredentials() {
  if (!apiKey()) {
    return "No proxy key configured. Set ANTHROPIC_API_KEY (and optionally ANTHROPIC_BASE_URL / ANTHROPIC_MODEL_ID) in .env.local.";
  }
  return null;
}

let _client = null;
function getClient() {
  if (_client) return _client;

  // Some corporate gateways expect the key under a custom header in
  // addition to the standard `x-api-key`. ANTHROPIC_AUTH_HEADER lets
  // you override (e.g. "Authorization" -> sends "Bearer <key>").
  const extraHeaders = {};
  const headerName = process.env.ANTHROPIC_AUTH_HEADER;
  if (headerName) {
    extraHeaders[headerName] =
      headerName.toLowerCase() === "authorization"
        ? `Bearer ${apiKey()}`
        : apiKey();
  }

  _client = new Anthropic({
    apiKey: apiKey(),
    baseURL: baseURL(),
    defaultHeaders: extraHeaders,
  });
  return _client;
}

/**
 * Invoke Claude Haiku 4.5 through the proxy with a system prompt +
 * single user message. Returns the raw text completion.
 */
export async function invokeClaude({
  system,
  user,
  maxTokens = 800,
  temperature = 0.2,
}) {
  const configError = validateCredentials();
  if (configError) {
    const err = new Error(configError);
    err.name = "ReqAlignConfigError";
    throw err;
  }

  const client = getClient();

  const message = await client.messages.create({
    model: MODEL_ID,
    max_tokens: maxTokens,
    temperature,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = Array.isArray(message?.content)
    ? message.content.map((b) => (b?.type === "text" ? b.text : "")).join("")
    : "";
  return text.trim();
}

/**
 * Extracts the first JSON object from a model response, tolerating
 * accidental markdown fences or surrounding prose.
 */
export function extractJson(text) {
  if (!text) return null;
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
